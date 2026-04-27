from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.review_service import ReviewService

reviews_bp = Blueprint("reviews_bp", __name__)


@reviews_bp.route("", methods=["POST"])
@jwt_required()
def create_review():
    data = request.get_json() or {}
    result, code = ReviewService.create_review(get_jwt_identity(), data)
    return jsonify(result), code


@reviews_bp.route("/user/<user_id>", methods=["GET"])
def get_reviews_for_user(user_id):
    result, code = ReviewService.get_reviews_for_user(user_id)
    return jsonify(result), code


@reviews_bp.route("/recent", methods=["GET"])
def get_recent_reviews():
    result = ReviewService.get_recent_reviews(limit=request.args.get("limit", 20, type=int))
    return jsonify(result), 200

