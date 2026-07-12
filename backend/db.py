"""MongoDB client + database handle."""
import os

from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ.get("DB_NAME", "olan")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Collections shortcut
photos = db.photos
looks = db.looks
presets = db.presets
salons = db.salons
bookings = db.bookings
feedback = db.feedback
