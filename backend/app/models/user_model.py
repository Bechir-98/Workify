from datetime import datetime
from bson import ObjectId
from app.extensions import mongo

class UserModel:
    """A single User model for MongoDB, supporting Freelancer and Client roles."""

    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.users

    @staticmethod
    def create_user(email, password_hash, role='client', first_name=None, last_name=None):
        """
        Insert a new user document into MongoDB.
        role: 'freelancer' or 'client'
        """
        user = {
            "_id": ObjectId(),
            "email": email.lower(),
            "password": password_hash,
            "role": role,
            "status": "pending",  # pending | active | blocked
            "first_name": first_name,
            "last_name": last_name,
            "profile": {
                "bio": None,
                "skills": [],
                "cv_url": None,
                "portfolio": []
            } if role == 'freelancer' else {},
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "is_active": True
        }
        UserModel._collection().insert_one(user)
        return user

    @staticmethod
    def find_by_email(email):
        """Find a user document by email."""
        return UserModel._collection().find_one({"email": email.lower()})

    @staticmethod
    def find_by_id(user_id):
        """Find a user by MongoDB ObjectId."""
        return UserModel._collection().find_one({"_id": ObjectId(user_id)})

    @staticmethod
    def update_user(user_id, data):
        """Update user fields."""
        UserModel._collection().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {**data, "updated_at": datetime.utcnow()}}
        )

    @staticmethod
    def delete_user(user_id):
        """Delete user from MongoDB."""
        UserModel._collection().delete_one({"_id": ObjectId(user_id)})