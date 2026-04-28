from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class HireModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.hires

    @staticmethod
    def create_hire(payload: dict):
        hire = {
            "_id": ObjectId(),
            "client_id": ObjectId(payload["client_id"]),
            "freelancer_id": ObjectId(payload["freelancer_id"]),
            "proposal_id": ObjectId(payload["proposal_id"]) if payload.get("proposal_id") else None,
            "gig_id": ObjectId(payload["gig_id"]) if payload.get("gig_id") else None,
            "title": payload.get("title", ""),
            "budget": float(payload.get("budget", 0)),
            "status": payload.get("status", "active"),  # active | completed | canceled
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        HireModel._collection().insert_one(hire)
        return hire

    @staticmethod
    def find_by_id(hire_id: str):
        try:
            return HireModel._collection().find_one({"_id": ObjectId(hire_id)})
        except Exception:
            return None

    @staticmethod
    def find_by_proposal_id(proposal_id: str):
        try:
            return HireModel._collection().find_one({"proposal_id": ObjectId(proposal_id)})
        except Exception:
            return None

    @staticmethod
    def list_for_user(user_id: str, role: str | None = None, limit: int = 50):
        query = {}
        oid = ObjectId(user_id)
        if role == "client":
            query["client_id"] = oid
        elif role == "freelancer":
            query["freelancer_id"] = oid
        else:
            query["$or"] = [{"client_id": oid}, {"freelancer_id": oid}]

        return list(
            HireModel._collection()
            .find(query)
            .sort("updated_at", -1)
            .limit(limit)
        )

    @staticmethod
    def update_status(hire_id: str, status: str):
        HireModel._collection().update_one(
            {"_id": ObjectId(hire_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}},
        )

