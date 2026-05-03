import unittest
from unittest.mock import patch

from app import create_app


class ApiE2ETest(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config["TESTING"] = True
        self.app.config["ADMIN_REGISTRATION_CODE"] = "invite-123"
        self.client = self.app.test_client()

    def test_admin_registration_requires_invite_code_through_api(self):
        response = self.client.post(
            "/api/auth/register",
            json={
                "email": "admin@example.com",
                "password": "Password123!",
                "role": "admin",
                "admin_code": "wrong",
            },
        )

        self.assertEqual(response.status_code, 403)
        self.assertIn("Admin registration", response.get_json()["error"])

    @patch("app.routes.offers_routes.OfferService.list_offers")
    def test_public_offers_endpoint_returns_open_offers(self, list_offers):
        list_offers.return_value = (
            {
                "offers": [
                    {
                        "id": "offer-1",
                        "title": "Build Ionic screen",
                        "budget": 250,
                        "deadline": "2026-06-01",
                        "status": "open",
                    }
                ]
            },
            200,
        )

        response = self.client.get("/api/offers?status=open&limit=10")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["offers"][0]["title"], "Build Ionic screen")
        list_offers.assert_called_once_with(limit=10, status="open")

    @patch("app.routes.store_routes.ProductModel.list_public")
    def test_store_products_endpoint_exposes_digital_product_metadata(self, list_public):
        list_public.return_value = [
            {
                "_id": "product-1",
                "title": "AI Starter Kit",
                "description": "Template package",
                "price": 49,
                "category": "AI Models",
                "version": "2.1.0",
                "license": "Commercial",
                "status": "active",
                "downloads": 7,
                "rating": 4.8,
                "review_count": 3,
                "preview_url": "/uploads/preview.png",
                "file_url": "/uploads/product.zip",
            }
        ]

        response = self.client.get("/api/home/products")

        self.assertEqual(response.status_code, 200)
        product = response.get_json()["products"][0]
        self.assertEqual(product["version"], "2.1.0")
        self.assertEqual(product["license"], "Commercial")
        self.assertEqual(product["file_url"], "/uploads/product.zip")


if __name__ == "__main__":
    unittest.main()
