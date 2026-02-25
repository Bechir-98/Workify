from flask import Flask, render_template
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
import os

app = Flask(__name__)
app.secret_key = os.urandom(24)

# Allow frontend (Ionic) to call backend APIs
CORS(app)

# Load environment variables from .env file
load_dotenv()

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["freelancehub"]


# Import and register blueprints
from routes.auth_routes import auth_bp
app.register_blueprint(auth_bp, url_prefix='/auth')



@app.route('/')
def home():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)


