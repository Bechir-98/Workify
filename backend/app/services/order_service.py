import secrets

from bson import ObjectId

from app.models.order_model import OrderModel
from app.models.product_model import ProductModel
from app.models.user_model import UserModel


def _serialize_order(order):
    product = ProductModel.find_by_id(str(order["product_id"]))
    buyer = UserModel.find_by_id(str(order["buyer_id"]))
    seller = UserModel.find_by_id(str(order["seller_id"]))

    return {
        "id": str(order["_id"]),
        "product_id": str(order["product_id"]),
        "buyer_id": str(order["buyer_id"]),
        "seller_id": str(order["seller_id"]),
        "amount": order.get("amount", 0),
        "status": order.get("status", "completed"),
        "license_key": order.get("license_key"),
        "created_at": order["created_at"].isoformat() if order.get("created_at") else None,
        "updated_at": order["updated_at"].isoformat() if order.get("updated_at") else None,
        "product": {
            "id": str(product["_id"]),
            "title": product.get("title"),
            "version": product.get("version", "1.0.0"),
            "license": product.get("license", "Standard"),
            "preview_url": product.get("preview_url"),
            "file_url": product.get("file_url"),
        } if product else None,
        "buyer": {
            "id": str(buyer["_id"]),
            "email": buyer.get("email"),
            "first_name": buyer.get("first_name"),
            "last_name": buyer.get("last_name"),
        } if buyer else None,
        "seller": {
            "id": str(seller["_id"]),
            "email": seller.get("email"),
            "first_name": seller.get("first_name"),
            "last_name": seller.get("last_name"),
        } if seller else None,
    }


class OrderService:
    @staticmethod
    def purchase_product(user_id, product_id):
        if not ObjectId.is_valid(str(product_id)):
            return {"error": "Invalid product id"}, 400

        product = ProductModel.find_by_id(product_id)
        if not product:
            return {"error": "Product not found"}, 404

        if product.get("status") != "approved":
            return {"error": "Product is not available for purchase"}, 400

        if str(product.get("seller_id")) == str(user_id):
            return {"error": "You cannot buy your own product"}, 400

        buyer = UserModel.find_by_id(str(user_id))
        if not buyer:
            return {"error": "Buyer not found"}, 404

        license_key = secrets.token_urlsafe(12).upper()
        order = OrderModel.create_order({
            "product_id": product_id,
            "buyer_id": str(user_id),
            "seller_id": str(product["seller_id"]),
            "amount": product.get("price", 0),
            "license_key": license_key,
        })

        ProductModel._collection().update_one(
            {"_id": ObjectId(product_id)},
            {"$inc": {"downloads": 1}},
        )

        return {
            "message": "Purchase completed",
            "order": _serialize_order(order),
        }, 201

    @staticmethod
    def get_my_orders(user_id):
        orders = OrderModel.list_for_buyer(user_id)
        return {"orders": [_serialize_order(order) for order in orders]}, 200
