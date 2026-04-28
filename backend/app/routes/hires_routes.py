from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.hire_service import HireService

hires_bp = Blueprint("hires_bp", __name__)


@hires_bp.route("/me", methods=["GET"])
@jwt_required()
def my_hires():
    user_id = get_jwt_identity()
    role = request.args.get("role")
    limit = request.args.get("limit", 50, type=int)
    result, code = HireService.list_my_hires(user_id, role=role, limit=limit)
    return jsonify(result), code


@hires_bp.route("/<hire_id>/milestones", methods=["POST"])
@jwt_required()
def create_milestone(hire_id):
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    result, code = HireService.create_milestone(user_id, hire_id, data)
    return jsonify(result), code


@hires_bp.route("/milestones/<milestone_id>/status", methods=["PATCH"])
@jwt_required()
def update_milestone_status(milestone_id):
    user_id = get_jwt_identity()
    data = request.get_json() or {}
    status = data.get("status")
    result, code = HireService.update_milestone_status(user_id, milestone_id, status)
    return jsonify(result), code
