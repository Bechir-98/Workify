from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class VerificationRequestModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.verification_requests

    @staticmethod
    def create_request(freelancer_id):
        request_doc = {
            "_id": ObjectId(),
            "freelancer_id": ObjectId(freelancer_id),
            "status": "pending",
            "notes": None,
            "reviewed_by": None,
            "requested_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        VerificationRequestModel._collection().insert_one(request_doc)
        return request_doc

    @staticmethod
    def find_pending_by_freelancer_id(freelancer_id):
        return VerificationRequestModel._collection().find_one({
            "freelancer_id": ObjectId(freelancer_id),
            "status": "pending",
        })

    @staticmethod
    def find_by_id(request_id):
        return VerificationRequestModel._collection().find_one({
            "_id": ObjectId(request_id),
        })

    @staticmethod
    def list_requests(status=None):
        filters = {}
        if status:
            filters["status"] = status

        return list(
            VerificationRequestModel._collection()
            .find(filters)
            .sort("requested_at", -1)
        )

    @staticmethod
    def count_requests(status=None):
        filters = {}
        if status:
            filters["status"] = status
        return VerificationRequestModel._collection().count_documents(filters)

    @staticmethod
    def update_request(request_id, data):
        VerificationRequestModel._collection().update_one(
            {"_id": ObjectId(request_id)},
            {"$set": {**data, "updated_at": datetime.utcnow()}},
        )
