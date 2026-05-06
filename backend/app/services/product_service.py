from bson import ObjectId

from app.models.product_model import ProductModel
from app.models.user_model import UserModel


def _serialize_product(product):
    seller = UserModel.find_by_id(str(product["seller_id"]))
    return {
        "id": str(product["_id"]),
        "seller_id": str(product["seller_id"]),
        "title": product.get("title"),
        "description": product.get("description", ""),
        "price": product.get("price", 0),
        "category": product.get("category", "General"),
        "version": product.get("version", "1.0.0"),
        "license": product.get("license", "Standard"),
        "file_url": product.get("file_url"),
        "preview_url": product.get("preview_url"),
        "thumbnail_url": product.get("thumbnail_url"),
        "status": product.get("status", "pending"),
        "downloads": product.get("downloads", 0),
        "rating": product.get("rating", 0),
        "review_count": product.get("review_count", 0),
        "review_notes": product.get("review_notes"),
        "created_at": product["created_at"].isoformat() if product.get("created_at") else None,
        "updated_at": product["updated_at"].isoformat() if product.get("updated_at") else None,
        "seller": {
            "id": str(seller["_id"]),
            "email": seller.get("email"),
            "first_name": seller.get("first_name"),
            "last_name": seller.get("last_name"),
        } if seller else None,
    }


class ProductService:
    @staticmethod
    def create_product(user_id, data):
        title = (data.get("title") or "").strip()
        if not title or not data.get("price"):
            return {"error": "title and price are required"}, 400

        seller = UserModel.find_by_id(str(user_id))
        if not seller:
            return {"error": "Seller not found"}, 404

        if seller.get("role") not in {"freelancer", "client", "admin"}:
            return {"error": "Unauthorized"}, 403

        product = ProductModel.create_product({
            "seller_id": str(user_id),
            "title": title,
            "description": data.get("description", ""),
            "price": data.get("price"),
            "category": data.get("category", "General"),
            "version": data.get("version", "1.0.0"),
            "license": data.get("license", "Standard"),
            "file_url": data.get("file_url"),
            "preview_url": data.get("preview_url"),
            "thumbnail_url": data.get("thumbnail_url"),
            "status": data.get("status", "pending"),
        })
        return {"message": "Product created", "product": _serialize_product(product)}, 201

    @staticmethod
    def get_public_products(limit=50):
        products = ProductModel.list_public(limit=limit)
        return {"products": [_serialize_product(product) for product in products]}, 200

    @staticmethod
    def get_pending_products(limit=50):
        products = ProductModel.list_pending(limit=limit)
        return {"products": [_serialize_product(product) for product in products]}, 200

    @staticmethod
    def get_seller_products(user_id, limit=50):
        products = ProductModel.list_for_seller(user_id, limit=limit)
        return {"products": [_serialize_product(product) for product in products]}, 200

    @staticmethod
    def update_product_for_seller(user_id, product_id, data):
        if not ObjectId.is_valid(str(product_id)):
            return {"error": "Invalid product id"}, 400

        product = ProductModel.find_by_id(product_id)
        if not product:
            return {"error": "Product not found"}, 404

        if str(product.get("seller_id")) != str(user_id):
            return {"error": "Unauthorized"}, 403

        if product.get("status") not in {"pending", "rejected"}:
            return {"error": "Only pending/rejected products can be updated"}, 400

        title = (data.get("title") or "").strip()
        if not title or not data.get("price"):
            return {"error": "title and price are required"}, 400

        updates = {
            "title": title,
            "description": data.get("description", ""),
            "price": data.get("price"),
            "category": data.get("category", "General"),
            "version": data.get("version", "1.0.0"),
            "license": data.get("license", "Standard"),
            "file_url": data.get("file_url"),
            "preview_url": data.get("preview_url"),
            "thumbnail_url": data.get("thumbnail_url"),
            # resubmission always goes back into moderation
            "status": "pending",
            "review_notes": None,
        }
        ProductModel.update_product(product_id, updates)
        updated = ProductModel.find_by_id(product_id)
        return {"message": "Product updated", "product": _serialize_product(updated)}, 200

    @staticmethod
    def review_product(product_id, status, notes=None):
        if status not in {"approved", "rejected"}:
            return {"error": "Invalid status"}, 400

        if not ObjectId.is_valid(str(product_id)):
            return {"error": "Invalid product id"}, 400

        product = ProductModel.find_by_id(product_id)
        if not product:
            return {"error": "Product not found"}, 404

        ProductModel.update_status(product_id, status, notes)
        updated = ProductModel.find_by_id(product_id)
        return {"message": "Product reviewed", "product": _serialize_product(updated)}, 200
