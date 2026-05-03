from datetime import datetime

from bson import ObjectId

from app.models.offer_model import OfferModel
from app.models.proposal_model import ProposalModel
from app.models.user_model import UserModel


def _serialize_user(user):
    if not user:
        return None
    return {
        "id": str(user["_id"]),
        "email": user.get("email"),
        "first_name": user.get("first_name"),
        "last_name": user.get("last_name"),
        "role": user.get("role"),
    }


def _serialize_offer(offer):
    client = UserModel.find_by_id(str(offer["client_id"])) if offer.get("client_id") else None
    proposal_count = ProposalModel.count_for_offer(str(offer["_id"]))
    deadline = offer.get("deadline")
    if isinstance(deadline, datetime):
        deadline = deadline.isoformat()

    return {
        "id": str(offer["_id"]),
        "client_id": str(offer["client_id"]),
        "title": offer.get("title"),
        "description": offer.get("description", ""),
        "budget": offer.get("budget", 0),
        "deadline": deadline,
        "delivery_days": offer.get("delivery_days", 0),
        "category": offer.get("category", "General"),
        "tags": offer.get("tags", []),
        "status": offer.get("status", "open"),
        "proposal_count": proposal_count,
        "created_at": offer["created_at"].isoformat() if offer.get("created_at") else None,
        "updated_at": offer["updated_at"].isoformat() if offer.get("updated_at") else None,
        "client": _serialize_user(client),
    }


class OfferService:
    @staticmethod
    def create_offer(user_id, data):
        user = UserModel.find_by_id(str(user_id))
        if not user:
            return {"error": "User not found"}, 404
        if user.get("role") not in {"client", "admin"}:
            return {"error": "Only clients can publish offers"}, 403

        title = (data.get("title") or "").strip()
        description = (data.get("description") or "").strip()
        budget = float(data.get("budget", 0) or 0)
        if not title or not description or budget <= 0:
            return {"error": "title, description, and budget are required"}, 400

        tags = data.get("tags", [])
        if isinstance(tags, str):
            tags = [tag.strip() for tag in tags.split(",") if tag.strip()]

        offer = OfferModel.create_offer({
            "client_id": str(user_id),
            "title": title,
            "description": description,
            "budget": budget,
            "deadline": data.get("deadline"),
            "delivery_days": data.get("delivery_days", 0),
            "category": data.get("category", "General"),
            "tags": tags,
            "status": data.get("status", "open"),
        })
        return {"message": "Offer created", "offer": _serialize_offer(offer)}, 201

    @staticmethod
    def list_offers(limit=50, status="open"):
        offers = OfferModel.list_public(limit=limit, status=status)
        return {"offers": [_serialize_offer(offer) for offer in offers]}, 200

    @staticmethod
    def get_offer(user_id, offer_id):
        offer = OfferModel.find_by_id(offer_id)
        if not offer:
            return {"error": "Offer not found"}, 404
        return {"offer": _serialize_offer(offer)}, 200

    @staticmethod
    def get_my_offers(user_id, limit=50):
        offers = OfferModel.list_for_client(user_id, limit=limit)
        return {"offers": [_serialize_offer(offer) for offer in offers]}, 200

    @staticmethod
    def update_offer(user_id, offer_id, data):
        if not ObjectId.is_valid(str(offer_id)):
            return {"error": "Invalid offer id"}, 400
        offer = OfferModel.find_by_id(offer_id)
        if not offer:
            return {"error": "Offer not found"}, 404
        if str(offer.get("client_id")) != str(user_id):
            return {"error": "Unauthorized"}, 403

        updates = {}
        for field in ["title", "description", "deadline", "category", "status"]:
            if field in data:
                updates[field] = data[field]
        if "budget" in data:
            updates["budget"] = float(data.get("budget") or 0)
        if "delivery_days" in data:
            updates["delivery_days"] = int(data.get("delivery_days") or 0)
        if "tags" in data:
            tags = data.get("tags") or []
            if isinstance(tags, str):
                tags = [tag.strip() for tag in tags.split(",") if tag.strip()]
            updates["tags"] = tags

        if not updates:
            return {"error": "No updates provided"}, 400

        OfferModel.update_offer(offer_id, updates)
        updated = OfferModel.find_by_id(offer_id)
        return {"message": "Offer updated", "offer": _serialize_offer(updated)}, 200

    @staticmethod
    def delete_offer(user_id, offer_id):
        offer = OfferModel.find_by_id(offer_id)
        if not offer:
            return {"error": "Offer not found"}, 404
        if str(offer.get("client_id")) != str(user_id):
            return {"error": "Unauthorized"}, 403
        OfferModel.delete_offer(offer_id)
        return {"message": "Offer closed"}, 200

