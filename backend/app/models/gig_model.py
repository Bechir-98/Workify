from datetime import datetime
from bson import ObjectId
from app.extensions import mongo

class GigModel:
    """Model for handling gig-related database operations."""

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
            "detailed_description": gig_data.get("detailed_description", ""),
            "requirements": gig_data.get("requirements", []),
            "gallery": gig_data.get("gallery", []),
            "faq": gig_data.get("faq", []),
            "freelancer_id": gig_data["freelancer_id"],
            "freelancer_name": gig_data["freelancer_name"],
            "freelancer_avatar": gig_data.get("freelancer_avatar"),
            "tags": gig_data.get("tags", []),
            # New gigs must be reviewed by an admin before showing up publicly.
            # Lifecycle: pending -> active | deleted
            "status": "pending",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "views": 0,
            "orders": 0
        }

        GigModel._collection().insert_one(gig)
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
        query = GigModel._build_query(filters)

        gigs = list(GigModel._collection()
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
            return GigModel._collection().find_one({"_id": ObjectId(gig_id)})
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
        return list(GigModel._collection()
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
            result = GigModel._collection().update_one(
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
            result = GigModel._collection().update_one(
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
            GigModel._collection().update_one(
                {"_id": ObjectId(gig_id)},
                {"$inc": {"views": 1}}
            )
        except:
            pass

    @staticmethod
    def get_categories():
        """Get all unique categories."""
        return GigModel._collection().distinct("category", {"status": "active"})

    @staticmethod
    def count_all():
        return GigModel._collection().count_documents({})

    @staticmethod
    def count_by_status(status):
        return GigModel._collection().count_documents({"status": status})

    @staticmethod
    def list_for_admin(limit=50, status=None):
        query = {}
        if status:
            query["status"] = status

        return list(
            GigModel._collection()
            .find(query)
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def update_status(gig_id, status):
        result = GigModel._collection().update_one(
            {"_id": ObjectId(gig_id)},
            {"$set": {"status": status, "updated_at": datetime.utcnow()}}
        )
        return result.modified_count > 0
