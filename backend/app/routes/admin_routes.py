from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required
from bson import ObjectId

from app.models.gig_model import GigModel
from app.models.product_model import ProductModel
from app.models.report_model import ReportModel
from app.models.user_model import UserModel
from app.services.product_service import ProductService
from app.services.payout_service import PayoutService
from app.services.reference_data_service import ReferenceDataService
from app.services.verification_service import VerificationService

admin_bp = Blueprint("admin_bp", __name__)


def get_current_admin():
    user_id = get_jwt_identity()
    admin_user = UserModel.find_by_id(user_id)
    if not admin_user or admin_user.get("role") != "admin":
        return None
    return admin_user


def _serialize_admin_user(user_doc):
    return {
        "id": str(user_doc["_id"]),
        "email": user_doc.get("email"),
        "first_name": user_doc.get("first_name"),
        "last_name": user_doc.get("last_name"),
        "role": user_doc.get("role"),
        "status": user_doc.get("status"),
        "created_at": user_doc.get("created_at").isoformat() if user_doc.get("created_at") else None,
        "updated_at": user_doc.get("updated_at").isoformat() if user_doc.get("updated_at") else None,
    }


def _serialize_admin_gig(gig):
    return {
        "id": str(gig["_id"]),
        "title": gig.get("title"),
        "description": gig.get("description", ""),
        "category": gig.get("category", "General"),
        "price": gig.get("price", 0),
        "status": gig.get("status", "active"),
        "views": gig.get("views", 0),
        "orders": gig.get("orders", 0),
        "created_at": gig.get("created_at").isoformat() if gig.get("created_at") else None,
        "updated_at": gig.get("updated_at").isoformat() if gig.get("updated_at") else None,
        "freelancer": {
            "id": str(gig["freelancer_id"]),
            "name": gig.get("freelancer_name", ""),
            "avatar": gig.get("freelancer_avatar"),
        },
    }


def _serialize_report(report_doc):
    return {
        "id": str(report_doc["_id"]),
        "status": report_doc.get("status", "open"),
        "target_type": report_doc.get("target_type"),
        "target_id": report_doc.get("target_id"),
        "reason": report_doc.get("reason", ""),
        "details": report_doc.get("details", ""),
        "created_at": report_doc.get("created_at").isoformat() if report_doc.get("created_at") else None,
        "resolved_at": report_doc.get("resolved_at").isoformat() if report_doc.get("resolved_at") else None,
    }


@admin_bp.route("/summary", methods=["GET"])
@jwt_required()
def get_admin_summary():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    verification_summary, _ = VerificationService.get_summary()
    result = {
        "users": {
            "total": UserModel._collection().count_documents({}),
            "active": UserModel._collection().count_documents({"status": "active"}),
            "pending": UserModel._collection().count_documents({"status": "pending"}),
            "blocked": UserModel._collection().count_documents({"status": "blocked"}),
        },
        "gigs": {
            "total": GigModel.count_all(),
            "pending": GigModel.count_by_status("pending"),
            "active": GigModel.count_by_status("active"),
            "deleted": GigModel.count_by_status("deleted"),
        },
        "products": {
            "pending": ProductModel.count_by_status("pending"),
            "approved": ProductModel.count_by_status("approved"),
            "rejected": ProductModel.count_by_status("rejected"),
        },
        "verifications": {
            "pending": verification_summary["pending"],
            "approved": verification_summary["approved"],
            "rejected": verification_summary["rejected"],
        },
        "reports": {
            "open": ReportModel._collection().count_documents({"status": "open"}),
            "resolved": ReportModel._collection().count_documents({"status": "resolved"}),
        },
    }
    return jsonify(result), 200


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


@admin_bp.route("/products-review", methods=["GET"])
@jwt_required()
def get_products_review():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    result, code = ProductService.get_pending_products()
    return jsonify(result), code


@admin_bp.route("/products-review/summary", methods=["GET"])
@jwt_required()
def get_products_review_summary():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    result = {
        "pending": ProductModel.count_by_status("pending"),
        "approved": ProductModel.count_by_status("approved"),
        "rejected": ProductModel.count_by_status("rejected"),
    }
    return jsonify(result), 200


