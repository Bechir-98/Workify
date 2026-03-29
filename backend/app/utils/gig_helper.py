"""
Gig Helper - Complete gig management functionality in a single file.
Handles all gig-related operations: CRUD, validation, formatting, and business logic.
"""

from datetime import datetime
from bson import ObjectId
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import mongo
from app.models.user_model import UserModel

# Create blueprint
gig_bp = Blueprint('gig_bp', __name__)

# ================================
# VALIDATION FUNCTIONS
# ================================

def validate_gig_data(gig_data, partial=False):
    """
    Validate gig data for creation/update.

    Args:
        gig_data (dict): Gig data to validate
        partial (bool): Whether this is a partial update

    Returns:
        dict: {"valid": bool, "error": str or None}
    """
    required_fields = ["title", "description", "category", "price"]

    # For partial updates, only validate provided fields
    if partial:
        required_fields = [field for field in required_fields if field in gig_data]

    # Check required fields
    for field in required_fields:
        if field not in gig_data or not gig_data[field]:
            return {"valid": False, "error": f"{field} is required"}

    # Validate title
    if "title" in gig_data:
        title = gig_data["title"].strip()
        if len(title) < 5:
            return {"valid": False, "error": "Title must be at least 5 characters long"}
        if len(title) > 100:
            return {"valid": False, "error": "Title must be less than 100 characters"}

    # Validate description
    if "description" in gig_data:
        description = gig_data["description"].strip()
        if len(description) < 20:
            return {"valid": False, "error": "Description must be at least 20 characters long"}
        if len(description) > 2000:
            return {"valid": False, "error": "Description must be less than 2000 characters"}

    # Validate price
    if "price" in gig_data:
        try:
            price = float(gig_data["price"])
            if price <= 0:
                return {"valid": False, "error": "Price must be greater than 0"}
            if price > 10000:
                return {"valid": False, "error": "Price cannot exceed $10,000"}
        except (ValueError, TypeError):
            return {"valid": False, "error": "Price must be a valid number"}

    # Validate category
    valid_categories = [
        "Design", "Writing", "Development", "Marketing", "AI",
        "Video", "Music", "Photography", "Translation", "Consulting"
    ]
    if "category" in gig_data and gig_data["category"] not in valid_categories:
        return {"valid": False, "error": f"Category must be one of: {', '.join(valid_categories)}"}

    return {"valid": True, "error": None}

# ================================
# FORMATTING FUNCTIONS
# ================================

def format_gig_response(gig, detailed=False):
    """
    Format a gig document for API response.

    Args:
        gig (dict): Raw gig document from database
        detailed (bool): Whether to include detailed information

    Returns:
        dict: Formatted gig data
    """
    formatted = {
        "id": str(gig["_id"]),
        "title": gig["title"],
        "description": gig["description"],
        "category": gig["category"],
        "price": gig["price"],
        "location": gig.get("location", "Remote"),
        "rating": gig.get("rating", 0.0),
        "delivery": gig.get("delivery", "3 days"),
        "image": gig.get("image"),
        "freelancer": {
            "id": str(gig["freelancer_id"]),
            "name": gig["freelancer_name"],
            "avatar": gig.get("freelancer_avatar")
        },
        "tags": gig.get("tags", []),
        "status": gig["status"],
        "created_at": gig["created_at"].isoformat() if gig.get("created_at") else None,
        "updated_at": gig["updated_at"].isoformat() if gig.get("updated_at") else None,
        "views": gig.get("views", 0),
        "orders": gig.get("orders", 0)
    }

    if detailed:
        # Add additional fields for detailed view
        formatted.update({
            "detailed_description": gig.get("detailed_description", ""),
            "requirements": gig.get("requirements", []),
            "gallery": gig.get("gallery", []),
            "reviews": gig.get("reviews", []),
            "faq": gig.get("faq", [])
        })

    return formatted

# ================================
# DATABASE OPERATIONS (MODEL)
# ================================

