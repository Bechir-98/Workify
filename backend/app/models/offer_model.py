from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class OfferModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.offers

    @staticmethod
    def create_offer(offer_data):
        offer = {
            "_id": ObjectId(),
            "client_id": ObjectId(offer_data["client_id"]),
            "title": offer_data["title"],
            "description": offer_data.get("description", ""),
            "budget": float(offer_data.get("budget", 0)),
            "deadline": offer_data.get("deadline"),
            "delivery_days": int(offer_data.get("delivery_days", 0) or 0),
            "category": offer_data.get("category", "General"),
            "tags": offer_data.get("tags", []),
            "status": offer_data.get("status", "open"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        OfferModel._collection().insert_one(offer)
        return offer

    @staticmethod
    def find_by_id(offer_id):
        try:
            return OfferModel._collection().find_one({"_id": ObjectId(offer_id)})
        except Exception:
            return None

    @staticmethod
    def list_public(limit=50, status="open"):
        query = {}
        if status:
            query["status"] = status
        return list(
            OfferModel._collection()
            .find(query)
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_for_client(client_id, limit=50):
        return list(
            OfferModel._collection()
            .find({"client_id": ObjectId(client_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def update_offer(offer_id, updates):
        updates = dict(updates or {})
        updates["updated_at"] = datetime.utcnow()
        OfferModel._collection().update_one(
            {"_id": ObjectId(offer_id)},
            {"$set": updates},
        )

    @staticmethod
    def delete_offer(offer_id):
        OfferModel._collection().update_one(
            {"_id": ObjectId(offer_id)},
            {"$set": {"status": "closed", "updated_at": datetime.utcnow()}},
        )

