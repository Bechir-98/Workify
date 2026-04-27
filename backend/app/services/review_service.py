from bson import ObjectId

from app.models.review_model import ReviewModel
from app.models.user_model import UserModel


def _serialize_review(review):
    reviewer = UserModel.find_by_id(str(review["reviewer_id"]))
    reviewee = UserModel.find_by_id(str(review["reviewee_id"]))

    return {
        "id": str(review["_id"]),
        "reviewer_id": str(review["reviewer_id"]),
        "reviewee_id": str(review["reviewee_id"]),
        "rating": review.get("rating", 0),
        "title": review.get("title", ""),
        "comment": review.get("comment", ""),
        "is_public": review.get("is_public", True),
        "created_at": review["created_at"].isoformat() if review.get("created_at") else None,
        "updated_at": review["updated_at"].isoformat() if review.get("updated_at") else None,
        "reviewer": {
            "id": str(reviewer["_id"]),
            "email": reviewer.get("email"),
            "first_name": reviewer.get("first_name"),
            "last_name": reviewer.get("last_name"),
        } if reviewer else None,
        "reviewee": {
            "id": str(reviewee["_id"]),
            "email": reviewee.get("email"),
            "first_name": reviewee.get("first_name"),
            "last_name": reviewee.get("last_name"),
            "role": reviewee.get("role"),
            "status": reviewee.get("status"),
        } if reviewee else None,
    }


class ReviewService:
    @staticmethod
    def create_review(user_id, data):
        reviewee_id = data.get("reviewee_id")
        rating = data.get("rating")
        if not reviewee_id or rating is None:
            return {"error": "reviewee_id and rating are required"}, 400

        if not ObjectId.is_valid(str(reviewee_id)):
            return {"error": "Invalid reviewee_id"}, 400

        if int(rating) < 1 or int(rating) > 5:
            return {"error": "rating must be between 1 and 5"}, 400

        reviewee = UserModel.find_by_id(str(reviewee_id))
        if not reviewee:
            return {"error": "Review target not found"}, 404

        if ReviewModel.has_user_reviewed(user_id, reviewee_id, data.get("gig_id"), data.get("proposal_id")):
            return {"error": "You have already reviewed this item"}, 409

        review = ReviewModel.create_review({
            "reviewer_id": str(user_id),
            "reviewee_id": str(reviewee_id),
            "gig_id": data.get("gig_id"),
            "proposal_id": data.get("proposal_id"),
            "rating": rating,
            "title": data.get("title", ""),
            "comment": data.get("comment", ""),
            "is_public": data.get("is_public", True),
        })
        return {"message": "Review submitted", "review": _serialize_review(review)}, 201

    @staticmethod
    def get_reviews_for_user(user_id):
        reviews = ReviewModel.list_for_user(user_id)
        summary = ReviewModel.summary_for_user(user_id) or {}
        average = summary.get("average_rating") or 0
        return {
            "reviews": [_serialize_review(review) for review in reviews],
            "summary": {
                "count": summary.get("count", 0),
                "average_rating": round(float(average), 1) if average else 0,
                "five_star": summary.get("five_star", 0),
                "four_star": summary.get("four_star", 0),
                "three_star": summary.get("three_star", 0),
                "two_star": summary.get("two_star", 0),
                "one_star": summary.get("one_star", 0),
            },
        }, 200

    @staticmethod
    def get_recent_reviews(limit=20):
        reviews = ReviewModel.list_recent(limit=limit)
        return {"reviews": [_serialize_review(review) for review in reviews]}, 200

