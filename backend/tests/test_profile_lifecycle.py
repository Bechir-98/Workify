import unittest
from unittest.mock import patch

from bson import ObjectId

from app.services.verification_service import VerificationService


class ProfileLifecycleTest(unittest.TestCase):
    def test_draft_profile_does_not_create_verification_request(self):
        result = VerificationService.create_request_for_user({
            "_id": ObjectId(),
            "role": "freelancer",
            "profile_status": "draft",
        })

        self.assertIsNone(result)

    @patch("app.services.verification_service.VerificationRequestModel")
    def test_pending_profile_creates_verification_request(self, request_model):
        user_id = ObjectId()
        request_model.find_pending_by_freelancer_id.return_value = None
        request_model.create_request.return_value = {"status": "pending"}

        result = VerificationService.create_request_for_user({
            "_id": user_id,
            "role": "freelancer",
            "profile_status": "pending",
        })

        self.assertEqual(result["status"], "pending")
        request_model.create_request.assert_called_once_with(str(user_id))


if __name__ == "__main__":
    unittest.main()

