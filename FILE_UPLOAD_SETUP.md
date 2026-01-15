# File Upload Feature - Setup Complete

## What Was Changed

### Backend Changes

1. **FileUploadController.java** - New controller for handling image uploads
   - Endpoint: `POST /api/upload/image`
   - Validates file type (images only)
   - Validates file size (max 10MB)
   - Saves files to `uploads/` directory
   - Returns image URL

2. **WebConfig.java** - New configuration to serve uploaded images
   - Maps `/api/images/**` to serve files from `uploads/` directory
   - Images accessible at: `http://localhost:8080/api/images/{filename}`

3. **application.properties** - Added file upload configuration
   - Max file size: 10MB
   - Upload directory: `uploads/`

### Frontend Changes

1. **AdminProducts.js** - Updated product form
   - Changed from URL input to file browser
   - Added image preview
   - Uploads file before saving product
   - Still supports manual URL entry as fallback

2. **api.js** - Added upload service
   - New `uploadImage()` function
   - Handles multipart/form-data

## How It Works

1. **Admin selects image file:**
   - Clicks "Choose File" button
   - Selects image from file explorer
   - Preview shows immediately

2. **When saving product:**
   - File is uploaded to backend first
   - Backend saves file to `uploads/` folder
   - Returns URL: `http://localhost:8080/api/images/{filename}`
   - Product is saved with this URL

3. **Images are served:**
   - Backend serves images from `uploads/` directory
   - Frontend displays images using the returned URL

## File Structure

```
backend/
├── uploads/              # Created automatically (stores uploaded images)
│   ├── uuid1.jpg
│   ├── uuid2.png
│   └── ...
└── src/
    └── main/
        └── java/
            └── com/petstore/
                ├── controller/
                │   └── FileUploadController.java  # NEW
                └── config/
                    └── WebConfig.java               # NEW
```

## Testing

1. **Start Backend:**
   ```bash
   cd backend
   START_BACKEND.bat
   ```

2. **Go to Admin Panel:**
   - Navigate to: `http://localhost:3000/admin/login`
   - Login: `admin` / `admin123`
   - Go to Products → Add New Product

3. **Upload Image:**
   - Click "Choose File" button
   - Select an image from your computer
   - Preview should appear
   - Fill other fields and click "Add Product"
   - Image will be uploaded and saved

4. **Verify:**
   - Check `backend/uploads/` folder - your image should be there
   - Check database - `image_url` should have the URL
   - View product in frontend - image should display

## Features

✅ **File Browser** - Select images from file explorer  
✅ **Image Preview** - See image before uploading  
✅ **File Validation** - Only images, max 10MB  
✅ **Automatic Upload** - Uploads when saving product  
✅ **URL Fallback** - Can still enter URL manually  
✅ **Image Serving** - Backend serves uploaded images  

## Troubleshooting

### Images not uploading:
- Check backend is running on port 8080
- Check `uploads/` folder exists (created automatically)
- Check file size is under 10MB
- Check browser console for errors

### Images not displaying:
- Verify image URL in database
- Check `http://localhost:8080/api/images/{filename}` works
- Check CORS settings in backend
- Verify file exists in `uploads/` folder

### File size too large:
- Current limit: 10MB
- To change: Edit `application.properties`:
  ```properties
  spring.servlet.multipart.max-file-size=20MB
  spring.servlet.multipart.max-request-size=20MB
  ```

## Notes

- Uploaded images are stored locally in `backend/uploads/`
- Files are renamed with UUID to avoid conflicts
- Original filename extension is preserved
- Images are accessible via `/api/images/{filename}`

