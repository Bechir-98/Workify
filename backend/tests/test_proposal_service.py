import unittest
from datetime import UTC, datetime
from unittest.mock import patch

from bson import ObjectId

from app.services.proposal_service import ProposalService


class ProposalServiceTest(unittest.TestCase):
    def test_freelancer_proposal_can_target_offer(self):
        freelancer_id = str(ObjectId())
        client_id = str(ObjectId())
        offer_id = str(ObjectId())
        proposal_id = ObjectId()

        freelancer = {"_id": ObjectId(freelancer_id), "role": "freelancer", "email": "free@test.com"}
        client = {"_id": ObjectId(client_id), "role": "client", "email": "client@test.com"}
        offer = {"_id": ObjectId(offer_id), "client_id": ObjectId(client_id), "title": "Build API", "budget": 500}

        with patch("app.services.proposal_service.UserModel.find_by_id") as find_user, \
             patch("app.services.proposal_service.OfferModel.find_by_id") as find_offer, \
             patch("app.services.proposal_service.GigModel.find_by_id", return_value=None), \
             patch("app.services.proposal_service.ProposalModel.create_proposal") as create_proposal:
            find_user.side_effect = [freelancer, client, client, freelancer]
            find_offer.side_effect = [offer, offer]
            create_proposal.return_value = {
                "_id": proposal_id,
                "freelancer_id": ObjectId(freelancer_id),
                "client_id": ObjectId(client_id),
                "offer_id": ObjectId(offer_id),
                "gig_id": None,
                "title": "I can build it",
                "description": "Experienced with Flask APIs",
                "budget": 450,
                "status": "pending",
                "created_at": datetime.now(UTC),
                "updated_at": datetime.now(UTC),
            }

            result, status = ProposalService.create_proposal(freelancer_id, {
                "offer_id": offer_id,
                "title": "I can build it",
                "description": "Experienced with Flask APIs",
                "budget": 450,
            })

        self.assertEqual(status, 201)
        self.assertEqual(result["proposal"]["offer_id"], offer_id)
        self.assertEqual(result["proposal"]["client"]["id"], client_id)


if __name__ == "__main__":
    unittest.main()
