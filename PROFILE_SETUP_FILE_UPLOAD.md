# Profile Setup - File Upload Implementation

## Overview
The profile setup feature now includes **real file upload functionality** for:
- ✅ **Profile Photos** (JPG, PNG, GIF, WebP - max 5MB)
- ✅ **CV/Resume** (PDF, DOC, DOCX - max 10MB)
- ✅ **Portfolio Images** (JPG, PNG, GIF, WebP - max 5MB)

## Architecture

### Backend (Flask)
- **File Handler**: `app/utils/file_handler.py`
  - Validates file types and sizes
  - Saves files to `/uploads/{type}/` directories
  - Returns file URLs for storing in database

- **Upload Routes**: `app/routes/upload_routes.py`
  - `POST /api/upload/photo` - Upload profile photo
  - `POST /api/upload/cv` - Upload CV/resume
  - `POST /api/upload/portfolio-image` - Upload portfolio project image

- **Static File Serving**: `app/__init__.py`
  - Serves uploaded files from `/uploads/` endpoint
  - Allows frontend to retrieve uploaded files

### Frontend (Angular/Ionic)
- **Upload Service**: `services/api/upload/file-upload.service.ts`
  - Handles file validation (client-side)
  - Makes HTTP requests to backend
  - Tracks upload progress
  - Returns file URLs

- **Profile Setup Component**: `profile-setup/profile-setup.page.ts`
  - Real file input handling via `#photoInput` and `#cvInput` refs
  - File upload with progress tracking
  - Error handling and user feedback
  - Form submission with file URLs

## File Upload Flow

### Photo Upload
```
1. User clicks "Add Photo" button
2. File input dialog opens (JPG/PNG/GIF/WebP only)
3. Client-side validation (file type & size)
4. Upload to backend: POST /api/upload/photo
5. Backend saves file to /uploads/photo/{uuid}_{timestamp}.{ext}
6. Returns URL: /uploads/photo/{filename}
7. Form stores URL in profilePhoto field
8. Display success toast
```

### CV Upload
```
1. User clicks "Upload your CV" zone
2. File input dialog opens (PDF/DOC/DOCX only)
3. Client-side validation (file type & size)
4. Upload to backend: POST /api/upload/cv
5. Backend saves file to /uploads/document/{uuid}_{timestamp}.{ext}
6. Returns URL: /uploads/document/{filename}
7. Form stores URL in cv field
8. Display file preview card
```

## Form Submission
When the user completes all steps and clicks "Complete Profile":

```typescript
const payload = {
  first_name: string,
  last_name: string,
  title: string,
  bio: string,
  category: string,
  skills: string[],
  location: object,
  photo_url: "/uploads/photo/...",  // Real file URL
  cv_url: "/uploads/document/...",  // Real file URL
  portfolio: [
    {
      title: string,
      description: string,
      image: "/uploads/portfolio/...",  // Real file URL
      link: string
    }
  ],
  education: [...],
  hourly_rate: number,
  availability: string
}
```

## Error Handling

### Client-Side Validation
- File type validation (MIME type check)
- File size check (before upload)
- User-friendly error messages in toasts

### Server-Side Validation
- File type verification (extension + content)
- File size limits enforced
- Secure filename generation (UUID + timestamp)
- Error responses with descriptive messages

## File Storage Structure

```
backend/
├── uploads/
│   ├── photo/
│   │   ├── {uuid}_{timestamp}.jpg
│   │   ├── {uuid}_{timestamp}.png
│   │   └── ...
│   ├── document/
│   │   ├── {uuid}_{timestamp}.pdf
│   │   ├── {uuid}_{timestamp}.docx
│   │   └── ...
│   └── portfolio/
│       ├── {uuid}_{timestamp}.jpg
│       ├── {uuid}_{timestamp}.png
│       └── ...
```

## Configuration

### Backend
- `MAX_PHOTO_SIZE`: 5MB
- `MAX_DOCUMENT_SIZE`: 10MB
- `MAX_PORTFOLIO_SIZE`: 5MB
- Allowed extensions configured in `app/utils/file_handler.py`

### Frontend
- API base URL: `http://localhost:5000/api` (dev)
- File validation same as backend
- Progress tracking for large files

## Testing Checklist

### ✅ Functional Tests
- [ ] Upload profile photo (all formats)
- [ ] Upload CV (all formats)
- [ ] Remove uploaded files
- [ ] Upload portfolio images
- [ ] Form submission with file URLs
- [ ] Verify files stored correctly

### ✅ Error Handling
- [ ] Reject oversized files (with message)
- [ ] Reject invalid formats (with message)
- [ ] Handle network errors gracefully
- [ ] Toast notifications for success/failure

### ✅ Progress Tracking
- [ ] Progress bar shows during upload
- [ ] Percentage updates correctly
- [ ] Progress clears after upload

### ✅ Data Persistence
- [ ] Files persist after page reload
- [ ] URLs saved correctly in database
- [ ] Files accessible via /uploads/ endpoint

## Database Update
The user profile now stores:
```javascript
{
  profile: {
    photo_url: "/uploads/photo/...",  // New
    cv_url: "/uploads/document/...",  // Changed from just name
    portfolio: [
      {
        image: "/uploads/portfolio/..."  // New
      }
    ]
  }
}
```

## Security Considerations
- ✅ File type validation (both client and server)
- ✅ File size limits
- ✅ Unique filenames to prevent overwrites
- ✅ Files served from dedicated endpoint
- ⚠️ Consider adding: virus scanning, image optimization, access control

## Future Enhancements
- [ ] Drag-and-drop upload support
- [ ] Multiple file selections
- [ ] Image cropping/optimization before upload
- [ ] Virus/malware scanning
- [ ] Cloud storage integration (S3, Azure, etc.)
- [ ] CDN for faster file delivery
- [ ] File expiration/cleanup policies

## Troubleshooting

### Files not uploading
- Check backend is running on port 5000
- Verify CORS is enabled for uploads
- Check file size and type restrictions
- View browser console for error details

### Files not displaying
- Check `/uploads/` endpoint is configured
- Verify file paths in database are correct
- Check firewall/server permissions

### Progress indicator not showing
- Verify zip/gzip compression is disabled
- Check browser network settings
- Try larger files for longer progress visibility
