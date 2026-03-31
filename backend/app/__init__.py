from flask import Flask, render_template
from flask_cors import CORS
from .extensions import mongo, bcrypt, jwt
from .config import Config
from .routes.auth_routes import auth_bp
from .routes.messages_routes import messages_bp
<<<<<<< HEAD
from .utils.gig_helper import gig_bp
from .routes.gigs_routes import gigs_bp
from .routes.store_routes import store_bp
from .routes.users_routes import users_bp
from .routes.profile_routes import profile_bp
=======
from .routes.store_routes import store_bp
from .routes.users_routes import users_bp
>>>>>>> home

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    mongo.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(messages_bp, url_prefix='/api/messages')
    app.register_blueprint(gigs_bp, url_prefix='/api/gigs')
    app.register_blueprint(store_bp, url_prefix='/api/home')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')

    @app.route('/')
    def home():
        return render_template("index.html")

    return app