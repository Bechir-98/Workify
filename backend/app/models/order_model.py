from datetime import datetime

from bson import ObjectId

from app.extensions import mongo


class OrderModel:
    @staticmethod
    def _collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.orders

    @staticmethod
    def create_order(order_data):
        order = {
            "_id": ObjectId(),
            "product_id": ObjectId(order_data["product_id"]),
            "buyer_id": ObjectId(order_data["buyer_id"]),
            "seller_id": ObjectId(order_data["seller_id"]),
            "amount": float(order_data.get("amount", 0)),
            "status": order_data.get("status", "completed"),
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "license_key": order_data.get("license_key"),
        }
        OrderModel._collection().insert_one(order)
        return order

    @staticmethod
    def list_for_buyer(buyer_id, limit=50):
        return list(
            OrderModel._collection()
            .find({"buyer_id": ObjectId(buyer_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def list_for_seller(seller_id, limit=50):
        return list(
            OrderModel._collection()
            .find({"seller_id": ObjectId(seller_id)})
            .sort("created_at", -1)
            .limit(limit)
        )

    @staticmethod
    def find_by_id(order_id):
        try:
            return OrderModel._collection().find_one({"_id": ObjectId(order_id)})
        except Exception:
            return None

