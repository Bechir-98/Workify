from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

store_bp = Blueprint('store_bp', __name__)


@store_bp.route('/dashboard', methods=['GET'])
#@jwt_required()  # optional auth for initial dev; enable once auth is wired
def get_dashboard():
    """Return home dashboard data for franchise via API."""
    data = {
        "gigs": [
            {
                "id": "1",
                "title": "Modern UI Design for Mobile Apps with Figma",
                "freelancerName": "Alex Rivera",
                "freelancerSeed": "Alex",
                "image": "https://images.unsplash.com/photo-1551288049-bbda38a5f970?auto=format&fit=crop&q=80&w=800",
                "rating": 4.9,
                "deliveryDays": 3,
                "price": 45,
                "category": "Design",
            },
            {
                "id": "2",
                "title": "Fullstack Flask & React Web Application Development",
                "freelancerName": "Sarah Connor",
                "freelancerSeed": "Sarah",
                "image": "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800",
                "rating": 5.0,
                "deliveryDays": 7,
                "price": 120,
                "category": "Writing",
            },
        ],
        "earnings": {
            "balance": 2450.0,
            "userName": "Alex",
        },
        "activeGigs": [
            {
                "id": "1",
                "title": "Modern SaaS UI Kit Design",
                "image": "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=100&h=100",
                "status": "Approved",
                "orders": 12,
                "price": 450,
            },
            {
                "id": "2",
                "title": "Fullstack Web App with Ionic",
                "image": "https://images.unsplash.com/photo-1618477247222-acbdb0e159b3?auto=format&fit=crop&w=100&h=100",
                "status": "Pending Review",
                "orders": 0,
                "price": 1200,
            },
        ],
        "recentProposals": [
            {
                "id": "1",
                "title": "E-commerce App for Startups",
                "clientName": "TechSolutions Inc.",
                "price": 2800,
                "sentDaysAgo": 2,
                "status": "Waiting",
            }
        ],
    }
<<<<<<< HEAD
    return jsonify(data), 200
=======
    return jsonify(data), 200
>>>>>>> home
