import unittest
from datetime import UTC, datetime
from unittest.mock import patch

from bson import ObjectId

from app.services.offer_service import OfferService
from app.services.product_service import ProductService


class StoreAndOffersTest(unittest.TestCase):
    def test_product_create_preserves_version_and_license(self):
        seller_id = str(ObjectId())
        product_id = ObjectId()

        with patch("app.services.product_service.UserModel.find_by_id") as find_user, \
             patch("app.services.product_service.ProductModel.create_product") as create_product:
            find_user.side_effect = [
                {"_id": ObjectId(seller_id), "role": "freelancer", "email": "seller@test.com"},
                {"_id": ObjectId(seller_id), "email": "seller@test.com"},
            ]
            create_product.return_value = {
                "_id": product_id,
                "seller_id": ObjectId(seller_id),
                "title": "AI Starter Kit",
                "description": "Prompt templates and source files",
                "price": 49,
                "category": "AI",
                "version": "2.1.0",
                "license": "Commercial",
                "status": "pending",
                "created_at": datetime.now(UTC),
                "updated_at": datetime.now(UTC),
            }

            result, status = ProductService.create_product(seller_id, {
                "title": "AI Starter Kit",
                "description": "Prompt templates and source files",
                "price": 49,
                "category": "AI",
                "version": "2.1.0",
                "license": "Commercial",
            })

        self.assertEqual(status, 201)
        self.assertEqual(result["product"]["version"], "2.1.0")
        self.assertEqual(result["product"]["license"], "Commercial")

    def test_client_can_create_offer_with_deadline_and_tags(self):
        client_id = str(ObjectId())
        offer_id = ObjectId()

        with patch("app.services.offer_service.UserModel.find_by_id") as find_user, \
             patch("app.services.offer_service.OfferModel.create_offer") as create_offer, \
             patch("app.services.offer_service.ProposalModel.count_for_offer", return_value=0):
            find_user.side_effect = [
                {"_id": ObjectId(client_id), "role": "client", "email": "client@test.com"},
                {"_id": ObjectId(client_id), "role": "client", "email": "client@test.com"},
            ]
            create_offer.return_value = {
                "_id": offer_id,
                "client_id": ObjectId(client_id),
                "title": "Build Ionic MVP",
                "description": "Need Ionic, Flask and MongoDB implementation",
                "budget": 1200,
                "deadline": "2026-06-01",
                "delivery_days": 21,
                "category": "Mobile",
                "tags": ["Ionic", "Flask"],
                "status": "open",
                "created_at": datetime.now(UTC),
                "updated_at": datetime.now(UTC),
            }

            result, status = OfferService.create_offer(client_id, {
                "title": "Build Ionic MVP",
                "description": "Need Ionic, Flask and MongoDB implementation",
                "budget": 1200,
                "deadline": "2026-06-01",
                "delivery_days": 21,
                "category": "Mobile",
                "tags": "Ionic, Flask",
            })

        self.assertEqual(status, 201)
        self.assertEqual(result["offer"]["deadline"], "2026-06-01")
        self.assertEqual(result["offer"]["tags"], ["Ionic", "Flask"])

    def test_freelancer_cannot_publish_offer(self):
        user_id = str(ObjectId())

        with patch("app.services.offer_service.UserModel.find_by_id") as find_user:
            find_user.return_value = {"_id": ObjectId(user_id), "role": "freelancer"}

            result, status = OfferService.create_offer(user_id, {
                "title": "Invalid",
                "description": "Invalid",
                "budget": 10,
            })

        self.assertEqual(status, 403)
        self.assertIn("Only clients", result["error"])


if __name__ == "__main__":
    unittest.main()
