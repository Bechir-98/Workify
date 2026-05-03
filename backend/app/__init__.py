from flask import Flask, render_template
from flask_cors import CORS
from .extensions import mongo, bcrypt, jwt, socketio
from .config import Config
from .routes.auth_routes import auth_bp
from .routes.messages_routes import messages_bp
from .routes.gigs_routes import gigs_bp
from .routes.profile_routes import profile_bp
from .routes.store_routes import store_bp
from .routes.users_routes import users_bp
from .routes.upload_routes import upload_bp
from .routes.admin_routes import admin_bp
from .routes.reports_routes import reports_bp
from .routes.hires_routes import hires_bp
from .routes.payouts_routes import payouts_bp
from .routes.proposals_routes import proposals_bp
from .routes.offers_routes import offers_bp
from .routes.reviews_routes import reviews_bp
from .socket_events import register_socket_events
from .services.reference_data_service import ReferenceDataService

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    CORS(app)

    mongo.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    socketio.init_app(app)

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(messages_bp, url_prefix='/api/messages')
    app.register_blueprint(gigs_bp, url_prefix='/api/gigs')
    app.register_blueprint(store_bp, url_prefix='/api/home')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')
    app.register_blueprint(upload_bp, url_prefix='/api/upload')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(reports_bp, url_prefix='/api/reports')
    app.register_blueprint(hires_bp, url_prefix='/api/hires')
    app.register_blueprint(payouts_bp, url_prefix='/api/payouts')
    app.register_blueprint(offers_bp, url_prefix='/api/offers')
    app.register_blueprint(proposals_bp, url_prefix='/api/proposals')
    app.register_blueprint(reviews_bp, url_prefix='/api/reviews')

    # Serve uploaded files
    import os
    upload_folder = os.path.join(os.path.dirname(__file__), '../uploads')
    os.makedirs(upload_folder, exist_ok=True)
    
    @app.route('/uploads/<path:filename>')
    def serve_uploads(filename):
        from flask import send_from_directory
        return send_from_directory(upload_folder, filename)

    @app.route('/')
    def home():
        return render_template("index.html")

    register_socket_events()

    # Seed reference data once so profile setup endpoints are DB-backed.
    try:
        ReferenceDataService.seed_if_needed()
    except Exception as exc:
        # Don't crash the app if seeding fails; endpoints will fallback/raise as needed.
        print("Reference data seed failed:", exc)

    return app
