from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class MilestoneModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.milestones

    @staticmethod
    def create_milestone(payload: dict):
        milestone = {
            "_id": ObjectId(),
            "hire_id": ObjectId(payload["hire_id"]),
            "title": (payload.get("title") or "").strip(),
            "amount": float(payload.get("amount", 0)),
            "status": payload.get("status", "pending"),  # pending | submitted | approved | paid | canceled
            "created_by": ObjectId(payload["created_by"]),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        MilestoneModel._collection().insert_one(milestone)
        return milestone

    @staticmethod
    def list_for_hire(hire_id: str, limit: int = 100):
        return list(
            MilestoneModel._collection()
            .find({"hire_id": ObjectId(hire_id)})
            .sort("created_at", 1)
            .limit(limit)
        )

    @staticmethod
    def find_by_id(milestone_id: str):
        try:
            return MilestoneModel._collection().find_one({"_id": ObjectId(milestone_id)})
        except Exception:
            return None

    @staticmethod
    def update_status(milestone_id: str, status: str):
        MilestoneModel._collection().update_one(
            {"_id": ObjectId(milestone_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}},
        )

