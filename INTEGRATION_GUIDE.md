# Profile Setup - Complete Integration Guide

## ✅ Implementation Status

### Core Features Implemented
- [x] Real photo upload (JPG, PNG, GIF, WebP)
- [x] Real CV/Resume upload (PDF, DOC, DOCX)
- [x] Portfolio image upload
- [x] File validation (type & size)
- [x] Upload progress tracking
- [x] Error handling & user feedback
- [x] Form integration
- [x] File persistence to database

## 📁 File Changes Summary

### Backend Files

#### **app/utils/file_handler.py** (NEW)
```python
Purpose: Handle file upload validation and saving
Functions:
  - validate_photo(file) → Check photo requirements
  - validate_document(file) → Check CV requirements  
  - validate_portfolio_image(file) → Check portfolio requirements
  - save_file(file, upload_type) → Save validated file, return URL
  - delete_file(file_path) → Delete uploaded file

Configuration:
  - UPLOAD_FOLDER: backend/uploads/
  - MAX_PHOTO_SIZE: 5MB
  - MAX_DOCUMENT_SIZE: 10MB
  - MAX_PORTFOLIO_SIZE: 5MB
```

#### **app/routes/upload_routes.py** (NEW)
```python
Purpose: API endpoints for file uploads
Routes:
  POST /api/upload/photo → Upload profile photo
  POST /api/upload/cv → Upload CV/Resume
  POST /api/upload/portfolio-image → Upload portfolio image

Response Format:
  {
    "message": "File uploaded successfully",
    "url": "/uploads/photo/{filename}"
  }
```

#### **app/__init__.py** (MODIFIED)
```python
Added:
  - Import upload_bp from routes/upload_routes
  - Register upload_bp with /api/upload prefix
  - Static file serving for /uploads/ endpoint
  - Auto-create uploads/ directory on startup
```

#### **.gitignore** (NEW)
```
Pattern ignores for:
  - uploads/
  - *.pdf, *.doc, *.docx files
  - Python cache & compiled files
```

### Frontend Files

#### **services/api/upload/file-upload.service.ts** (NEW)
```typescript
Purpose: Handle file uploads and validation

Methods:
  - uploadProfilePhoto(file) → POST /api/upload/photo
  - uploadCV(file) → POST /api/upload/cv
  - uploadPortfolioImage(file) → POST /api/upload/portfolio-image
  - uploadWithProgress(file, type) → Upload with progress tracking
  - validateFile(file, type) → Client-side validation
  - getUploadProgress() → Observable for progress updates

Validation:
  - Photo: JPG|PNG|GIF|WebP, max 5MB
  - CV: PDF|DOC|DOCX, max 10MB
  - Portfolio: JPG|PNG|GIF|WebP, max 5MB
```

#### **config/api.config.ts** (NEW)
```typescript
Purpose: Centralized API configuration
Exports:
  - API_BASE_URL: Uses environment.apiUrl
  
Allows easy switching between dev/prod API endpoints
```

#### **profile-setup/profile-setup.page.ts** (MODIFIED)
```typescript
Added Properties:
  - photoFile: File | null
  - cvFile: File | null
  - uploading: boolean
  - uploadingPhotoProgress: number
  - uploadingCVProgress: number

Modified Methods:
  - uploadPhoto(event) → Real file upload with validation
  - uploadCV(event) → Real file upload with validation
  - clearPhoto() → Remove uploaded photo
  
New Methods:
  - uploadPortfolioImage(index, event) → Upload portfolio images

Integration:
  - Imports FileUploadService
  - Handles upload progress
  - Provides user feedback (toasts)
  - Stores file URLs in form
```

#### **profile-setup/profile-setup.page.html** (MODIFIED)
```html
Step 1 (Basic Info):
  - Hidden file input: #photoInput
  - Click zone triggers file dialog
  - Progress indicator during upload
  - Remove photo button after upload
  - Upload hints and constraints

Step 4 (Experience):
  - Hidden file input: #cvInput
  - Click zone triggers file dialog
  - Progress bar during upload
  - CV preview card after upload
  - Delete button to remove file

Step 5 (Portfolio):
  - Portfolio image upload support
  - Optional image for each project
```

#### **profile-setup/profile-setup.page.scss** (MODIFIED)
```scss
New Styles:
  - .avatar-upload-wrap → Container for photo upload
  - .upload-progress → Progress indicator
  - .upload-hint → Help text styling
  - .upload-progress-bar → CV upload progress
  - .progress-fill → Animated progress bar
  - .uploading state → Visual feedback during upload
```

## 🔄 Data Flow

### Profile Photo Upload Flow
```
User clicks "Add Photo"
    ↓
Hidden input #photoInput click triggered
    ↓
File dialog opens (JPG/PNG/GIF/WebP)
    ↓
uploadPhoto(event) called
    ↓
FileUploadService.validateFile()
    ↓
FileUploadService.uploadProfilePhoto()
    ↓
POST /api/upload/photo (multipart/form-data)
    ↓
Backend validates & saves file
    ↓
Returns { message, url: "/uploads/photo/{uuid}_{timestamp}.{ext}" }
    ↓
Form field updated: profileForm.patchValue({ profilePhoto: url })
    ↓
UI shows "Photo Added" with remove button
    ↓
Success toast displayed
```

