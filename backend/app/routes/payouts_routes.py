from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.payout_service import PayoutService

payouts_bp = Blueprint("payouts_bp", __name__)


@payouts_bp.route("/balance", methods=["GET"])
@jwt_required()
def balance():
    user_id = get_jwt_identity()
    result, code = PayoutService.get_balance(user_id)
    return jsonify(result), code


@payouts_bp.route("/withdrawals", methods=["POST"])
@jwt_required()
def request_withdrawal():
    user_id = get_jwt_identity()
    result, code = PayoutService.request_withdrawal(user_id, request.get_json() or {})
    return jsonify(result), code


@payouts_bp.route("/withdrawals/mine", methods=["GET"])
@jwt_required()
def my_withdrawals():
    user_id = get_jwt_identity()
    result, code = PayoutService.list_my_withdrawals(user_id, limit=request.args.get("limit", 50, type=int))
    return jsonify(result), code

