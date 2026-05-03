from datetime import datetime

from app.extensions import mongo
from app.services.reference_data_seed import (
    PROFILE_CATEGORIES,
    CATEGORY_SKILL_MAP,
    EDUCATION_DEGREES,
    CURRENCIES,
)


class ReferenceDataService:
    @staticmethod
    def _collection(name: str):
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db[name]

    @staticmethod
    def seed_if_needed():
        """Insert default reference data once, only if the collections are empty."""
        categories = ReferenceDataService._collection("profile_categories")
        skills = ReferenceDataService._collection("profile_skills")
        degrees = ReferenceDataService._collection("education_degrees")
        currencies = ReferenceDataService._collection("currencies")

        if categories.count_documents({}) == 0:
            categories.insert_many(PROFILE_CATEGORIES)

        if degrees.count_documents({}) == 0:
            degrees.insert_many(EDUCATION_DEGREES)

        if currencies.count_documents({}) == 0:
            currencies.insert_many(CURRENCIES)

        if skills.count_documents({}) == 0:
            docs = []
            seen = set()
            for category_id, skill_names in CATEGORY_SKILL_MAP.items():
                for name in skill_names:
                    key = name.strip().lower()
                    if not key or key in seen:
                        continue
                    seen.add(key)
                    docs.append({"name": name.strip(), "categories": [category_id]})
            skills.insert_many(docs)

    @staticmethod
    def get_categories():
        return list(ReferenceDataService._collection("profile_categories").find({"active": {"$ne": False}}, {"_id": 0}))

    @staticmethod
    def upsert_category(category_id: str, label: str):
        category_id = (category_id or "").strip().lower().replace(" ", "-")
        label = (label or "").strip()
        if not category_id or not label:
            return {"error": "id and label are required"}, 400

        doc = {
            "id": category_id,
            "label": label,
            "active": True,
            "updated_at": datetime.utcnow(),
        }
        ReferenceDataService._collection("profile_categories").update_one(
            {"id": category_id},
            {"$set": doc, "$setOnInsert": {"created_at": datetime.utcnow()}},
            upsert=True,
        )
        return {"message": "Category saved", "category": doc}, 200

    @staticmethod
    def disable_category(category_id: str):
        ReferenceDataService._collection("profile_categories").update_one(
            {"id": category_id},
            {"$set": {"active": False, "updated_at": datetime.utcnow()}},
        )
        return {"message": "Category disabled"}, 200

    @staticmethod
    def get_degrees():
        return list(ReferenceDataService._collection("education_degrees").find({}, {"_id": 0}))

    @staticmethod
    def get_currencies():
        return list(ReferenceDataService._collection("currencies").find({}, {"_id": 0}))

    @staticmethod
    def get_skills(limit=5000):
        docs = list(ReferenceDataService._collection("profile_skills").find({"active": {"$ne": False}}, {"_id": 0}).limit(limit))
        return [doc.get("name") for doc in docs if doc.get("name")]

    @staticmethod
    def get_skill_docs(limit=5000):
        return list(ReferenceDataService._collection("profile_skills").find({}, {"_id": 0}).limit(limit))

    @staticmethod
    def upsert_skill(name: str, categories=None):
        name = (name or "").strip()
        if not name:
            return {"error": "name is required"}, 400

        categories = categories or []
        if isinstance(categories, str):
            categories = [item.strip() for item in categories.split(",") if item.strip()]

        doc = {
            "name": name,
            "categories": categories,
            "active": True,
            "updated_at": datetime.utcnow(),
        }
        ReferenceDataService._collection("profile_skills").update_one(
            {"name": {"$regex": f"^{name}$", "$options": "i"}},
            {"$set": doc, "$setOnInsert": {"created_at": datetime.utcnow()}},
            upsert=True,
        )
        return {"message": "Tag saved", "tag": doc}, 200

    @staticmethod
    def disable_skill(name: str):
        ReferenceDataService._collection("profile_skills").update_one(
            {"name": {"$regex": f"^{name}$", "$options": "i"}},
            {"$set": {"active": False, "updated_at": datetime.utcnow()}},
        )
        return {"message": "Tag disabled"}, 200

    @staticmethod
    def search_skills(query: str = "", category: str = "", limit: int = 50):
        q = (query or "").strip().lower()
        cat = (category or "").strip().lower()

        skills_col = ReferenceDataService._collection("profile_skills")

        mongo_query = {}
        if cat:
            mongo_query["categories"] = cat

        mongo_query["active"] = {"$ne": False}
        docs = list(skills_col.find(mongo_query, {"_id": 0}).limit(2000))
        names = [doc.get("name", "") for doc in docs]

        if q:
            names = [name for name in names if q in name.lower()]

        # stable-ish sort for predictable UX
        names = sorted(set(names), key=lambda x: x.lower())
        return names[:limit]
