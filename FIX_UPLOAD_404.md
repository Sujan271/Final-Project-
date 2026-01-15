# Fix: 404 Error on Image Upload

## Problem
Getting `404 Not Found` error when trying to upload images:
```
Failed to load resource: the :8080/api/upload/image:1 server responded with a status of 404
Error uploading image: AxiosError
```

## Cause
The backend was not restarted after adding the new `FileUploadController`. Spring Boot needs to restart to load new controllers.

## Solution

### Step 1: Restart Backend
The backend is currently restarting. Wait for it to fully start.

**Check the console window** - you should see:
```
Started PetStoreApplication in X.XXX seconds
```

### Step 2: Verify Endpoint
Once backend is running, test the endpoint:
1. Open browser: `http://localhost:8080/api/products`
2. Should return JSON (even if empty array `[]`)

### Step 3: Test Upload Endpoint
The upload endpoint should now be available at:
- `POST http://localhost:8080/api/upload/image`

### Step 4: Try Uploading Again
1. Go back to Admin Panel
2. Add New Product
3. Select image file
4. Click "Add Product"
5. Should work now! ✅

## If Still Not Working

### Check 1: Verify Controller Package
Make sure `FileUploadController.java` is in:
```
backend/src/main/java/com/petstore/controller/FileUploadController.java
```

### Check 2: Verify Backend Logs
Look at the Spring Boot console for:
- Any compilation errors
- Any startup errors
- Controller mapping messages

### Check 3: Verify CORS
Make sure CORS is configured in:
- `FileUploadController.java` - has `@CrossOrigin(origins = "http://localhost:3000")`
- `CorsConfig.java` - should allow POST requests

### Check 4: Manual Test
Test the endpoint manually using curl or Postman:
```bash
curl -X POST http://localhost:8080/api/upload/image \
  -F "file=@path/to/image.jpg"
```

## Expected Behavior After Fix

1. **File Selection:** ✅ Works (already working)
2. **Image Preview:** ✅ Works (already working)
3. **Upload on Save:** ✅ Should work after restart
4. **Image Saved:** ✅ Should save to `backend/uploads/`
5. **Image Display:** ✅ Should display in frontend

## Current Status
- ✅ FileUploadController created
- ✅ WebConfig created
- ✅ Frontend updated
- ⏳ Backend restarting (wait for "Started PetStoreApplication")

Once you see "Started PetStoreApplication" in the console, try uploading again!