class GigHelper:
    """Complete gig management functionality."""

    @staticmethod
    def _collection():
        """Get the gigs collection."""
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized.")
        return mongo.db.gigs

    @staticmethod
    def _build_query(filters=None):
        """
        Build MongoDB query from filters.

        Args:
            filters (dict): Query filters

        Returns:
            dict: MongoDB query dictionary
        """
        query = {"status": "active"}  # Only active gigs by default

        if filters:
            if "search" in filters and filters["search"]:
                search_term = filters["search"]
                query["$or"] = [
                    {"title": {"$regex": search_term, "$options": "i"}},
                    {"description": {"$regex": search_term, "$options": "i"}},
                    {"category": {"$regex": search_term, "$options": "i"}}
                ]

            if "category" in filters and filters["category"]:
                query["category"] = filters["category"]

            if "min_price" in filters and filters["min_price"] is not None:
                query["price"] = {"$gte": filters["min_price"]}

            if "max_price" in filters and filters["max_price"] is not None:
                if "price" in query:
                    query["price"]["$lte"] = filters["max_price"]
                else:
                    query["price"] = {"$lte": filters["max_price"]}

            if "location" in filters and filters["location"]:
                query["location"] = {"$regex": filters["location"], "$options": "i"}

        return query

    @staticmethod
    def create_gig(gig_data):
        """
        Create a new gig document.

        Args:
            gig_data (dict): Gig data including title, description, price, etc.

        Returns:
            dict: Created gig document with _id
        """
        gig = {
            "_id": ObjectId(),
            "title": gig_data["title"],
            "description": gig_data["description"],
            "category": gig_data["category"],
            "price": gig_data["price"],
            "location": gig_data.get("location", "Remote"),
            "rating": gig_data.get("rating", 0.0),
            "delivery": gig_data.get("delivery", "3 days"),
            "image": gig_data.get("image"),
            "freelancer_id": gig_data["freelancer_id"],
            "freelancer_name": gig_data["freelancer_name"],
            "freelancer_avatar": gig_data.get("freelancer_avatar"),
            "tags": gig_data.get("tags", []),
            "status": "active",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "views": 0,
            "orders": 0
        }

        GigHelper._collection().insert_one(gig)
        return gig

    @staticmethod
    def find_all_gigs(filters=None, limit=50, skip=0):
        """
        Find gigs with optional filters.

        Args:
            filters (dict): Query filters
            limit (int): Maximum number of results
            skip (int): Number of results to skip

        Returns:
            list: List of gig documents
        """
        query = GigHelper._build_query(filters)

        gigs = list(GigHelper._collection()
                   .find(query)
                   .sort("created_at", -1)
                   .skip(skip)
                   .limit(limit))

        return gigs

    @staticmethod
    def find_by_id(gig_id):
        """
        Find a gig by its ID.

        Args:
            gig_id (str): Gig ID

        Returns:
            dict or None: Gig document or None if not found
        """
        try:
            return GigHelper._collection().find_one({"_id": ObjectId(gig_id)})
        except:
            return None

    @staticmethod
    def find_by_freelancer(freelancer_id, limit=20):
        """
        Find gigs by freelancer ID.

        Args:
            freelancer_id (str): Freelancer ID
            limit (int): Maximum results

        Returns:
            list: List of freelancer's gigs
        """
        return list(GigHelper._collection()
                   .find({"freelancer_id": freelancer_id})
                   .sort("created_at", -1)
                   .limit(limit))

    @staticmethod
    def update_gig(gig_id, update_data):
        """
        Update a gig document.

        Args:
            gig_id (str): Gig ID
            update_data (dict): Fields to update

        Returns:
            bool: True if updated, False otherwise
        """
        try:
            update_data["updated_at"] = datetime.utcnow()
            result = GigHelper._collection().update_one(
                {"_id": ObjectId(gig_id)},
                {"$set": update_data}
            )
            return result.modified_count > 0
        except:
            return False

    @staticmethod
    def delete_gig(gig_id):
        """
        Delete a gig (soft delete by setting status to deleted).

        Args:
            gig_id (str): Gig ID

        Returns:
            bool: True if deleted, False otherwise
        """
        try:
            result = GigHelper._collection().update_one(
                {"_id": ObjectId(gig_id)},
                {"$set": {"status": "deleted", "updated_at": datetime.utcnow()}}
            )
            return result.modified_count > 0
        except:
            return False

    @staticmethod
    def increment_views(gig_id):
        """Increment view count for a gig."""
        try:
            GigHelper._collection().update_one(
                {"_id": ObjectId(gig_id)},
                {"$inc": {"views": 1}}
            )
        except:
            pass

    @staticmethod
    def get_categories():
        """Get all unique categories."""
        return GigHelper._collection().distinct("category", {"status": "active"})

# ================================
# BUSINESS LOGIC (SERVICE)
# ================================

