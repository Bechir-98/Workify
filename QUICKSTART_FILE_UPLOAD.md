# ⚡ Quick Start: Profile Setup File Upload

## What's New
The profile setup now has **real file upload** instead of simulated uploads:
- 📸 **Profile Photo** upload
- 📄 **CV/Resume** upload  
- 🖼️ **Portfolio Images** upload

## How to Use

### Backend Setup
```bash
cd backend
python run.py  # Server runs on http://localhost:5000
```

The backend will:
- Accept file uploads at `/api/upload/photo`, `/api/upload/cv`, `/api/upload/portfolio-image`
- Save files to `uploads/` folder
- Serve files from `/uploads/` route

### Frontend Setup
```bash
cd frontend
ng serve  # or: ionic serve
```

Navigate to profile setup, and you can now:
1. **Step 1**: Click "Add Photo" → Upload JPG/PNG (max 5MB)
2. **Step 4**: Click "Upload your CV" → Upload PDF/DOC/DOCX (max 10MB)
3. **Step 5**: Add portfolio items and upload project images

## File Structure
```
uploads/
├── photo/          → Profile photos
├── document/       → CV files
└── portfolio/      → Project images
```

## Validation Rules

| Type | Max Size | Formats |
|------|----------|---------|
| Photo | 5MB | JPG, PNG, GIF, WebP |
| CV | 10MB | PDF, DOC, DOCX |
| Portfolio | 5MB | JPG, PNG, GIF, WebP |

## What Files Changed

### Backend (NEW)
- `app/utils/file_handler.py` - File validation & saving
- `app/routes/upload_routes.py` - Upload endpoints

### Backend (UPDATED)
- `app/__init__.py` - Register upload routes & serve files
- `.gitignore` - Ignore uploads folder

### Frontend (NEW)
- `services/api/upload/file-upload.service.ts` - Upload service
- `config/api.config.ts` - API configuration

### Frontend (UPDATED)
- `profile-setup/profile-setup.page.ts` - Real upload methods
- `profile-setup/profile-setup.page.html` - File input controls
- `profile-setup/profile-setup.page.scss` - Upload styling

## Testing
1. Run backend: `python run.py`
2. Run frontend: `ionic serve` or `ng serve`
3. Go to profile setup
4. Try uploading files - should work instantly!

## Troubleshooting
- **Files not uploading?** Check backend is running on port 5000
- **API errors?** Check CORS is enabled (Flask-CORS is installed)
- **Progress not showing?** Works better with larger files
- **Files disappearing?** They're in `backend/uploads/` folder

## Documentation
Full details in: `PROFILE_SETUP_FILE_UPLOAD.md`
