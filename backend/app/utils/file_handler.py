import os
import uuid
from werkzeug.utils import secure_filename
from datetime import datetime

UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '../../uploads')
ALLOWED_PHOTO_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'webp'}
ALLOWED_DOCUMENT_EXTENSIONS = {'pdf', 'doc', 'docx'}
ALLOWED_PORTFOLIO_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'webp'}

MAX_PHOTO_SIZE = 5 * 1024 * 1024  # 5MB
MAX_DOCUMENT_SIZE = 10 * 1024 * 1024  # 10MB
MAX_PORTFOLIO_SIZE = 5 * 1024 * 1024  # 5MB

def ensure_upload_folder():
    """Create uploads folder if it doesn't exist"""
    if not os.path.exists(UPLOAD_FOLDER):
        os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def get_file_extension(filename):
    """Extract file extension"""
    if '.' not in filename:
        return ''
    return filename.rsplit('.', 1)[1].lower()

def validate_photo(file):
    """Validate photo file"""
    if not file or file.filename == '':
        return False, 'No file selected'
    
    if get_file_extension(file.filename) not in ALLOWED_PHOTO_EXTENSIONS:
        return False, f'Invalid file type. Allowed: {", ".join(ALLOWED_PHOTO_EXTENSIONS)}'
    
    # Check file size by seeking to end
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_PHOTO_SIZE:
        return False, f'File too large. Max size: {MAX_PHOTO_SIZE / (1024*1024):.1f}MB'
    
    return True, 'Valid'

def validate_document(file):
    """Validate CV/document file"""
    if not file or file.filename == '':
        return False, 'No file selected'
    
    if get_file_extension(file.filename) not in ALLOWED_DOCUMENT_EXTENSIONS:
        return False, f'Invalid file type. Allowed: {", ".join(ALLOWED_DOCUMENT_EXTENSIONS)}'
    
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_DOCUMENT_SIZE:
        return False, f'File too large. Max size: {MAX_DOCUMENT_SIZE / (1024*1024):.1f}MB'
    
    return True, 'Valid'

def validate_portfolio_image(file):
    """Validate portfolio image file"""
    if not file or file.filename == '':
        return False, 'No file selected'
    
    if get_file_extension(file.filename) not in ALLOWED_PORTFOLIO_EXTENSIONS:
        return False, f'Invalid file type. Allowed: {", ".join(ALLOWED_PORTFOLIO_EXTENSIONS)}'
    
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_PORTFOLIO_SIZE:
        return False, f'File too large. Max size: {MAX_PORTFOLIO_SIZE / (1024*1024):.1f}MB'
    
    return True, 'Valid'

def save_file(file, upload_type='photo'):
    """Save file and return relative URL"""
    ensure_upload_folder()
    
    # Validate based on type
    if upload_type == 'photo':
        is_valid, message = validate_photo(file)
    elif upload_type == 'document':
        is_valid, message = validate_document(file)
    elif upload_type == 'portfolio':
        is_valid, message = validate_portfolio_image(file)
    else:
        return None, 'Invalid upload type'
    
    if not is_valid:
        return None, message
    
    # Create unique filename
    ext = get_file_extension(file.filename)
    unique_name = f"{uuid.uuid4()}_{datetime.now().timestamp()}.{ext}"
    
    # Create type-specific subfolder
    type_folder = os.path.join(UPLOAD_FOLDER, upload_type)
    if not os.path.exists(type_folder):
        os.makedirs(type_folder, exist_ok=True)
    
    file_path = os.path.join(type_folder, unique_name)
    
    try:
        file.save(file_path)
        # Return URL-friendly path
        relative_url = f"/uploads/{upload_type}/{unique_name}"
        return relative_url, 'File uploaded successfully'
    except Exception as e:
        return None, f'Error saving file: {str(e)}'

def delete_file(file_path):
    """Delete a file if it exists"""
    try:
        full_path = os.path.join(os.path.dirname(__file__), f'../../{file_path.lstrip("/")}')
        if os.path.exists(full_path):
            os.remove(full_path)
            return True
    except Exception as e:
        print(f'Error deleting file: {str(e)}')
    return False