class GigService:
    """Service layer for gig business logic."""

    @staticmethod
    def get_filtered_gigs(search_term=None, category=None, min_price=None,
                         max_price=None, location=None, page=1, per_page=20):
        """
        Get gigs with filtering and pagination.

        Args:
            search_term (str): Search in title/description/category
            category (str): Filter by category
            min_price (float): Minimum price filter
            max_price (float): Maximum price filter
            location (str): Location filter
            page (int): Page number
            per_page (int): Items per page

        Returns:
            dict: Paginated gigs with metadata
        """
        filters = {}

        if search_term:
            filters["search"] = search_term
        if category:
            filters["category"] = category
        if min_price is not None:
            filters["min_price"] = min_price
        if max_price is not None:
            filters["max_price"] = max_price
        if location:
            filters["location"] = location

        skip = (page - 1) * per_page

        gigs = GigHelper.find_all_gigs(filters=filters, limit=per_page, skip=skip)

        # Format responses
        formatted_gigs = [format_gig_response(gig) for gig in gigs]

        # Get total count for pagination
        total_count = GigHelper._collection().count_documents(
            GigHelper._build_query(filters)
        )

        import math
        return {
            "gigs": formatted_gigs,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": total_count,
                "pages": math.ceil(total_count / per_page) if per_page > 0 else 0,
                "has_next": page * per_page < total_count,
                "has_prev": page > 1
            }
        }

    @staticmethod
    def get_gig_details(gig_id, increment_views=True):
        """
        Get detailed gig information.

        Args:
            gig_id (str): Gig ID
            increment_views (bool): Whether to increment view count

        Returns:
            dict or None: Formatted gig details or None
        """
        gig = GigHelper.find_by_id(gig_id)

        if not gig:
            return None

        if increment_views:
            GigHelper.increment_views(gig_id)

        return format_gig_response(gig, detailed=True)

    @staticmethod
    def create_gig_for_user(user_id, gig_data):
        """
        Create a new gig for a user.

        Args:
            user_id (str): User ID of the freelancer
            gig_data (dict): Gig creation data

        Returns:
            dict: Result with success status and gig data or error
        """
        # Validate user exists and is a freelancer
        user = UserModel.find_by_id(user_id)
        if not user:
            return {"success": False, "error": "User not found"}

        if user.get("role") != "freelancer":
            return {"success": False, "error": "Only freelancers can create gigs"}

        # Validate gig data
        validation_result = validate_gig_data(gig_data)
        if not validation_result["valid"]:
            return {"success": False, "error": validation_result["error"]}

        # Prepare gig data
        gig_data["freelancer_id"] = user_id
        gig_data["freelancer_name"] = user.get("first_name", "") + " " + user.get("last_name", "")
        gig_data["freelancer_avatar"] = user.get("profile", {}).get("avatar")

        # Create gig
        try:
            gig = GigHelper.create_gig(gig_data)
            return {
                "success": True,
                "gig": format_gig_response(gig),
                "message": "Gig created successfully"
            }
        except Exception as e:
            return {"success": False, "error": f"Failed to create gig: {str(e)}"}

    @staticmethod
    def update_gig_for_user(gig_id, user_id, update_data):
        """
        Update a gig owned by a user.

        Args:
            gig_id (str): Gig ID
            user_id (str): User ID (must own the gig)
            update_data (dict): Fields to update

        Returns:
            dict: Update result
        """
        # Check if gig exists and user owns it
        gig = GigHelper.find_by_id(gig_id)
        if not gig:
            return {"success": False, "error": "Gig not found"}

        if str(gig["freelancer_id"]) != str(user_id):
            return {"success": False, "error": "You can only update your own gigs"}

        # Validate update data
        validation_result = validate_gig_data(update_data, partial=True)
        if not validation_result["valid"]:
            return {"success": False, "error": validation_result["error"]}

        # Update gig
        success = GigHelper.update_gig(gig_id, update_data)

        if success:
            updated_gig = GigHelper.find_by_id(gig_id)
            return {
                "success": True,
                "gig": format_gig_response(updated_gig),
                "message": "Gig updated successfully"
            }
        else:
            return {"success": False, "error": "Failed to update gig"}

    @staticmethod
    def delete_gig_for_user(gig_id, user_id):
        """
        Delete a gig owned by a user.

        Args:
            gig_id (str): Gig ID
            user_id (str): User ID (must own the gig)

        Returns:
            dict: Deletion result
        """
        # Check if gig exists and user owns it
        gig = GigHelper.find_by_id(gig_id)
        if not gig:
            return {"success": False, "error": "Gig not found"}

        if str(gig["freelancer_id"]) != str(user_id):
            return {"success": False, "error": "You can only delete your own gigs"}

        success = GigHelper.delete_gig(gig_id)

        if success:
            return {"success": True, "message": "Gig deleted successfully"}
        else:
            return {"success": False, "error": "Failed to delete gig"}

    @staticmethod
    def get_user_gigs(user_id, page=1, per_page=10):
        """
        Get gigs created by a specific user.

        Args:
            user_id (str): User ID

        Returns:
            dict: User's gigs with pagination
        """
        gigs = GigHelper.find_by_freelancer(user_id, limit=per_page)
        formatted_gigs = [format_gig_response(gig) for gig in gigs]

        return {
            "gigs": formatted_gigs,
            "count": len(formatted_gigs)
        }

    @staticmethod
    def get_categories():
        """
        Get all available gig categories.

        Returns:
            list: List of categories
        """
        return GigHelper.get_categories()

# ================================
# API ROUTES
# ================================

# ----------------------
# Get all gigs with filtering
# ----------------------
@gig_bp.route('', methods=['GET'])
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
@gig_bp.route('/<gig_id>', methods=['GET'])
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
@gig_bp.route('', methods=['POST'])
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
@gig_bp.route('/<gig_id>', methods=['PUT'])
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
@gig_bp.route('/<gig_id>', methods=['DELETE'])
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
@gig_bp.route('/my-gigs', methods=['GET'])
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
@gig_bp.route('/categories', methods=['GET'])
def get_categories():
    """
    Get all available gig categories.
    """
    try:
        categories = GigService.get_categories()
        return jsonify({"categories": categories}), 200

    except Exception as e:
        return jsonify({"error": f"Failed to fetch categories: {str(e)}"}), 500