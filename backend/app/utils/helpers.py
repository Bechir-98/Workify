from app import create_app
from app.extensions import mongo

app = create_app()
with app.app_context():
    print(mongo.db.list_collection_names())