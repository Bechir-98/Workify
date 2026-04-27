from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models.gig_model import GigModel
from app.models.product_model import ProductModel
from app.models.user_model import UserModel
from app.services.product_service import ProductService
from app.services.verification_service import VerificationService

admin_bp = Blueprint("admin_bp", __name__)


def get_current_admin():
    user_id = get_jwt_identity()
    admin_user = UserModel.find_by_id(user_id)
    if not admin_user or admin_user.get("role") != "admin":
        return None
    return admin_user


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
        }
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

    status = request.args.get("status")
    limit = request.args.get("limit", default=50, type=int)
    gigs = GigModel.list_for_admin(limit=limit, status=status if status else None)
    return jsonify({
        "gigs": [_serialize_admin_gig(gig) for gig in gigs],
        "summary": {
            "total": GigModel.count_all(),
            "active": GigModel.count_by_status("active"),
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
