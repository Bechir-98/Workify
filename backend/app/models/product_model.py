from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class ProductModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.products

    @staticmethod
    def create_product(product_data):
        product = {
            "_id": ObjectId(),
            "seller_id": ObjectId(product_data["seller_id"]),
            "title": product_data["title"],
            "description": product_data.get("description", ""),
            "price": float(product_data.get("price", 0)),
            "category": product_data.get("category", "General"),
            "version": product_data.get("version", "1.0.0"),
            "license": product_data.get("license", "Standard"),
            "file_url": product_data.get("file_url"),
            "preview_url": product_data.get("preview_url"),
            "thumbnail_url": product_data.get("thumbnail_url"),
            "status": product_data.get("status", "pending"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "downloads": 0,
            "rating": 0,
            "review_count": 0,
            "review_notes": None,
        }
        ProductModel._collection().insert_one(product)
        return product

    @staticmethod
    def find_by_id(product_id):
        try:
            return ProductModel._collection().find_one({"_id": ObjectId(product_id)})
        except Exception:
            return None

    @staticmethod
    def list_public(status="approved", limit=50):
        return list(
            ProductModel._collection()
            .find({"status": status})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_pending(limit=50):
        return list(
            ProductModel._collection()
            .find({"status": "pending"})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def count_by_status(status):
        return ProductModel._collection().count_documents({"status": status})

    @staticmethod
    def list_for_seller(seller_id, limit=50):
        return list(
            ProductModel._collection()
            .find({"seller_id": ObjectId(seller_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def update_status(product_id, status, notes=None):
        ProductModel._collection().update_one(
            {"_id": ObjectId(product_id)},
            {
                "$set": {
                    "status": status,
                    "review_notes": notes,
                    "updated_at": datetime.utcnow(),
                }
            },
        )

    @staticmethod
    def update_product(product_id, updates: dict):
        updates = dict(updates or {})
        updates["updated_at"] = datetime.utcnow()
        ProductModel._collection().update_one(
            {"_id": ObjectId(product_id)},
            {"$set": updates},
        )
