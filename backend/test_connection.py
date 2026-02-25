# backend/test_connection.py

from app import create_app
from app.extensions import mongo

# Create Flask app
app = create_app()

# Use app context to access MongoDB
with app.app_context():
    try:
        # List collections in the database
        collections = mongo.db.list_collection_names()
        print("Successfully connected to MongoDB Atlas!")
        print("Collections in database:", collections)
    except Exception as e:
        print("Failed to connect to MongoDB Atlas")
        print("Error:", e)
