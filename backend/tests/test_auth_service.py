import unittest
from unittest.mock import patch

from app import create_app
from app.services.auth_service import AuthService


class AuthServiceTest(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config["ADMIN_REGISTRATION_CODE"] = "invite-123"
        self.ctx = self.app.app_context()
        self.ctx.push()

    def tearDown(self):
        self.ctx.pop()

    def test_rejects_admin_registration_without_valid_code(self):
        result, status = AuthService.register(
            "admin@example.com",
            "Password123!",
            role="admin",
            admin_code="wrong",
        )

        self.assertEqual(status, 403)
        self.assertIn("Admin registration", result["error"])

    @patch("app.services.auth_service.create_access_token", return_value="token")
    @patch("app.services.auth_service.UserModel")
    def test_allows_admin_registration_with_invite_code(self, user_model, _token):
        user_model.find_by_email.return_value = None
        user_model.create_user.return_value = {
            "_id": "507f1f77bcf86cd799439011",
            "email": "admin@example.com",
            "role": "admin",
            "status": "active",
            "first_name": "Admin",
            "last_name": "User",
        }

        result, status = AuthService.register(
            "admin@example.com",
            "Password123!",
            role="admin",
            first_name="Admin",
            last_name="User",
            admin_code="invite-123",
        )

        self.assertEqual(status, 201)
        self.assertEqual(result["user"]["role"], "admin")


if __name__ == "__main__":
    unittest.main()

