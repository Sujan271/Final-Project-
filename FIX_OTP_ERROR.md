# Fix: "Failed to send OTP" Error

## Problem
Getting error: "Failed to send OTP. Please try again."

## Possible Causes

### 1. Backend Not Running ⚠️ (Most Common)
The backend server is not running on port 8080.

**Solution:**
1. Check if backend is running:
   - Open: `http://localhost:8080/api/products`
   - Should show JSON data (or empty array)

2. If not running, start it:
   ```bash
   cd backend
   START_BACKEND.bat
   ```

3. Wait for: "Started PetStoreApplication in X.XXX seconds"

### 2. Email Not Configured ⚠️
Gmail credentials are not set up in `application.properties`.

**Current Status:**
```properties
spring.mail.username=your-email@gmail.com  ← Needs to be changed
spring.mail.password=your-app-password     ← Needs to be changed
```

**Solution:**

#### Step 1: Get Gmail App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Sign in with your Gmail account
3. Select "Mail" and "Other (Custom name)"
4. Enter: "Pet Store App"
5. Click "Generate"
6. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)

#### Step 2: Update application.properties
Edit: `backend/src/main/resources/application.properties`

Replace:
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

With:
```properties
spring.mail.username=sujanpun24@gmail.com
spring.mail.password=your-16-char-app-password-here
```

**Important:** 
- Use the 16-character app password (remove spaces if any)
- NOT your regular Gmail password
- App password is required for Gmail SMTP

#### Step 3: Restart Backend
After updating email config, restart the backend:
```bash
cd backend
START_BACKEND.bat
```

### 3. Database Table Missing
The `otp_verifications` table might not exist.

**Solution:**
Run this SQL in your MySQL database:
```sql
USE petstore_db;

CREATE TABLE IF NOT EXISTS otp_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_email_otp (email, otp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 4. CORS Issues
Frontend can't reach backend.

**Check:**
- Backend is running on `http://localhost:8080`
- Frontend is running on `http://localhost:3000`
- CORS is configured in `application.properties`

## Quick Fix Steps

1. **Start Backend:**
   ```bash
   cd backend
   START_BACKEND.bat
   ```

2. **Configure Email:**
   - Get Gmail app password
   - Update `application.properties`
   - Restart backend

3. **Test:**
   - Go to: `http://localhost:3000/login`
   - Click "Sign Up"
   - Enter name and email
   - Click "Send OTP"
   - Check email for OTP

## Testing Backend Endpoint

Test if backend is working:
```bash
# In browser or Postman
POST http://localhost:8080/api/users/signup/request-otp
Content-Type: application/json

{
  "email": "test@example.com",
  "name": "Test User"
}
```

**Expected Response:**
```json
{
  "message": "OTP sent to your email",
  "email": "test@example.com"
}
```

## Common Error Messages

### "Failed to send OTP: Email not configured"
→ Update `application.properties` with Gmail credentials

### "Failed to send OTP: Authentication failed"
→ Wrong app password or email address

### "Failed to send OTP: Connection refused"
→ Backend not running or network issue

### "Failed to send OTP: Failed to send email"
→ Check backend console for detailed error

## Next Steps

1. ✅ Start backend
2. ✅ Configure Gmail app password
3. ✅ Update application.properties
4. ✅ Restart backend
5. ✅ Test signup flow

The backend is restarting now. Once it's running, configure your Gmail app password and try again!

