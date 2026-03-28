from app.models.gig_model import GigModel
from app.models.user_model import UserModel
from app.utils.gig_helper import format_gig_response, validate_gig_data

import math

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

        gigs = GigModel.find_all_gigs(filters=filters, limit=per_page, skip=skip)

        # Format responses
        formatted_gigs = [format_gig_response(gig) for gig in gigs]

        # Get total count for pagination
        total_count = GigModel._collection().count_documents(
            GigModel._build_query(filters)
        )

        return {
            "gigs": formatted_gigs,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": total_count,
                "pages": math.ceil(total_count / per_page),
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
        gig = GigModel.find_by_id(gig_id)

        if not gig:
            return None

        if increment_views:
            GigModel.increment_views(gig_id)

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
            gig = GigModel.create_gig(gig_data)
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
        gig = GigModel.find_by_id(gig_id)
        if not gig:
            return {"success": False, "error": "Gig not found"}

        if str(gig["freelancer_id"]) != str(user_id):
            return {"success": False, "error": "You can only update your own gigs"}

        # Validate update data
        validation_result = validate_gig_data(update_data, partial=True)
        if not validation_result["valid"]:
            return {"success": False, "error": validation_result["error"]}

        # Update gig
        success = GigModel.update_gig(gig_id, update_data)

        if success:
            updated_gig = GigModel.find_by_id(gig_id)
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
        gig = GigModel.find_by_id(gig_id)
        if not gig:
            return {"success": False, "error": "Gig not found"}

        if str(gig["freelancer_id"]) != str(user_id):
            return {"success": False, "error": "You can only delete your own gigs"}

        success = GigModel.delete_gig(gig_id)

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
        gigs = GigModel.find_by_freelancer(user_id, limit=per_page)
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
        return GigModel.get_categories()