@admin_bp.route("/products-review/<product_id>", methods=["PATCH"])
@jwt_required()
def review_product(product_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json() or {}
    status = data.get("status")
    notes = data.get("notes")

    result, code = ProductService.review_product(product_id, status, notes)
    return jsonify(result), code


@admin_bp.route("/gigs-review", methods=["GET"])
@jwt_required()
def get_gigs_review():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    # Default to moderation queue (pending) unless a status filter is provided.
    status = request.args.get("status", "pending")
    limit = request.args.get("limit", default=50, type=int)
    gigs = GigModel.list_for_admin(limit=limit, status=status if status else None)
    return jsonify({
        "gigs": [_serialize_admin_gig(gig) for gig in gigs],
        "summary": {
            "total": GigModel.count_all(),
            "active": GigModel.count_by_status("active"),
            "pending": GigModel.count_by_status("pending"),
            "deleted": GigModel.count_by_status("deleted"),
        }
    }), 200


@admin_bp.route("/gigs-review/<gig_id>", methods=["PATCH"])
@jwt_required()
def review_gig(gig_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json() or {}
    status = data.get("status")

    if status not in {"active", "deleted"}:
        return jsonify({"error": "Invalid status"}), 400

    updated = GigModel.update_status(gig_id, status)
    if not updated:
        return jsonify({"error": "Gig not found or unchanged"}), 404

    gig = GigModel.find_by_id(gig_id)
    return jsonify({
        "message": "Gig updated",
        "gig": _serialize_admin_gig(gig) if gig else None,
    }), 200


@admin_bp.route("/reports", methods=["GET"])
@jwt_required()
def list_reports():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    status = request.args.get("status", "open")
    limit = request.args.get("limit", default=50, type=int)
    reports = ReportModel.list_reports(status=status, limit=limit)
    return jsonify({"reports": [_serialize_report(report) for report in reports]}), 200


@admin_bp.route("/reports/<report_id>/resolve", methods=["PATCH"])
@jwt_required()
def resolve_report(report_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    report = ReportModel.find_by_id(report_id)
    if not report:
        return jsonify({"error": "Report not found"}), 404

    ReportModel.resolve(report_id, str(admin_user["_id"]))
    updated = ReportModel.find_by_id(report_id)
    return jsonify({"message": "Report resolved", "report": _serialize_report(updated) if updated else None}), 200


@admin_bp.route("/withdrawals", methods=["GET"])
@jwt_required()
def list_withdrawals():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    status = request.args.get("status", "requested")
    limit = request.args.get("limit", default=50, type=int)
    result, code = PayoutService.admin_list_withdrawals(status=status, limit=limit)
    return jsonify(result), code


@admin_bp.route("/withdrawals/<withdrawal_id>", methods=["PATCH"])
@jwt_required()
def review_withdrawal(withdrawal_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    data = request.get_json() or {}
    status = data.get("status")
    notes = data.get("notes")
    result, code = PayoutService.admin_review_withdrawal(str(admin_user["_id"]), withdrawal_id, status, notes)
    return jsonify(result), code


@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def admin_list_users():
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    q = (request.args.get("q") or "").strip().lower()
    limit = request.args.get("limit", default=50, type=int)

    query = {"is_active": True}
    if q:
        query["$or"] = [
            {"email": {"$regex": q, "$options": "i"}},
            {"first_name": {"$regex": q, "$options": "i"}},
            {"last_name": {"$regex": q, "$options": "i"}},
        ]

    users = list(
        UserModel._collection()
        .find(query, {"password": 0})
        .sort("updated_at", -1)
        .limit(limit)
    )

    return jsonify({"users": [_serialize_admin_user(u) for u in users]}), 200


@admin_bp.route("/users/<user_id>", methods=["PATCH"])
@jwt_required()
def admin_update_user(user_id):
    admin_user = get_current_admin()
    if not admin_user:
        return jsonify({"error": "Admin access required"}), 403

    if not ObjectId.is_valid(str(user_id)):
        return jsonify({"error": "Invalid user id"}), 400

    data = request.get_json() or {}
    role = data.get("role")
    status = data.get("status")

    updates = {}
    if role is not None:
        if role not in {"freelancer", "client", "admin"}:
            return jsonify({"error": "Invalid role"}), 400
        updates["role"] = role
    if status is not None:
        if status not in {"pending", "active", "blocked"}:
            return jsonify({"error": "Invalid status"}), 400
        updates["status"] = status

    if not updates:
        return jsonify({"error": "No valid fields provided"}), 400

    UserModel.update_user(user_id, updates)
    updated = UserModel.find_by_id(user_id)
    return jsonify({"message": "User updated", "user": _serialize_admin_user(updated) if updated else None}), 200


@admin_bp.route("/reference-data", methods=["GET"])
@jwt_required()
def get_reference_data():
    if not get_current_admin():
        return jsonify({"error": "Admin access required"}), 403
    return jsonify({
        "categories": ReferenceDataService.get_categories(),
        "tags": ReferenceDataService.get_skill_docs(),
    }), 200


@admin_bp.route("/reference-data/categories", methods=["POST"])
@jwt_required()
def save_category():
    if not get_current_admin():
        return jsonify({"error": "Admin access required"}), 403
    data = request.get_json() or {}
    result, code = ReferenceDataService.upsert_category(data.get("id"), data.get("label"))
    return jsonify(result), code


@admin_bp.route("/reference-data/categories/<category_id>", methods=["DELETE"])
@jwt_required()
def disable_category(category_id):
    if not get_current_admin():
        return jsonify({"error": "Admin access required"}), 403
    result, code = ReferenceDataService.disable_category(category_id)
    return jsonify(result), code


@admin_bp.route("/reference-data/tags", methods=["POST"])
@jwt_required()
def save_tag():
    if not get_current_admin():
        return jsonify({"error": "Admin access required"}), 403
    data = request.get_json() or {}
    result, code = ReferenceDataService.upsert_skill(data.get("name"), data.get("categories", []))
    return jsonify(result), code


@admin_bp.route("/reference-data/tags/<tag_name>", methods=["DELETE"])
@jwt_required()
def disable_tag(tag_name):
    if not get_current_admin():
        return jsonify({"error": "Admin access required"}), 403
    result, code = ReferenceDataService.disable_skill(tag_name)
    return jsonify(result), code
