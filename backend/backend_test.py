"""Backend API tests for feedback feature."""
import sys
import requests
from pymongo import MongoClient
from datetime import datetime, timezone

BASE_URL = "https://nails-1.preview.emergentagent.com/api"
MONGO_URL = "mongodb://localhost:27017"
DB_NAME = "test_database"
ADMIN_PASSCODE = "olan-admin"

# Test data
TEST_LOOK_ID = "e2e-look-1"
TEST_SESSION_ID = "e2e-sess-1"
TEST_SESSION_ID_2 = "e2e-sess-2"


class FeedbackTester:
    def __init__(self):
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        self.mongo_client = MongoClient(MONGO_URL)
        self.db = self.mongo_client[DB_NAME]
        self.feedback_ids = []  # Track created feedback IDs for cleanup

    def log(self, message, level="INFO"):
        print(f"[{level}] {message}")

    def test(self, name, func):
        """Run a single test."""
        self.tests_run += 1
        self.log(f"\n{'='*60}")
        self.log(f"Test {self.tests_run}: {name}")
        self.log('='*60)
        try:
            func()
            self.tests_passed += 1
            self.log(f"✅ PASSED: {name}", "PASS")
        except AssertionError as e:
            self.tests_failed += 1
            self.log(f"❌ FAILED: {name} - {str(e)}", "FAIL")
        except Exception as e:
            self.tests_failed += 1
            self.log(f"❌ ERROR: {name} - {str(e)}", "ERROR")

    def setup_test_look(self):
        """Insert a fake look into MongoDB for testing."""
        self.log("Setting up test look in MongoDB...")
        look = {
            "id": TEST_LOOK_ID,
            "session_id": TEST_SESSION_ID,
            "category": "hair_color",
            "preset_name": "Red Bleach",
            "generated_url": "/api/uploads/test.jpg",
            "source_photo_url": "/api/uploads/test.jpg",
            "prompt_used": "test",
            "source_photo_id": "test-photo-1",
            "generated_filename": "test.jpg",
            "saved": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        # Delete if exists, then insert
        self.db.looks.delete_one({"id": TEST_LOOK_ID})
        self.db.looks.insert_one(look)
        self.log(f"✓ Test look {TEST_LOOK_ID} inserted")

    def cleanup(self):
        """Remove test data from MongoDB."""
        self.log("\n" + "="*60)
        self.log("CLEANUP: Removing test data...")
        self.log("="*60)
        
        # Delete test look
        result = self.db.looks.delete_one({"id": TEST_LOOK_ID})
        self.log(f"✓ Deleted {result.deleted_count} test look(s)")
        
        # Delete all feedback for test look
        result = self.db.feedback.delete_many({"look_id": TEST_LOOK_ID})
        self.log(f"✓ Deleted {result.deleted_count} test feedback(s)")

    def test_feedback_options(self):
        """Test GET /api/feedback/options."""
        response = requests.get(f"{BASE_URL}/feedback/options")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert "like" in data, "Missing 'like' key"
        assert "dislike" in data, "Missing 'dislike' key"
        
        # Verify like tags (should be 4)
        like_tags = data["like"]
        assert len(like_tags) == 4, f"Expected 4 like tags, got {len(like_tags)}"
        like_ids = [t["id"] for t in like_tags]
        expected_like = ["identity_preserved", "style_matches", "photorealistic", "would_book"]
        assert like_ids == expected_like, f"Like tags mismatch: {like_ids}"
        
        # Verify dislike tags (should be 5)
        dislike_tags = data["dislike"]
        assert len(dislike_tags) == 5, f"Expected 5 dislike tags, got {len(dislike_tags)}"
        dislike_ids = [t["id"] for t in dislike_tags]
        expected_dislike = ["face_changed", "style_wrong", "unnatural", "wrong_color_shape", "poor_quality"]
        assert dislike_ids == expected_dislike, f"Dislike tags mismatch: {dislike_ids}"
        
        # Verify labels exist
        for tag in like_tags + dislike_tags:
            assert "label" in tag, f"Missing label for tag {tag['id']}"
        
        self.log(f"✓ Feedback options correct: {len(like_tags)} like tags, {len(dislike_tags)} dislike tags")

    def test_submit_feedback_success(self):
        """Test POST /api/looks/{look_id}/feedback - successful submission."""
        payload = {
            "sentiment": "like",
            "tags": ["identity_preserved", "style_matches"],
            "description": "Looks great"
        }
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.post(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            json=payload,
            headers=headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert data["sentiment"] == "like", "Sentiment mismatch"
        assert data["tags"] == ["identity_preserved", "style_matches"], "Tags mismatch"
        assert data["description"] == "Looks great", "Description mismatch"
        assert data["look_id"] == TEST_LOOK_ID, "Look ID mismatch"
        assert data["session_id"] == TEST_SESSION_ID, "Session ID mismatch"
        assert data["category"] == "hair_color", "Category not captured"
        assert "id" in data, "Missing feedback ID"
        
        self.feedback_ids.append(data["id"])
        self.log(f"✓ Feedback submitted successfully: {data['id']}")

    def test_update_feedback_no_duplicate(self):
        """Test POST /api/looks/{look_id}/feedback - should UPDATE, not create duplicate."""
        # First, count existing feedback
        count_before = self.db.feedback.count_documents({
            "look_id": TEST_LOOK_ID,
            "session_id": TEST_SESSION_ID
        })
        
        # Submit different feedback for same look/session
        payload = {
            "sentiment": "dislike",
            "tags": ["face_changed"]
        }
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.post(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            json=payload,
            headers=headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        # Count after - should still be 1
        count_after = self.db.feedback.count_documents({
            "look_id": TEST_LOOK_ID,
            "session_id": TEST_SESSION_ID
        })
        
        assert count_after == 1, f"Expected 1 feedback doc, found {count_after} (duplicate created!)"
        
        # Verify the feedback was updated
        data = response.json()
        assert data["sentiment"] == "dislike", "Sentiment not updated"
        assert data["tags"] == ["face_changed"], "Tags not updated"
        
        self.log(f"✓ Feedback updated (not duplicated): count={count_after}")

    def test_submit_without_session_id(self):
        """Test POST /api/looks/{look_id}/feedback without X-Session-Id - should return 400."""
        payload = {
            "sentiment": "like",
            "tags": ["identity_preserved"]
        }
        
        response = requests.post(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            json=payload
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        assert "X-Session-Id" in response.text or "session" in response.text.lower(), "Error message should mention session"
        self.log("✓ Correctly rejected request without X-Session-Id")

    def test_submit_invalid_sentiment(self):
        """Test POST /api/looks/{look_id}/feedback with invalid sentiment - should return 400."""
        payload = {
            "sentiment": "meh",
            "tags": []
        }
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.post(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            json=payload,
            headers=headers
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        assert "sentiment" in response.text.lower(), "Error message should mention sentiment"
        self.log("✓ Correctly rejected invalid sentiment")

    def test_submit_wrong_tags_for_sentiment(self):
        """Test POST /api/looks/{look_id}/feedback with dislike tag for like sentiment - should return 400."""
        payload = {
            "sentiment": "like",
            "tags": ["face_changed"]  # This is a dislike tag
        }
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.post(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            json=payload,
            headers=headers
        )
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        assert "tag" in response.text.lower() or "invalid" in response.text.lower(), "Error message should mention invalid tag"
        self.log("✓ Correctly rejected wrong tags for sentiment")

    def test_submit_nonexistent_look(self):
        """Test POST /api/looks/nonexistent/feedback - should return 404."""
        payload = {
            "sentiment": "like",
            "tags": ["identity_preserved"]
        }
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.post(
            f"{BASE_URL}/looks/nonexistent-look-id/feedback",
            json=payload,
            headers=headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        self.log("✓ Correctly returned 404 for nonexistent look")

    def test_get_my_feedback(self):
        """Test GET /api/looks/{look_id}/feedback - should return user's feedback."""
        headers = {"X-Session-Id": TEST_SESSION_ID}
        
        response = requests.get(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            headers=headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert data is not None, "Expected feedback data, got null"
        assert data["look_id"] == TEST_LOOK_ID, "Look ID mismatch"
        assert data["session_id"] == TEST_SESSION_ID, "Session ID mismatch"
        # Should have the updated feedback (dislike)
        assert data["sentiment"] == "dislike", "Should return updated feedback"
        self.log(f"✓ Retrieved user's feedback: sentiment={data['sentiment']}")

    def test_get_feedback_different_session(self):
        """Test GET /api/looks/{look_id}/feedback with different session - should return null."""
        headers = {"X-Session-Id": TEST_SESSION_ID_2}
        
        response = requests.get(
            f"{BASE_URL}/looks/{TEST_LOOK_ID}/feedback",
            headers=headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert data is None, f"Expected null for different session, got {data}"
        self.log("✓ Correctly returned null for different session")

    def test_admin_feedback_no_auth(self):
        """Test GET /api/admin/feedback without passcode - should return 401."""
        response = requests.get(f"{BASE_URL}/admin/feedback")
        assert response.status_code == 401, f"Expected 401, got {response.status_code}"
        self.log("✓ Correctly rejected admin request without passcode")

    def test_admin_list_all_feedback(self):
        """Test GET /api/admin/feedback with passcode - should list all feedback."""
        headers = {"X-Admin-Passcode": ADMIN_PASSCODE}
        
        response = requests.get(f"{BASE_URL}/admin/feedback", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Expected list of feedback"
        # Should have at least our test feedback
        test_feedback = [f for f in data if f["look_id"] == TEST_LOOK_ID]
        assert len(test_feedback) >= 1, "Should find our test feedback"
        self.log(f"✓ Retrieved all feedback: {len(data)} total, {len(test_feedback)} for test look")

    def test_admin_filter_by_sentiment(self):
        """Test GET /api/admin/feedback?sentiment=like/dislike - should filter correctly."""
        headers = {"X-Admin-Passcode": ADMIN_PASSCODE}
        
        # Test like filter
        response = requests.get(f"{BASE_URL}/admin/feedback?sentiment=like", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        likes = response.json()
        assert all(f["sentiment"] == "like" for f in likes), "All should be likes"
        
        # Test dislike filter
        response = requests.get(f"{BASE_URL}/admin/feedback?sentiment=dislike", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        dislikes = response.json()
        assert all(f["sentiment"] == "dislike" for f in dislikes), "All should be dislikes"
        
        # Our test feedback should be in dislikes (we updated it to dislike)
        test_feedback = [f for f in dislikes if f["look_id"] == TEST_LOOK_ID]
        assert len(test_feedback) >= 1, "Should find our test feedback in dislikes"
        
        self.log(f"✓ Sentiment filter works: {len(likes)} likes, {len(dislikes)} dislikes")

    def test_admin_filter_by_category(self):
        """Test GET /api/admin/feedback?category=hair_color - should filter by category."""
        headers = {"X-Admin-Passcode": ADMIN_PASSCODE}
        
        response = requests.get(f"{BASE_URL}/admin/feedback?category=hair_color", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert all(f.get("category") == "hair_color" for f in data), "All should be hair_color category"
        
        # Our test feedback should be included
        test_feedback = [f for f in data if f["look_id"] == TEST_LOOK_ID]
        assert len(test_feedback) >= 1, "Should find our test feedback"
        
        self.log(f"✓ Category filter works: {len(data)} hair_color feedback")

    def test_admin_feedback_stats(self):
        """Test GET /api/admin/feedback/stats - should return correct structure and counts."""
        headers = {"X-Admin-Passcode": ADMIN_PASSCODE}
        
        response = requests.get(f"{BASE_URL}/admin/feedback/stats", headers=headers)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        
        # Verify structure
        assert "total" in data, "Missing 'total'"
        assert "likes" in data, "Missing 'likes'"
        assert "dislikes" in data, "Missing 'dislikes'"
        assert "tag_counts" in data, "Missing 'tag_counts'"
        assert "per_category" in data, "Missing 'per_category'"
        
        # Verify tag_counts structure
        assert "like" in data["tag_counts"], "Missing tag_counts.like"
        assert "dislike" in data["tag_counts"], "Missing tag_counts.dislike"
        assert isinstance(data["tag_counts"]["like"], list), "tag_counts.like should be list"
        assert isinstance(data["tag_counts"]["dislike"], list), "tag_counts.dislike should be list"
        
        # Verify per_category structure
        assert isinstance(data["per_category"], dict), "per_category should be dict"
        if "hair_color" in data["per_category"]:
            assert "like" in data["per_category"]["hair_color"], "Missing per_category.hair_color.like"
            assert "dislike" in data["per_category"]["hair_color"], "Missing per_category.hair_color.dislike"
        
        # Verify counts make sense
        assert data["total"] == data["likes"] + data["dislikes"], "Total should equal likes + dislikes"
        assert data["total"] >= 1, "Should have at least our test feedback"
        
        self.log(f"✓ Stats structure correct: total={data['total']}, likes={data['likes']}, dislikes={data['dislikes']}")

    def test_admin_delete_feedback(self):
        """Test DELETE /api/admin/feedback/{feedback_id} - should remove entry."""
        headers = {"X-Admin-Passcode": ADMIN_PASSCODE}
        
        # Get the feedback ID from our test feedback
        feedback_doc = self.db.feedback.find_one({"look_id": TEST_LOOK_ID, "session_id": TEST_SESSION_ID})
        assert feedback_doc is not None, "Test feedback not found in DB"
        feedback_id = feedback_doc["id"]
        
        # Delete it
        response = requests.delete(
            f"{BASE_URL}/admin/feedback/{feedback_id}",
            headers=headers
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert data["ok"] is True, "Expected ok=true"
        assert data["id"] == feedback_id, "ID mismatch"
        
        # Verify it's deleted from DB
        deleted_doc = self.db.feedback.find_one({"id": feedback_id})
        assert deleted_doc is None, "Feedback should be deleted from DB"
        
        self.log(f"✓ Feedback deleted successfully: {feedback_id}")

    def run_all_tests(self):
        """Run all tests in sequence."""
        self.log("\n" + "="*60)
        self.log("FEEDBACK FEATURE BACKEND TESTS")
        self.log("="*60)
        
        # Setup
        self.setup_test_look()
        
        # Run tests
        self.test(
            "GET /api/feedback/options returns correct structure",
            self.test_feedback_options
        )
        
        self.test(
            "POST /api/looks/{look_id}/feedback - successful submission",
            self.test_submit_feedback_success
        )
        
        self.test(
            "POST /api/looks/{look_id}/feedback - update not duplicate",
            self.test_update_feedback_no_duplicate
        )
        
        self.test(
            "POST /api/looks/{look_id}/feedback without X-Session-Id returns 400",
            self.test_submit_without_session_id
        )
        
        self.test(
            "POST /api/looks/{look_id}/feedback with invalid sentiment returns 400",
            self.test_submit_invalid_sentiment
        )
        
        self.test(
            "POST /api/looks/{look_id}/feedback with wrong tags returns 400",
            self.test_submit_wrong_tags_for_sentiment
        )
        
        self.test(
            "POST /api/looks/nonexistent/feedback returns 404",
            self.test_submit_nonexistent_look
        )
        
        self.test(
            "GET /api/looks/{look_id}/feedback returns user's feedback",
            self.test_get_my_feedback
        )
        
        self.test(
            "GET /api/looks/{look_id}/feedback with different session returns null",
            self.test_get_feedback_different_session
        )
        
        self.test(
            "GET /api/admin/feedback without passcode returns 401",
            self.test_admin_feedback_no_auth
        )
        
        self.test(
            "GET /api/admin/feedback with passcode lists all feedback",
            self.test_admin_list_all_feedback
        )
        
        self.test(
            "GET /api/admin/feedback?sentiment filters by sentiment",
            self.test_admin_filter_by_sentiment
        )
        
        self.test(
            "GET /api/admin/feedback?category filters by category",
            self.test_admin_filter_by_category
        )
        
        self.test(
            "GET /api/admin/feedback/stats returns correct structure",
            self.test_admin_feedback_stats
        )
        
        self.test(
            "DELETE /api/admin/feedback/{feedback_id} removes entry",
            self.test_admin_delete_feedback
        )
        
        # Cleanup
        self.cleanup()
        
        # Summary
        self.log("\n" + "="*60)
        self.log("TEST SUMMARY")
        self.log("="*60)
        self.log(f"Total tests: {self.tests_run}")
        self.log(f"Passed: {self.tests_passed} ✅")
        self.log(f"Failed: {self.tests_failed} ❌")
        self.log(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        self.log("="*60)
        
        return 0 if self.tests_failed == 0 else 1


if __name__ == "__main__":
    tester = FeedbackTester()
    exit_code = tester.run_all_tests()
    sys.exit(exit_code)
