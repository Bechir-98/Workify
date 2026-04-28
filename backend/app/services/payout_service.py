from bson import ObjectId

from app.models.ledger_model import LedgerModel
from app.models.milestone_model import MilestoneModel
from app.models.withdrawal_model import WithdrawalModel
from app.models.user_model import UserModel


def _serialize_withdrawal(w):
    return {
        "id": str(w["_id"]),
        "amount": w.get("amount", 0),
        "status": w.get("status", "requested"),
        "notes": w.get("notes"),
        "created_at": w.get("created_at").isoformat() if w.get("created_at") else None,
        "updated_at": w.get("updated_at").isoformat() if w.get("updated_at") else None,
        "reviewed_at": w.get("reviewed_at").isoformat() if w.get("reviewed_at") else None,
    }


class PayoutService:
    @staticmethod
    def get_balance(user_id: str):
        balance = LedgerModel.sum_balance(user_id)
        return {"balance": float(balance)}, 200

    @staticmethod
    def list_my_withdrawals(user_id: str, limit: int = 50):
        withdrawals = WithdrawalModel.list_for_user(user_id, limit=limit)
        return {"withdrawals": [_serialize_withdrawal(w) for w in withdrawals]}, 200

    @staticmethod
    def request_withdrawal(user_id: str, data: dict):
        user = UserModel.find_by_id(str(user_id))
        if not user:
            return {"error": "User not found"}, 404

        if user.get("role") != "freelancer":
            return {"error": "Only freelancers can request withdrawals"}, 403

        amount = data.get("amount")
        if amount is None:
            return {"error": "amount is required"}, 400

        try:
            amount_value = float(amount)
        except Exception:
            return {"error": "Invalid amount"}, 400

        if amount_value <= 0:
            return {"error": "amount must be greater than 0"}, 400

        balance = LedgerModel.sum_balance(user_id)
        if amount_value > balance:
            return {"error": "Insufficient balance"}, 400

        withdrawal = WithdrawalModel.create_request({
            "user_id": str(user_id),
            "amount": amount_value,
        })

        return {"message": "Withdrawal requested", "withdrawal": _serialize_withdrawal(withdrawal)}, 201

    @staticmethod
    def credit_freelancer_for_paid_milestone(freelancer_id: str, milestone_id: str, amount: float):
        # idempotency: don't double-credit the same milestone
        if LedgerModel.exists_for_source(freelancer_id, "milestone_paid", milestone_id):
            return
        LedgerModel.create_entry({
            "user_id": freelancer_id,
            "direction": "credit",
            "amount": float(amount),
            "source_type": "milestone_paid",
            "source_id": milestone_id,
        })

    @staticmethod
    def admin_list_withdrawals(status: str = "requested", limit: int = 50):
        withdrawals = WithdrawalModel.list_by_status(status=status, limit=limit)
        payload = []
        for w in withdrawals:
            user = UserModel.find_by_id(str(w["user_id"]))
            payload.append({
                **_serialize_withdrawal(w),
                "user": {
                    "id": str(user["_id"]),
                    "email": user.get("email"),
                    "first_name": user.get("first_name"),
                    "last_name": user.get("last_name"),
                } if user else None,
            })
        return {"withdrawals": payload}, 200

    @staticmethod
    def admin_review_withdrawal(admin_id: str, withdrawal_id: str, status: str, notes: str | None = None):
        if status not in {"approved", "rejected"}:
            return {"error": "Invalid status"}, 400

        withdrawal = WithdrawalModel.find_by_id(withdrawal_id)
        if not withdrawal:
            return {"error": "Withdrawal not found"}, 404

        if withdrawal.get("status") != "requested":
            return {"error": "Withdrawal already reviewed"}, 400

        if status == "approved":
            # create a debit ledger entry (reserved/paid out)
            LedgerModel.create_entry({
                "user_id": str(withdrawal["user_id"]),
                "direction": "debit",
                "amount": float(withdrawal.get("amount", 0)),
                "source_type": "withdrawal",
                "source_id": str(withdrawal["_id"]),
                "meta": {"notes": notes or ""},
            })

        WithdrawalModel.update_status(withdrawal_id, status, admin_id=admin_id, notes=notes)
        updated = WithdrawalModel.find_by_id(withdrawal_id)
        return {"message": "Withdrawal updated", "withdrawal": _serialize_withdrawal(updated) if updated else None}, 200

