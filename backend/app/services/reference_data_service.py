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
        return list(ReferenceDataService._collection("profile_categories").find({}, {"_id": 0}))

    @staticmethod
    def get_degrees():
        return list(ReferenceDataService._collection("education_degrees").find({}, {"_id": 0}))

    @staticmethod
    def get_currencies():
        return list(ReferenceDataService._collection("currencies").find({}, {"_id": 0}))

    @staticmethod
    def get_skills(limit=5000):
        docs = list(ReferenceDataService._collection("profile_skills").find({}, {"_id": 0}).limit(limit))
        return [doc.get("name") for doc in docs if doc.get("name")]

    @staticmethod
    def search_skills(query: str = "", category: str = "", limit: int = 50):
        q = (query or "").strip().lower()
        cat = (category or "").strip().lower()

        skills_col = ReferenceDataService._collection("profile_skills")

        mongo_query = {}
        if cat:
            mongo_query["categories"] = cat

        docs = list(skills_col.find(mongo_query, {"_id": 0}).limit(2000))
        names = [doc.get("name", "") for doc in docs]

        if q:
            names = [name for name in names if q in name.lower()]

        # stable-ish sort for predictable UX
        names = sorted(set(names), key=lambda x: x.lower())
        return names[:limit]

