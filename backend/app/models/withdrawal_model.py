from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class WithdrawalModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.withdrawals

    @staticmethod
    def create_request(payload: dict):
        request_doc = {
            "_id": ObjectId(),
            "user_id": ObjectId(payload["user_id"]),
            "amount": float(payload.get("amount", 0)),
            "status": "requested",  # requested | approved | rejected | paid
            "notes": payload.get("notes"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "reviewed_by": None,
            "reviewed_at": None,
        }
        WithdrawalModel._collection().insert_one(request_doc)
        return request_doc

    @staticmethod
    def list_for_user(user_id: str, limit: int = 50):
        return list(
            WithdrawalModel._collection()
            .find({"user_id": ObjectId(user_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_by_status(status: str = "requested", limit: int = 50):
        return list(
            WithdrawalModel._collection()
            .find({"status": status})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def find_by_id(withdrawal_id: str):
        try:
            return WithdrawalModel._collection().find_one({"_id": ObjectId(withdrawal_id)})
        except Exception:
            return None

    @staticmethod
    def update_status(withdrawal_id: str, status: str, admin_id: str | None = None, notes: str | None = None):
        update = {"status": status, "updated_at": datetime.utcnow()}
        if admin_id:
            update["reviewed_by"] = ObjectId(admin_id)
            update["reviewed_at"] = datetime.utcnow()
        if notes is not None:
            update["notes"] = notes
        WithdrawalModel._collection().update_one({"_id": ObjectId(withdrawal_id)}, {"$set": update})

