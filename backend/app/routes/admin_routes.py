from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models.user_model import UserModel
from app.services.verification_service import VerificationService

admin_bp = Blueprint("admin_bp", __name__)


def get_current_admin():
    user_id = get_jwt_identity()
    admin_user = UserModel.find_by_id(user_id)
    if not admin_user or admin_user.get("role") != "admin":
        return None
    return admin_user


@admin_bp.route("/freelancer-verifications", methods=["GET"])
@jwt_required()
def get_freelancer_verifications():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    status = request.args.get("status", "pending")
    result, code = VerificationService.get_requests(status)
    return jsonify(result), code


@admin_bp.route("/freelancer-verifications/summary", methods=["GET"])
@jwt_required()
def get_freelancer_verification_summary():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    result, code = VerificationService.get_summary()
    return jsonify(result), code


@admin_bp.route("/freelancer-verifications/<request_id>", methods=["PATCH"])
@jwt_required()
def review_freelancer_verification(request_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json() or {}
    status = data.get("status")
    notes = data.get("notes")

    result, code = VerificationService.review_request(
        request_id,
        str(admin_user["_id"]),
        status,
        notes,
    )
    return jsonify(result), code
