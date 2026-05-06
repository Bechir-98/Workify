from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class ProposalModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.proposals

    @staticmethod
    def create_proposal(proposal_data):
        proposal = {
            "_id": ObjectId(),
            "freelancer_id": ObjectId(proposal_data["freelancer_id"]),
            "client_id": ObjectId(proposal_data["client_id"]),
            "gig_id": ObjectId(proposal_data["gig_id"]) if proposal_data.get("gig_id") else None,
            "offer_id": ObjectId(proposal_data["offer_id"]) if proposal_data.get("offer_id") else None,
            "title": proposal_data["title"],
            "description": proposal_data.get("description", ""),
            "budget": float(proposal_data.get("budget", 0)),
            "status": proposal_data.get("status", "pending"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        ProposalModel._collection().insert_one(proposal)
        return proposal

    @staticmethod
    def find_by_id(proposal_id):
        try:
            return ProposalModel._collection().find_one({"_id": ObjectId(proposal_id)})
        except Exception:
            return None

    @staticmethod
    def list_for_user(user_id, role=None, limit=20):
        query = {}
        if role == "freelancer":
            query["freelancer_id"] = ObjectId(user_id)
        elif role == "client":
            query["client_id"] = ObjectId(user_id)
        else:
            query["$or"] = [
                {"freelancer_id": ObjectId(user_id)},
                {"client_id": ObjectId(user_id)},
            ]

        return list(
            ProposalModel._collection()
            .find(query)
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_recent(limit=5):
        return list(
            ProposalModel._collection()
            .find({})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_by_status(status="pending"):
        return list(
            ProposalModel._collection()
            .find({"status": status})
            .sort("created_at", -1)
        )

    @staticmethod
    def list_for_offer(offer_id, limit=50):
        return list(
            ProposalModel._collection()
            .find({"offer_id": ObjectId(offer_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def count_for_offer(offer_id):
        try:
            return ProposalModel._collection().count_documents({"offer_id": ObjectId(offer_id)})
        except Exception:
            return 0

    @staticmethod
    def update_status(proposal_id, status):
        ProposalModel._collection().update_one(
            {"_id": ObjectId(proposal_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}},
        )

    @staticmethod
    def delete_proposal(proposal_id):
        ProposalModel._collection().delete_one({"_id": ObjectId(proposal_id)})
