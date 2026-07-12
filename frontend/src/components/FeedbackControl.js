import { useEffect, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

export const FEEDBACK_TESTIDS = {
  likeButton: "feedback-like-button",
  dislikeButton: "feedback-dislike-button",
  dialog: "feedback-dialog",
  submitButton: "feedback-submit-button",
  descriptionInput: "feedback-description-input",
  tagCheckbox: "feedback-tag-checkbox",
};

let optionsCache = null;
async function loadOptions() {
  if (optionsCache) return optionsCache;
  const { data } = await api.get("/feedback/options");
  optionsCache = data;
  return data;
}

export const FeedbackControl = ({ lookId, compact = false, className = "" }) => {
  const [existing, setExisting] = useState(null);
  const [open, setOpen] = useState(false);
  const [sentiment, setSentiment] = useState("like");
  const [options, setOptions] = useState({ like: [], dislike: [] });
  const [selectedTags, setSelectedTags] = useState([]);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!lookId) return;
    let alive = true;
    api
      .get(`/looks/${lookId}/feedback`)
      .then(({ data }) => {
        if (alive) setExisting(data || null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [lookId]);

  const startFeedback = async (s) => {
    setSentiment(s);
    try {
      const opts = await loadOptions();
      setOptions(opts);
    } catch {
      toast.error("Couldn’t load feedback options");
      return;
    }
    if (existing && existing.sentiment === s) {
      setSelectedTags(existing.tags || []);
      setDescription(existing.description || "");
    } else {
      setSelectedTags([]);
      setDescription("");
    }
    setOpen(true);
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/looks/${lookId}/feedback`, {
        sentiment,
        tags: selectedTags,
        description: description.trim() || null,
      });
      setExisting(data);
      toast.success(
        sentiment === "like" ? "Thanks — helps us improve!" : "Noted — we’ll learn from this."
      );
      setOpen(false);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Couldn’t save feedback");
    } finally {
      setSubmitting(false);
    }
  };

  const tags = options[sentiment] || [];

  const likeActive = existing?.sentiment === "like";
  const dislikeActive = existing?.sentiment === "dislike";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button
        size={compact ? "icon" : "sm"}
        variant={likeActive ? "default" : "outline"}
        onClick={() => startFeedback("like")}
        data-testid={FEEDBACK_TESTIDS.likeButton}
        title={likeActive ? "You liked this" : "Like"}
        className={cn(
          likeActive && "bg-[hsl(var(--olan-teal))] hover:bg-[hsl(var(--olan-teal))]/90 text-white border-transparent",
          compact ? "h-8 w-8" : ""
        )}
      >
        <ThumbsUp className={compact ? "h-3.5 w-3.5" : "h-4 w-4 mr-1.5"} />
        {!compact && (likeActive ? "Liked" : "Like")}
      </Button>
      <Button
        size={compact ? "icon" : "sm"}
        variant={dislikeActive ? "default" : "outline"}
        onClick={() => startFeedback("dislike")}
        data-testid={FEEDBACK_TESTIDS.dislikeButton}
        title={dislikeActive ? "You disliked this" : "Dislike"}
        className={cn(
          dislikeActive && "bg-destructive hover:bg-destructive/90 text-white border-transparent",
          compact ? "h-8 w-8" : ""
        )}
      >
        <ThumbsDown className={compact ? "h-3.5 w-3.5" : "h-4 w-4 mr-1.5"} />
        {!compact && (dislikeActive ? "Disliked" : "Dislike")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[480px]" data-testid={FEEDBACK_TESTIDS.dialog}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {sentiment === "like" ? (
                <>
                  <ThumbsUp className="h-5 w-5 text-[hsl(var(--olan-teal))]" />
                  What worked for you?
                </>
              ) : (
                <>
                  <ThumbsDown className="h-5 w-5 text-destructive" />
                  What went wrong?
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              Pick what applies (optional), then add a note. This helps us tune the AI for your
              next look.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                Aspects
              </Label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {tags.map((t) => {
                  const active = selectedTags.includes(t.id);
                  return (
                    <label
                      key={t.id}
                      data-testid={`${FEEDBACK_TESTIDS.tagCheckbox}-${t.id}`}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3 py-2 flex items-start gap-2 transition-colors",
                        active
                          ? "border-[hsl(var(--olan-teal))] bg-[hsl(var(--olan-teal))]/5"
                          : "border-border hover:border-foreground/30"
                      )}
                    >
                      <Checkbox
                        checked={active}
                        onCheckedChange={() => toggleTag(t.id)}
                        className="mt-0.5"
                      />
                      <span className="text-sm leading-snug">{t.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <Label htmlFor="feedback-description">Notes (optional)</Label>
              <Textarea
                id="feedback-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  sentiment === "like"
                    ? "e.g. Color is exactly what I wanted, texture looks natural."
                    : "e.g. The hair color is too orange, I wanted a deeper crimson."
                }
                className="min-h-[90px]"
                data-testid={FEEDBACK_TESTIDS.descriptionInput}
              />
            </div>

            {existing && (
              <div className="text-xs text-muted-foreground">
                You already gave{" "}
                <Badge variant="secondary" className="font-normal">
                  {existing.sentiment}
                </Badge>{" "}
                feedback — submitting will update it.
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={submit}
              disabled={submitting}
              data-testid={FEEDBACK_TESTIDS.submitButton}
            >
              {submitting ? "Saving…" : "Submit feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
