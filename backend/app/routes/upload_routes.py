from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.utils.file_handler import save_file
from werkzeug.datastructures import FileStorage

upload_bp = Blueprint('upload_bp', __name__)

@upload_bp.route('/photo', methods=['POST'])
@jwt_required()
def upload_photo():
    """Upload profile photo"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    file_url, message = save_file(file, upload_type='photo')
    
    if not file_url:
        return jsonify({'error': message}), 400
    
    return jsonify({
        'message': 'Photo uploaded successfully',
        'url': file_url
    }), 200

@upload_bp.route('/cv', methods=['POST'])
@jwt_required()
def upload_cv():
    """Upload CV/resume file"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    file_url, message = save_file(file, upload_type='document')
    
    if not file_url:
        return jsonify({'error': message}), 400
    
    return jsonify({
        'message': 'CV uploaded successfully',
        'url': file_url
    }), 200

@upload_bp.route('/portfolio-image', methods=['POST'])
@jwt_required()
def upload_portfolio_image():
    """Upload portfolio project image"""
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    file_url, message = save_file(file, upload_type='portfolio')
    
    if not file_url:
        return jsonify({'error': message}), 400
    
    return jsonify({
        'message': 'Portfolio image uploaded successfully',
        'url': file_url
    }), 200
