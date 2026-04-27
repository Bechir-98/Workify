from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class ReviewModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.reviews

    @staticmethod
    def create_review(review_data):
        review = {
            "_id": ObjectId(),
            "reviewer_id": ObjectId(review_data["reviewer_id"]),
            "reviewee_id": ObjectId(review_data["reviewee_id"]),
            "gig_id": ObjectId(review_data["gig_id"]) if review_data.get("gig_id") else None,
            "proposal_id": ObjectId(review_data["proposal_id"]) if review_data.get("proposal_id") else None,
            "rating": int(review_data["rating"]),
            "title": review_data.get("title", "").strip(),
            "comment": review_data.get("comment", "").strip(),
            "is_public": bool(review_data.get("is_public", True)),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        ReviewModel._collection().insert_one(review)
        return review

    @staticmethod
    def find_by_id(review_id):
        try:
            return ReviewModel._collection().find_one({"_id": ObjectId(review_id)})
        except Exception:
            return None

    @staticmethod
    def list_for_user(user_id, limit=50):
        return list(
            ReviewModel._collection()
            .find({"reviewee_id": ObjectId(user_id), "is_public": True})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_recent(limit=20):
        return list(
            ReviewModel._collection()
            .find({"is_public": True})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def summary_for_user(user_id):
        pipeline = [
            {"$match": {"reviewee_id": ObjectId(user_id), "is_public": True}},
            {
                "$group": {
                    "_id": "$reviewee_id",
                    "count": {"$sum": 1},
                    "average_rating": {"$avg": "$rating"},
                    "five_star": {"$sum": {"$cond": [{"$eq": ["$rating", 5]}, 1, 0]}},
                    "four_star": {"$sum": {"$cond": [{"$eq": ["$rating", 4]}, 1, 0]}},
                    "three_star": {"$sum": {"$cond": [{"$eq": ["$rating", 3]}, 1, 0]}},
                    "two_star": {"$sum": {"$cond": [{"$eq": ["$rating", 2]}, 1, 0]}},
                    "one_star": {"$sum": {"$cond": [{"$eq": ["$rating", 1]}, 1, 0]}},
                }
            },
        ]
        result = list(ReviewModel._collection().aggregate(pipeline))
        return result[0] if result else None

    @staticmethod
    def has_user_reviewed(reviewer_id, reviewee_id, gig_id=None, proposal_id=None):
        query = {
            "reviewer_id": ObjectId(reviewer_id),
            "reviewee_id": ObjectId(reviewee_id),
        }
        if gig_id:
            query["gig_id"] = ObjectId(gig_id)
        if proposal_id:
            query["proposal_id"] = ObjectId(proposal_id)
        return ReviewModel._collection().find_one(query)

