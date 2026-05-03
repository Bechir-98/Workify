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
            "status": "pending" if role == 'freelancer' else "active",  # pending | active | blocked
            "profile_status": "draft" if role == 'freelancer' else None,  # draft | pending | approved | rejected
            "profile_review_notes": None,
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
    def find_all():
        """Return all active users sorted by most recently updated."""
        return list(
            UserModel._collection().find(
                {"is_active": True, "status": "active"},
                {"password": 0}
            ).sort("updated_at", -1)
        )

    @staticmethod
    def find_pending_freelancers():
        """Return pending freelancer accounts that should appear in admin verification."""
        return list(
            UserModel._collection().find(
                {
                    "is_active": True,
                    "role": "freelancer",
                    "status": "pending",
                    "profile_status": "pending",
                },
                {"password": 0}
            ).sort("created_at", -1)
        )

    @staticmethod
    def update_user(user_id, data):
        """Update user fields."""
        UserModel._collection().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {**data, "updated_at": datetime.utcnow()}}
        )

    @staticmethod
    def set_password(user_id, password_hash: str):
        UserModel._collection().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"password": password_hash, "updated_at": datetime.utcnow()}},
        )

    @staticmethod
    def update_profile(user_id, profile_data):
        """Update nested profile data and top-level fields."""
        update_fields = {}
        if profile_data.get('first_name') is not None:
            update_fields['first_name'] = profile_data['first_name']
        if profile_data.get('last_name') is not None:
            update_fields['last_name'] = profile_data['last_name']
        if profile_data.get('bio') is not None:
            update_fields['profile.bio'] = profile_data['bio']
        if profile_data.get('skills') is not None:
            update_fields['profile.skills'] = profile_data['skills']
        if profile_data.get('cv_url') is not None:
            update_fields['profile.cv_url'] = profile_data['cv_url']
        if profile_data.get('portfolio') is not None:
            update_fields['profile.portfolio'] = profile_data['portfolio']
        if profile_data.get('hourly_rate') is not None:
            update_fields['profile.hourly_rate'] = profile_data['hourly_rate']
        if profile_data.get('availability') is not None:
            update_fields['profile.availability'] = profile_data['availability']
        if profile_data.get('title') is not None:
            update_fields['profile.title'] = profile_data['title']
        if profile_data.get('location') is not None:
            update_fields['profile.location'] = profile_data['location']
        if profile_data.get('category') is not None:
            update_fields['profile.category'] = profile_data['category']
        if profile_data.get('education') is not None:
            update_fields['profile.education'] = profile_data['education']
        if profile_data.get('avatar') is not None:
            update_fields['profile.avatar'] = profile_data['avatar']
        if profile_data.get('currency') is not None:
            update_fields['profile.currency'] = profile_data['currency']
        if profile_data.get('min_budget') is not None:
            update_fields['profile.min_budget'] = profile_data['min_budget']
        if profile_data.get('company_name') is not None:
            update_fields['profile.company_name'] = profile_data['company_name']
        if profile_data.get('industry') is not None:
            update_fields['profile.industry'] = profile_data['industry']
        if profile_data.get('company_size') is not None:
            update_fields['profile.company_size'] = profile_data['company_size']
        if profile_data.get('website_url') is not None:
            update_fields['profile.website_url'] = profile_data['website_url']
        if profile_data.get('public_email') is not None:
            update_fields['profile.public_email'] = profile_data['public_email']
        if profile_data.get('phone') is not None:
            update_fields['profile.phone'] = profile_data['phone']

        user = UserModel.find_by_id(user_id)
        if user and user.get("role") == "freelancer":
            update_fields["profile_status"] = "pending"
            update_fields["profile_review_notes"] = None

        if update_fields:
            update_fields['updated_at'] = datetime.utcnow()
            UserModel._collection().update_one(
                {"_id": ObjectId(user_id)},
                {"$set": update_fields}
            )

    @staticmethod
    def delete_user(user_id):
        """Delete user from MongoDB."""
        UserModel._collection().delete_one({"_id": ObjectId(user_id)})
