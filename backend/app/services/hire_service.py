from bson import ObjectId

from app.models.hire_model import HireModel
from app.models.milestone_model import MilestoneModel
from app.models.user_model import UserModel
from app.services.payout_service import PayoutService


def _serialize_user(user):
    if not user:
        return None
    return {
        "id": str(user["_id"]),
        "email": user.get("email"),
        "first_name": user.get("first_name"),
        "last_name": user.get("last_name"),
        "role": user.get("role"),
        "status": user.get("status"),
    }


def _serialize_milestone(m):
    return {
        "id": str(m["_id"]),
        "hire_id": str(m["hire_id"]),
        "title": m.get("title", ""),
        "amount": m.get("amount", 0),
        "status": m.get("status", "pending"),
        "created_at": m.get("created_at").isoformat() if m.get("created_at") else None,
        "updated_at": m.get("updated_at").isoformat() if m.get("updated_at") else None,
    }


def _serialize_hire(hire, milestones):
    client = UserModel.find_by_id(str(hire["client_id"]))
    freelancer = UserModel.find_by_id(str(hire["freelancer_id"]))

    total = sum(float(m.get("amount", 0)) for m in milestones)
    paid = sum(float(m.get("amount", 0)) for m in milestones if m.get("status") == "paid")
    progress = 0
    if total > 0:
        progress = int(round((paid / total) * 100))

    return {
        "id": str(hire["_id"]),
        "title": hire.get("title", ""),
        "budget": hire.get("budget", 0),
        "status": hire.get("status", "active"),
        "client": _serialize_user(client),
        "freelancer": _serialize_user(freelancer),
        "proposal_id": str(hire["proposal_id"]) if hire.get("proposal_id") else None,
        "gig_id": str(hire["gig_id"]) if hire.get("gig_id") else None,
        "created_at": hire.get("created_at").isoformat() if hire.get("created_at") else None,
        "updated_at": hire.get("updated_at").isoformat() if hire.get("updated_at") else None,
        "milestones": [_serialize_milestone(m) for m in milestones],
        "summary": {
            "total": total,
            "paid": paid,
            "progress": progress,
        },
    }


class HireService:
    @staticmethod
    def create_from_proposal(proposal):
        proposal_id = str(proposal["_id"])
        existing = HireModel.find_by_proposal_id(proposal_id)
        if existing:
            return existing

        return HireModel.create_hire({
            "client_id": str(proposal["client_id"]),
            "freelancer_id": str(proposal["freelancer_id"]),
            "proposal_id": proposal_id,
            "gig_id": str(proposal["gig_id"]) if proposal.get("gig_id") else None,
            "title": proposal.get("title", ""),
            "budget": proposal.get("budget", 0),
            "status": "active",
        })

    @staticmethod
    def list_my_hires(user_id: str, role: str | None, limit: int = 50):
        hires = HireModel.list_for_user(user_id, role=role, limit=limit)
        payload = []
        for hire in hires:
            milestones = MilestoneModel.list_for_hire(str(hire["_id"]))
            payload.append(_serialize_hire(hire, milestones))
        return {"hires": payload}, 200

    @staticmethod
    def create_milestone(user_id: str, hire_id: str, data: dict):
        hire = HireModel.find_by_id(hire_id)
        if not hire:
            return {"error": "Hire not found"}, 404

        if str(hire["client_id"]) != str(user_id):
            return {"error": "Only the client can create milestones"}, 403

        title = (data.get("title") or "").strip()
        amount = data.get("amount")
        if not title or amount is None:
            return {"error": "title and amount are required"}, 400

        milestone = MilestoneModel.create_milestone({
            "hire_id": hire_id,
            "title": title,
            "amount": float(amount),
            "status": "pending",
            "created_by": user_id,
        })
        milestones = MilestoneModel.list_for_hire(hire_id)
        return {"message": "Milestone created", "milestone": _serialize_milestone(milestone), "hire": _serialize_hire(hire, milestones)}, 201

    @staticmethod
    def update_milestone_status(user_id: str, milestone_id: str, status: str):
        milestone = MilestoneModel.find_by_id(milestone_id)
        if not milestone:
            return {"error": "Milestone not found"}, 404

        hire = HireModel.find_by_id(str(milestone["hire_id"]))
        if not hire:
            return {"error": "Hire not found"}, 404

        allowed = {"pending", "submitted", "approved", "paid", "canceled"}
        if status not in allowed:
            return {"error": "Invalid status"}, 400

        is_client = str(hire["client_id"]) == str(user_id)
        is_freelancer = str(hire["freelancer_id"]) == str(user_id)

        current = milestone.get("status", "pending")

        # minimal workflow rules:
        # freelancer: pending/approved -> submitted
        # client: submitted -> approved, approved -> paid, pending -> canceled
        if status == "submitted":
            if not is_freelancer:
                return {"error": "Only freelancer can submit milestones"}, 403
            if current not in {"pending", "approved"}:
                return {"error": "Milestone cannot be submitted from current status"}, 400
        elif status == "approved":
            if not is_client:
                return {"error": "Only client can approve milestones"}, 403
            if current != "submitted":
                return {"error": "Only submitted milestones can be approved"}, 400
        elif status == "paid":
            if not is_client:
                return {"error": "Only client can mark milestones as paid"}, 403
            if current != "approved":
                return {"error": "Only approved milestones can be paid"}, 400
        elif status == "canceled":
            if not is_client:
                return {"error": "Only client can cancel milestones"}, 403
            if current not in {"pending", "submitted"}:
                return {"error": "Only pending/submitted milestones can be canceled"}, 400

        MilestoneModel.update_status(milestone_id, status)

        if status == "paid":
            # credit freelancer ledger once
            PayoutService.credit_freelancer_for_paid_milestone(
                freelancer_id=str(hire["freelancer_id"]),
                milestone_id=str(milestone["_id"]),
                amount=float(milestone.get("amount", 0)),
            )

        milestones = MilestoneModel.list_for_hire(str(hire["_id"]))
        return {"message": "Milestone updated", "hire": _serialize_hire(hire, milestones)}, 200
