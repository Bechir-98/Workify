from bson import ObjectId

from app.models.gig_model import GigModel
from app.models.offer_model import OfferModel
from app.models.proposal_model import ProposalModel
from app.models.user_model import UserModel
from app.services.hire_service import HireService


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


def _serialize_proposal(proposal):
    client = UserModel.find_by_id(str(proposal["client_id"]))
    freelancer = UserModel.find_by_id(str(proposal["freelancer_id"]))
    gig = GigModel.find_by_id(str(proposal["gig_id"])) if proposal.get("gig_id") else None
    offer = OfferModel.find_by_id(str(proposal["offer_id"])) if proposal.get("offer_id") else None

    return {
        "id": str(proposal["_id"]),
        "gig_id": str(proposal["gig_id"]) if proposal.get("gig_id") else None,
        "offer_id": str(proposal["offer_id"]) if proposal.get("offer_id") else None,
        "title": proposal.get("title"),
        "description": proposal.get("description", ""),
        "budget": proposal.get("budget", 0),
        "status": proposal.get("status", "pending"),
        "created_at": proposal["created_at"].isoformat() if proposal.get("created_at") else None,
        "updated_at": proposal["updated_at"].isoformat() if proposal.get("updated_at") else None,
        "client": _serialize_user(client),
        "freelancer": _serialize_user(freelancer),
        "gig": {
            "id": str(gig["_id"]),
            "title": gig.get("title"),
        } if gig else None,
        "offer": {
            "id": str(offer["_id"]),
            "title": offer.get("title"),
            "budget": offer.get("budget", 0),
        } if offer else None,
    }


class ProposalService:
    @staticmethod
    def create_proposal(user_id, data):
        title = (data.get("title") or "").strip()
        current_user = UserModel.find_by_id(str(user_id))
        if not current_user:
            return {"error": "User not found"}, 404

        if current_user.get("role") == "freelancer":
            freelancer_id = str(user_id)
            client_id = data.get("client_id")
            offer = OfferModel.find_by_id(data.get("offer_id")) if data.get("offer_id") else None
            if offer:
                client_id = str(offer["client_id"])
            if not client_id and data.get("client_email"):
                client = UserModel.find_by_email(data.get("client_email"))
                client_id = str(client["_id"]) if client else None
            freelancer = current_user
            client = UserModel.find_by_id(str(client_id)) if client_id else None
        else:
            client_id = str(user_id)
            freelancer_id = data.get("freelancer_id")
            if not freelancer_id and data.get("freelancer_email"):
                freelancer = UserModel.find_by_email(data.get("freelancer_email"))
                freelancer_id = str(freelancer["_id"]) if freelancer else None
            else:
                freelancer = UserModel.find_by_id(str(freelancer_id)) if freelancer_id else None
            client = current_user

        if not freelancer_id or not client_id or not title:
            return {"error": "title and a recipient are required"}, 400

        if not ObjectId.is_valid(str(freelancer_id)) or not ObjectId.is_valid(str(client_id)):
            return {"error": "Invalid freelancer/client id"}, 400

        if not freelancer or not client:
            return {"error": "User not found"}, 404

        if str(user_id) not in {str(freelancer_id), str(client_id)}:
            return {"error": "Unauthorized"}, 403

        proposal = ProposalModel.create_proposal({
            "freelancer_id": str(freelancer_id),
            "client_id": str(client_id),
            "gig_id": data.get("gig_id"),
            "offer_id": data.get("offer_id"),
            "title": title,
            "description": data.get("description", ""),
            "budget": data.get("budget", 0),
            "status": data.get("status", "pending"),
        })
        return {"message": "Proposal created successfully", "proposal": _serialize_proposal(proposal)}, 201

    @staticmethod
    def get_user_proposals(user_id, role=None, limit=20):
        proposals = ProposalModel.list_for_user(user_id, role=role, limit=limit)
        return {"proposals": [_serialize_proposal(p) for p in proposals]}, 200

    @staticmethod
    def get_recent_proposals(limit=5):
        proposals = ProposalModel.list_recent(limit=limit)
        return {"proposals": [_serialize_proposal(p) for p in proposals]}, 200

    @staticmethod
    def get_proposal(user_id, proposal_id):
        proposal = ProposalModel.find_by_id(proposal_id)
        if not proposal:
            return {"error": "Proposal not found"}, 404

        if str(user_id) not in {str(proposal["freelancer_id"]), str(proposal["client_id"])}:
            return {"error": "Unauthorized"}, 403

        return {"proposal": _serialize_proposal(proposal)}, 200

    @staticmethod
    def update_status(user_id, proposal_id, status):
        proposal = ProposalModel.find_by_id(proposal_id)
        if not proposal:
            return {"error": "Proposal not found"}, 404

        if str(user_id) not in {str(proposal["freelancer_id"]), str(proposal["client_id"])}:
            return {"error": "Unauthorized"}, 403

        if status not in {"pending", "accepted", "rejected", "withdrawn"}:
            return {"error": "Invalid status"}, 400

        ProposalModel.update_status(proposal_id, status)
        updated = ProposalModel.find_by_id(proposal_id)

        if updated and status == "accepted":
            # When a proposal is accepted, create (or reuse) a structured hire contract.
            try:
                HireService.create_from_proposal(updated)
            except Exception:
                # avoid failing the proposal status update if hire creation fails
                pass
        return {"message": "Proposal updated", "proposal": _serialize_proposal(updated)}, 200

    @staticmethod
    def delete_proposal(user_id, proposal_id):
        proposal = ProposalModel.find_by_id(proposal_id)
        if not proposal:
            return {"error": "Proposal not found"}, 404

        if str(user_id) not in {str(proposal["freelancer_id"]), str(proposal["client_id"])}:
            return {"error": "Unauthorized"}, 403

        ProposalModel.delete_proposal(proposal_id)
        return {"message": "Proposal deleted"}, 200
