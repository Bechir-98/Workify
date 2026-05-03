from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.services.offer_service import OfferService

offers_bp = Blueprint("offers_bp", __name__)


@offers_bp.route("", methods=["GET"])
@jwt_required(optional=True)
def list_offers():
    result, code = OfferService.list_offers(
        limit=request.args.get("limit", 50, type=int),
        status=request.args.get("status", "open"),
    )
    return jsonify(result), code


@offers_bp.route("", methods=["POST"])
@jwt_required()
def create_offer():
    result, code = OfferService.create_offer(get_jwt_identity(), request.get_json() or {})
    return jsonify(result), code


@offers_bp.route("/mine", methods=["GET"])
@jwt_required()
def my_offers():
    result, code = OfferService.get_my_offers(
        get_jwt_identity(),
        limit=request.args.get("limit", 50, type=int),
    )
    return jsonify(result), code


@offers_bp.route("/<offer_id>", methods=["GET"])
@jwt_required(optional=True)
def get_offer(offer_id):
    result, code = OfferService.get_offer(get_jwt_identity(), offer_id)
    return jsonify(result), code


@offers_bp.route("/<offer_id>", methods=["PUT"])
@jwt_required()
def update_offer(offer_id):
    result, code = OfferService.update_offer(get_jwt_identity(), offer_id, request.get_json() or {})
    return jsonify(result), code


@offers_bp.route("/<offer_id>", methods=["DELETE"])
@jwt_required()
def delete_offer(offer_id):
    result, code = OfferService.delete_offer(get_jwt_identity(), offer_id)
    return jsonify(result), code

