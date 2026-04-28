from flask import Blueprint, jsonify, request

from app.services.reference_data_service import ReferenceDataService

profile_bp = Blueprint("profile_bp", __name__)


@profile_bp.route("/categories", methods=["GET"])
def get_categories():
    """DB-backed profile categories."""
    return jsonify({"categories": ReferenceDataService.get_categories()}), 200


@profile_bp.route("/skills", methods=["GET"])
def get_skills():
    """DB-backed skills list (names only)."""
    return jsonify({"skills": ReferenceDataService.get_skills()}), 200


@profile_bp.route("/education-degrees", methods=["GET"])
def get_education_degrees():
    return jsonify({"degrees": ReferenceDataService.get_degrees()}), 200


@profile_bp.route("/currencies", methods=["GET"])
def get_currencies():
    return jsonify({"currencies": ReferenceDataService.get_currencies()}), 200


@profile_bp.route("/skills/search", methods=["GET"])
def search_skills():
    query = request.args.get("q", "")
    category = request.args.get("category", "")
    return jsonify({"skills": ReferenceDataService.search_skills(query=query, category=category, limit=50)}), 200

