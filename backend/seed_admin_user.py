"""
Create or refresh a mock admin user for local testing.

Usage:
    python seed_admin_user.py
"""

from datetime import datetime

import bcrypt

from app import create_app
from app.models.user_model import UserModel


ADMIN_EMAIL = "admin@workify.test"
ADMIN_PASSWORD = "Admin123!"
ADMIN_FIRST_NAME = "Workify"
ADMIN_LAST_NAME = "Admin"


def seed_admin_user() -> None:
    app = create_app()

    with app.app_context():
        existing_user = UserModel.find_by_email(ADMIN_EMAIL)
        password_hash = bcrypt.hashpw(
            ADMIN_PASSWORD.encode("utf-8"),
            bcrypt.gensalt(),
        ).decode("utf-8")

        payload = {
            "email": ADMIN_EMAIL,
            "password": password_hash,
            "role": "admin",
            "status": "active",
            "first_name": ADMIN_FIRST_NAME,
            "last_name": ADMIN_LAST_NAME,
            "profile": {
                "title": "Platform Administrator",
            },
            "updated_at": datetime.utcnow(),
            "is_active": True,
        }

        if existing_user:
            UserModel.update_user(str(existing_user["_id"]), payload)
            print("Updated mock admin user.")
        else:
            created = UserModel.create_user(
                email=ADMIN_EMAIL,
                password_hash=password_hash,
                role="admin",
                first_name=ADMIN_FIRST_NAME,
                last_name=ADMIN_LAST_NAME,
            )
            UserModel.update_user(str(created["_id"]), {
                "status": "active",
                "profile": {
                    "title": "Platform Administrator",
                },
            })
            print("Created mock admin user.")

        print(f"Email: {ADMIN_EMAIL}")
        print(f"Password: {ADMIN_PASSWORD}")


if __name__ == "__main__":
    seed_admin_user()
