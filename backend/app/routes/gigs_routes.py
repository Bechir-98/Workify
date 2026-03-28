# backend/app/routes/gigs_routes.py
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.gig_service import GigService

gigs_bp = Blueprint('gigs_bp', __name__)

# ----------------------
# Get all gigs with filtering
# ----------------------
@gigs_bp.route('', methods=['GET'])
def get_gigs():
    """
    Get gigs with optional filtering and pagination.
    Query params: search, category, min_price, max_price, location, page, per_page
    """
    try:
        # Extract query parameters
        search_term = request.args.get('search')
        category = request.args.get('category')
        min_price = request.args.get('min_price', type=float)
        max_price = request.args.get('max_price', type=float)
        location = request.args.get('location')
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)

        # Validate pagination
        if page < 1:
            page = 1
        if per_page < 1 or per_page > 100:
            per_page = 20

        result = GigService.get_filtered_gigs(
            search_term=search_term,
            category=category,
            min_price=min_price,
            max_price=max_price,
            location=location,
            page=page,
            per_page=per_page
        )

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": f"Failed to fetch gigs: {str(e)}"}), 500

# ----------------------
# Get single gig details
# ----------------------
@gigs_bp.route('/<gig_id>', methods=['GET'])
def get_gig(gig_id):
    """
    Get detailed information for a specific gig.
    """
    try:
        gig = GigService.get_gig_details(gig_id)

        if not gig:
            return jsonify({"error": "Gig not found"}), 404

        return jsonify({"gig": gig}), 200

    except Exception as e:
        return jsonify({"error": f"Failed to fetch gig: {str(e)}"}), 500

# ----------------------
# Create new gig (freelancers only)
# ----------------------
@gigs_bp.route('', methods=['POST'])
@jwt_required()
def create_gig():
    """
    Create a new gig. Requires authentication.
    """
    try:
        user_id = get_jwt_identity()
        gig_data = request.get_json()

        if not gig_data:
            return jsonify({"error": "No data provided"}), 400

        result = GigService.create_gig_for_user(user_id, gig_data)

        if result["success"]:
            return jsonify(result), 201
        else:
            return jsonify({"error": result["error"]}), 400

    except Exception as e:
        return jsonify({"error": f"Failed to create gig: {str(e)}"}), 500

# ----------------------
# Update gig (owner only)
# ----------------------
@gigs_bp.route('/<gig_id>', methods=['PUT'])
@jwt_required()
def update_gig(gig_id):
    """
    Update an existing gig. Only the owner can update.
    """
    try:
        user_id = get_jwt_identity()
        update_data = request.get_json()

        if not update_data:
            return jsonify({"error": "No data provided"}), 400

        result = GigService.update_gig_for_user(gig_id, user_id, update_data)

        if result["success"]:
            return jsonify(result), 200
        else:
            return jsonify({"error": result["error"]}), 403 if "own" in result["error"].lower() else 400

    except Exception as e:
        return jsonify({"error": f"Failed to update gig: {str(e)}"}), 500

# ----------------------
# Delete gig (owner only)
# ----------------------
@gigs_bp.route('/<gig_id>', methods=['DELETE'])
@jwt_required()
def delete_gig(gig_id):
    """
    Delete a gig. Only the owner can delete.
    """
    try:
        user_id = get_jwt_identity()

        result = GigService.delete_gig_for_user(gig_id, user_id)

        if result["success"]:
            return jsonify(result), 200
        else:
            return jsonify({"error": result["error"]}), 403 if "own" in result["error"].lower() else 400

    except Exception as e:
        return jsonify({"error": f"Failed to delete gig: {str(e)}"}), 500

# ----------------------
# Get user's gigs
# ----------------------
@gigs_bp.route('/my-gigs', methods=['GET'])
@jwt_required()
def get_user_gigs():
    """
    Get gigs created by the authenticated user.
    """
    try:
        user_id = get_jwt_identity()
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 10, type=int)

        result = GigService.get_user_gigs(user_id, page=page, per_page=per_page)

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": f"Failed to fetch user gigs: {str(e)}"}), 500

# ----------------------
# Get available categories
# ----------------------
@gigs_bp.route('/categories', methods=['GET'])
def get_categories():
    """
    Get all available gig categories.
    """
    try:
        categories = GigService.get_categories()
        return jsonify({"categories": categories}), 200

    except Exception as e:
        return jsonify({"error": f"Failed to fetch categories: {str(e)}"}), 500