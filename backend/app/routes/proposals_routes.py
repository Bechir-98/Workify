from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.proposal_service import ProposalService

proposals_bp = Blueprint("proposals_bp", __name__)


@proposals_bp.route("", methods=["POST"])
@jwt_required()
def create_proposal():
    data = request.get_json() or {}
    result, code = ProposalService.create_proposal(get_jwt_identity(), data)
    return jsonify(result), code


@proposals_bp.route("/me", methods=["GET"])
@jwt_required()
def get_my_proposals():
    user_id = get_jwt_identity()
    role = request.args.get("role")
    result, code = ProposalService.get_user_proposals(user_id, role=role, limit=request.args.get("limit", 20, type=int))
    return jsonify(result), code


@proposals_bp.route("/recent", methods=["GET"])
def get_recent_proposals():
    result, code = ProposalService.get_recent_proposals(limit=request.args.get("limit", 5, type=int))
    return jsonify(result), code


@proposals_bp.route("/<proposal_id>", methods=["GET"])
@jwt_required()
def get_proposal(proposal_id):
    proposal = ProposalService.get_proposal(get_jwt_identity(), proposal_id)
    return jsonify(proposal[0]), proposal[1]


@proposals_bp.route("/<proposal_id>/status", methods=["PATCH"])
@jwt_required()
def update_status(proposal_id):
    data = request.get_json() or {}
    status = data.get("status")
    result, code = ProposalService.update_status(get_jwt_identity(), proposal_id, status)
    return jsonify(result), code


@proposals_bp.route("/<proposal_id>", methods=["DELETE"])
@jwt_required()
def delete_proposal(proposal_id):
    result, code = ProposalService.delete_proposal(get_jwt_identity(), proposal_id)
    return jsonify(result), code
