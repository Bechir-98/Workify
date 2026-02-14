from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import os

app = Flask(__name__)

# Allow frontend (Ionic) to call backend APIs
CORS(app)

# Load environment variables from .env file
load_dotenv()

# Connect to MongoDB
client = MongoClient(os.getenv("MONGO_URI"))
db = client["freelancehub"]  # your database


# Import and register blueprints
from routes.auth_routes import auth_bp
app.register_blueprint(auth_bp, url_prefix='/auth')



@app.route('/')
def home():
    return {"message": "Welcome to FreelanceHub API!"}


if __name__ == "__main__":
    app.run(debug=True)


