from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class LedgerModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.ledger_entries

    @staticmethod
    def create_entry(payload: dict):
        entry = {
            "_id": ObjectId(),
            "user_id": ObjectId(payload["user_id"]),
            "direction": payload["direction"],  # credit | debit
            "amount": float(payload.get("amount", 0)),
            "source_type": payload.get("source_type"),
            "source_id": payload.get("source_id"),
            "meta": payload.get("meta") or {},
            "created_at": datetime.utcnow(),
        }
        LedgerModel._collection().insert_one(entry)
        return entry

    @staticmethod
    def sum_balance(user_id: str) -> float:
        pipeline = [
            {"$match": {"user_id": ObjectId(user_id)}},
            {
                "$group": {
                    "_id": "$user_id",
                    "credits": {"$sum": {"$cond": [{"$eq": ["$direction", "credit"]}, "$amount", 0]}},
                    "debits": {"$sum": {"$cond": [{"$eq": ["$direction", "debit"]}, "$amount", 0]}},
                }
            },
        ]
        result = list(LedgerModel._collection().aggregate(pipeline))
        if not result:
            return 0.0
        row = result[0]
        return float(row.get("credits", 0)) - float(row.get("debits", 0))

    @staticmethod
    def list_entries(user_id: str, limit: int = 50):
        return list(
            LedgerModel._collection()
            .find({"user_id": ObjectId(user_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def exists_for_source(user_id: str, source_type: str, source_id: str) -> bool:
        return LedgerModel._collection().find_one({
            "user_id": ObjectId(user_id),
            "source_type": source_type,
            "source_id": source_id,
        }) is not None

