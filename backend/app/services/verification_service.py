from bson import ObjectId
from bson.errors import InvalidId

from app.models.user_model import UserModel
from app.models.verification_request_model import VerificationRequestModel


class VerificationService:
    @staticmethod
    def _is_valid_object_id(value):
        try:
            ObjectId(value)
            return True
        except (InvalidId, TypeError):
            return False

    @staticmethod
    def create_request_for_user(user):
        if not user or user.get("role") != "freelancer":
            return None
        if user.get("profile_status") != "pending":
            return None

        user_id = str(user["_id"])
        existing_request = VerificationRequestModel.find_pending_by_freelancer_id(user_id)
        if existing_request:
            return existing_request

        return VerificationRequestModel.create_request(user_id)

    @staticmethod
    def sync_pending_freelancers():
        pending_freelancers = UserModel.find_pending_freelancers()

        for freelancer in pending_freelancers:
            VerificationService.create_request_for_user(freelancer)

    @staticmethod
    def get_requests(status="pending"):
        VerificationService.sync_pending_freelancers()
        requests = VerificationRequestModel.list_requests(status)
        serialized = []

        for request_doc in requests:
            freelancer = UserModel.find_by_id(str(request_doc["freelancer_id"]))
            if not freelancer:
                continue

            profile = freelancer.get("profile", {})
            full_name = " ".join(filter(None, [
                freelancer.get("first_name"),
                freelancer.get("last_name"),
            ])).strip()

            serialized.append({
                "id": str(request_doc["_id"]),
                "status": request_doc.get("status"),
                "notes": request_doc.get("notes"),
                "requested_at": request_doc.get("requested_at").isoformat() if request_doc.get("requested_at") else None,
                "updated_at": request_doc.get("updated_at").isoformat() if request_doc.get("updated_at") else None,
                "freelancer": {
                    "id": str(freelancer["_id"]),
                    "email": freelancer.get("email"),
                    "first_name": freelancer.get("first_name"),
                    "last_name": freelancer.get("last_name"),
                    "full_name": full_name or freelancer.get("email", "Freelancer"),
                    "status": freelancer.get("status"),
                    "profile_status": freelancer.get("profile_status", "draft"),
                    "profile_review_notes": freelancer.get("profile_review_notes"),
                    "title": profile.get("title"),
                    "bio": profile.get("bio"),
                    "skills": profile.get("skills", []),
                    "location": profile.get("location"),
                    "avatar": profile.get("avatar"),
                },
            })

        return {"requests": serialized}, 200

    @staticmethod
    def get_summary():
        VerificationService.sync_pending_freelancers()
        pending_count = VerificationRequestModel.count_requests("pending")
        approved_count = VerificationRequestModel.count_requests("approved")
        rejected_count = VerificationRequestModel.count_requests("rejected")

        return {
            "pending": pending_count,
            "approved": approved_count,
            "rejected": rejected_count,
        }, 200

    @staticmethod
    def review_request(request_id, admin_id, status, notes=None):
        if status not in {"approved", "rejected"}:
            return {"error": "Invalid review status"}, 400

        if not VerificationService._is_valid_object_id(request_id):
            return {"error": "Invalid request id"}, 400

        request_doc = VerificationRequestModel.find_by_id(request_id)
        if not request_doc:
            return {"error": "Verification request not found"}, 404

        freelancer_id = str(request_doc["freelancer_id"])
        freelancer = UserModel.find_by_id(freelancer_id)
        if not freelancer:
            return {"error": "Freelancer not found"}, 404

        VerificationRequestModel.update_request(request_id, {
            "status": status,
            "notes": notes,
            "reviewed_by": ObjectId(admin_id),
        })

        UserModel.update_user(freelancer_id, {
            "status": "active" if status == "approved" else "pending",
            "profile_status": "approved" if status == "approved" else "rejected",
            "profile_review_notes": notes if status == "rejected" else None,
        })

        updated_request = VerificationRequestModel.find_by_id(request_id)
        updated_freelancer = UserModel.find_by_id(freelancer_id)

        return {
            "message": f"Freelancer account {status}.",
            "request": {
                "id": str(updated_request["_id"]),
                "status": updated_request.get("status"),
                "notes": updated_request.get("notes"),
            },
            "freelancer": {
                "id": str(updated_freelancer["_id"]),
                "status": updated_freelancer.get("status"),
                "profile_status": updated_freelancer.get("profile_status"),
                "profile_review_notes": updated_freelancer.get("profile_review_notes"),
                "email": updated_freelancer.get("email"),
            },
        }, 200