### CV Upload Flow
```
User clicks "Upload your CV"
    ↓
Hidden input #cvInput click triggered
    ↓
File dialog opens (PDF/DOC/DOCX)
    ↓
uploadCV(event) called
    ↓
FileUploadService.validateFile()
    ↓
Progress tracking starts
    ↓
FileUploadService.uploadCV()
    ↓
POST /api/upload/cv (multipart/form-data)
    ↓
Backend validates, computes file size, saves file
    ↓
Progress bar updates with percentage
    ↓
Returns { message, url: "/uploads/document/{uuid}_{timestamp}.{ext}" }
    ↓
Form field updated: profileForm.patchValue({ cv: url })
    ↓
Preview card shows filename and "File attached"
    ↓
Success toast displayed
```

### Form Submission Flow
```
User completes all 7 steps
    ↓
Clicks "Complete Profile"
    ↓
submitProfile() validates form
    ↓
Constructs payload with file URLs:
{
  first_name, last_name,
  bio, skills, category,
  title, location,
  profilePhoto: "/uploads/photo/...",
  cv_url: "/uploads/document/...",
  portfolio: [
    { title, description, image: "/uploads/portfolio/...", link }
  ],
  education, hourly_rate, availability
}
    ↓
UsersService.updateProfile(payload)
    ↓
PUT /users/profile with file URLs
    ↓
Backend stores in MongoDB
    ↓
Redirect to /inbox
```

## 🧪 Testing Scenarios

### Happy Path
1. ✅ Upload photo → See "Photo Added"
2. ✅ Upload CV → See preview card
3. ✅ Add portfolio with image → Upload image
4. ✅ Complete profile → All files saved
5. ✅ Reload page → Files still there

### Error Cases
1. ✅ Upload oversized photo → Error toast
2. ✅ Upload wrong format → Error toast
3. ✅ Network error → Error toast with retry
4. ✅ Server error → Error message displayed
5. ✅ Invalid form submission → Alert shown

### Edge Cases
1. ✅ Upload, then remove, then upload again
2. ✅ Navigate away and back
3. ✅ Submit without uploading (optional fields)
4. ✅ Multiple portfolio images with different sizes

## 🔒 Security Implementation

### Client-Side
- MIME type validation
- File size checking before upload
- Sanitized filename display

### Server-Side
- Extension validation (whitelist)
- File size enforcement
- Safe filename generation (UUID + timestamp)
- Directory isolation (/uploads/{type}/)
- No path traversal vulnerability

### Best Practices
- ✅ Unique filenames prevent overwrites
- ✅ Type folders separate concerns
- ✅ Size limits prevent abuse
- ✅ Whitelist approach for extensions
- ⚠️ Consider: Virus scanning, Access control, CDN

## 📊 API Contracts

### POST /api/upload/photo
```
Request:
  Content-Type: multipart/form-data
  Body: { file: File }
  Headers: { Authorization: Bearer {token} }

Response (200):
  {
    "message": "Photo uploaded successfully",
    "url": "/uploads/photo/a1b2c3d4_1234567890.jpg"
  }

Response (400):
  {
    "error": "File too large. Max size: 5.0MB"
  }
```

### POST /api/upload/cv
```
Request:
  Content-Type: multipart/form-data
  Body: { file: File }
  Headers: { Authorization: Bearer {token} }

Response (200):
  {
    "message": "CV uploaded successfully",
    "url": "/uploads/document/x9y8z7w6_1234567890.pdf"
  }

Response (400):
  {
    "error": "Invalid file type. Allowed: pdf, doc, docx"
  }
```

### POST /api/upload/portfolio-image
```
Request:
  Content-Type: multipart/form-data
  Body: { file: File }
  Headers: { Authorization: Bearer {token} }

Response (200):
  {
    "message": "Portfolio image uploaded successfully",
    "url": "/uploads/portfolio/p9o8i7u6_1234567890.png"
  }
```

## 🚀 Deployment Considerations

### File Storage
- **Development**: Local filesystem (backend/uploads/)
- **Production**: Consider S3, Azure Blob, GCS
- **Optimization**: Add CDN for image delivery

### Persistence
- Files stored in unique folders per type
- Database stores file URLs (portable)
- Easy migration to cloud storage

### Performance
- Files served from static endpoint
- Progress tracking for large files
- Consider compression/optimization

### Scaling
- ✅ Unique filenames prevent conflicts
- ⚠️ Local storage won't scale beyond single server
- 📌 Recommend cloud storage for production

## 🔧 Maintenance

### Cleanup
- Old uploads never auto-deleted
- Consider cleanup script for old files
- Monitor storage usage

### Monitoring
- Track upload success/failure rates
- Monitor file storage growth
- Log upload errors for debugging

## 📚 Documentation Files
- `QUICKSTART_FILE_UPLOAD.md` - Quick reference
- `PROFILE_SETUP_FILE_UPLOAD.md` - Complete guide
- This file - Integration details
