from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models.gig_model import GigModel
from app.models.product_model import ProductModel
from app.models.proposal_model import ProposalModel
from app.models.user_model import UserModel
from app.services.order_service import OrderService
from app.services.product_service import ProductService

store_bp = Blueprint('store_bp', __name__)


@store_bp.route('/dashboard', methods=['GET'])
@jwt_required(optional=True)
def get_dashboard():
    """Return a real dashboard payload built from current marketplace data."""
    user_id = get_jwt_identity()
    user = UserModel.find_by_id(user_id) if user_id else None

    featured_gigs = GigModel.find_all_gigs(limit=6)
    public_products = ProductModel.list_public(limit=6)
    recent_proposals = ProposalModel.list_recent(limit=5)

    def _serialize_gig(gig):
        return {
            "id": str(gig["_id"]),
            "title": gig.get("title"),
            "freelancerName": gig.get("freelancer_name", ""),
            "freelancerSeed": gig.get("freelancer_name", "").split(" ")[0] if gig.get("freelancer_name") else "Freelancer",
            "freelancer": {
                "id": str(gig.get("freelancer_id", "")),
                "name": gig.get("freelancer_name", ""),
                "avatar": gig.get("freelancer_avatar"),
            },
            "description": gig.get("description", ""),
            "image": gig.get("image") or "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800",
            "rating": float(gig.get("rating", 0)),
            "delivery": gig.get("delivery", "3 days"),
            "deliveryDays": int(str(gig.get("delivery", "3 days")).split(" ")[0]) if str(gig.get("delivery", "3 days")).split(" ")[0].isdigit() else 3,
            "price": gig.get("price", 0),
            "category": gig.get("category", "General"),
            "location": gig.get("location", "Remote"),
            "tags": gig.get("tags", []),
            "views": gig.get("views", 0),
            "orders": gig.get("orders", 0),
            "created_at": gig.get("created_at").isoformat() if gig.get("created_at") else None,
        }

    def _serialize_product(product):
        seller = UserModel.find_by_id(str(product["seller_id"])) if product.get("seller_id") else None
        seller_name = " ".join(filter(None, [seller.get("first_name") if seller else None, seller.get("last_name") if seller else None])).strip() if seller else ""
        return {
            "id": str(product["_id"]),
            "title": product.get("title"),
            "price": product.get("price", 0),
            "category": product.get("category", "General"),
            "version": product.get("version", "1.0.0"),
            "license": product.get("license", "Standard"),
            "status": product.get("status", "pending"),
            "thumbnail_url": product.get("thumbnail_url"),
            "author": seller_name or (seller.get("email") if seller else "Seller"),
        }

    def _serialize_proposal(proposal):
        client = UserModel.find_by_id(str(proposal["client_id"])) if proposal.get("client_id") else None
        client_name = " ".join(filter(None, [client.get("first_name") if client else None, client.get("last_name") if client else None])).strip() if client else ""
        created_at = proposal.get("created_at")
        sent_days_ago = 0
        if created_at:
            sent_days_ago = max(0, (datetime.utcnow() - created_at).days)
        return {
            "id": str(proposal["_id"]),
            "title": proposal.get("title"),
            "clientName": client_name or (client.get("email") if client else "Client"),
            "price": proposal.get("budget", 0),
            "sentDaysAgo": sent_days_ago,
            "status": proposal.get("status", "pending").capitalize(),
        }

    active_gigs = []
    if user and user.get("role") == "freelancer":
        freelancer_gigs = GigModel.find_by_freelancer(user_id, limit=50)
        visible_gigs = [gig for gig in freelancer_gigs if gig.get("status") != "deleted"]
        active_gigs = [
            {
                "id": str(gig["_id"]),
                "title": gig.get("title"),
                "image": gig.get("image") or "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=100&h=100",
                "status": "Approved" if gig.get("status") == "active" else "Pending Review",
                "orders": gig.get("orders", 0),
                "price": gig.get("price", 0),
            }
            for gig in visible_gigs[:6]
        ]

    earnings_balance = 0
    if user and user.get("role") == "freelancer":
        earnings_balance = sum(
            (gig.get("price", 0) * gig.get("orders", 0))
            for gig in visible_gigs
            if gig.get("status") == "active"
        )
    earnings_name = user.get("first_name") if user and user.get("first_name") else "Freelancer"

    data = {
        "gigs": [_serialize_gig(gig) for gig in featured_gigs],
        "earnings": {
            "balance": float(earnings_balance),
            "userName": earnings_name,
        },
        "activeGigs": active_gigs,
        "recentProposals": [_serialize_proposal(proposal) for proposal in recent_proposals],
        "products": [_serialize_product(product) for product in public_products],
    }
    return jsonify(data), 200


@store_bp.route('/products', methods=['GET'])
def list_products():
    products = ProductModel.list_public(limit=50)
    return jsonify({
        "products": [
            {
                "id": str(product["_id"]),
                "title": product.get("title"),
                "description": product.get("description", ""),
                "price": product.get("price", 0),
                "category": product.get("category", "General"),
                "version": product.get("version", "1.0.0"),
                "license": product.get("license", "Standard"),
                "status": product.get("status", "pending"),
                "downloads": product.get("downloads", 0),
                "rating": product.get("rating", 0),
                "review_count": product.get("review_count", 0),
                "preview_url": product.get("preview_url"),
                "file_url": product.get("file_url"),
                "thumbnail_url": product.get("thumbnail_url"),
            }
            for product in products
        ]
    }), 200


@store_bp.route('/products', methods=['POST'])
@jwt_required()
def create_product():
    result, code = ProductService.create_product(get_jwt_identity(), request.get_json() or {})
    return jsonify(result), code


@store_bp.route('/products/mine', methods=['GET'])
@jwt_required()
def my_products():
    """List products submitted by the authenticated user (any status)."""
    user_id = get_jwt_identity()
    result, code = ProductService.get_seller_products(user_id, limit=request.args.get("limit", 50, type=int))
    return jsonify(result), code


@store_bp.route('/products/<product_id>', methods=['PUT'])
@jwt_required()
def update_product(product_id):
    """Allow a seller to update/resubmit a pending/rejected product."""
    user_id = get_jwt_identity()
    result, code = ProductService.update_product_for_seller(user_id, product_id, request.get_json() or {})
    return jsonify(result), code


@store_bp.route('/products/<product_id>/buy', methods=['POST'])
@jwt_required()
def buy_product(product_id):
    result, code = OrderService.purchase_product(get_jwt_identity(), product_id)
    return jsonify(result), code


@store_bp.route('/purchases', methods=['GET'])
@jwt_required()
def my_purchases():
    result, code = OrderService.get_my_orders(get_jwt_identity())
    return jsonify(result), code
