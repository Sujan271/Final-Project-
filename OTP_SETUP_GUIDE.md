# OTP Email Verification Setup Guide

## Overview
The signup process now requires OTP (One-Time Password) email verification:
1. User enters name and email → OTP sent to email
2. User enters OTP → OTP verified
3. User sets password → Account created

## Backend Setup

### 1. Database Setup
Run the OTP table creation script:
```sql
-- In phpMyAdmin or MySQL command line
source backend/database/otp_table.sql
```

Or manually run:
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

ALTER TABLE users 
ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE;
```

### 2. Email Configuration (Gmail)

#### Step 1: Enable 2-Step Verification
1. Go to: https://myaccount.google.com/security
2. Enable "2-Step Verification"

#### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Enter "Pet Store App"
4. Click "Generate"
5. Copy the 16-character password

#### Step 3: Update application.properties
Edit `backend/src/main/resources/application.properties`:

```properties
# Email Configuration (Gmail)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-16-char-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
```

**Replace:**
- `your-email@gmail.com` with your Gmail address
- `your-16-char-app-password` with the app password you generated

### 3. Restart Backend
After configuring email, restart the Spring Boot backend:
```bash
cd backend
START_BACKEND.bat
```

## Frontend Setup

The frontend is already updated! The Login page now has:
- **Step 1:** Name and Email → Send OTP
- **Step 2:** Enter OTP → Verify
- **Step 3:** Set Password → Create Account

## Testing

### 1. Test Signup Flow
1. Go to: `http://localhost:3000/login`
2. Click "Sign Up" or navigate from navbar
3. Enter name and email
4. Click "Send OTP"
5. Check your email for OTP
6. Enter OTP and click "Verify OTP"
7. Enter password and confirm
8. Click "Create Account"

### 2. Verify in Database
```sql
USE petstore_db;

-- Check users
SELECT * FROM users WHERE email = 'test@example.com';

-- Check OTP records
SELECT * FROM otp_verifications WHERE email = 'test@example.com';
```

## API Endpoints

### 1. Request OTP
```
POST /api/users/signup/request-otp
Body: { "email": "user@example.com", "name": "John Doe" }
Response: { "message": "OTP sent to your email", "email": "user@example.com" }
```

### 2. Verify OTP
```
POST /api/users/signup/verify-otp
Body: { "email": "user@example.com", "otp": "123456" }
Response: { "message": "OTP verified successfully", "verified": "true" }
```

### 3. Set Password (Create Account)
```
POST /api/users/signup/set-password
Body: { "email": "user@example.com", "name": "John Doe", "password": "password123" }
Response: { "message": "Account created successfully", "user": {...} }
```

## Troubleshooting

### Email Not Sending
1. **Check Gmail App Password:**
   - Make sure you're using the 16-character app password, not your regular Gmail password
   - App passwords are generated from: https://myaccount.google.com/apppasswords

2. **Check application.properties:**
   - Verify `spring.mail.username` is your full Gmail address
   - Verify `spring.mail.password` is the app password (no spaces)

3. **Check Backend Logs:**
   - Look for email sending errors in the Spring Boot console
   - Common errors:
     - "Authentication failed" → Wrong app password
     - "Connection refused" → Check internet/firewall

### OTP Not Working
1. **Check OTP Expiry:**
   - OTP expires in 10 minutes
   - Request a new OTP if expired

2. **Check Database:**
   - Verify OTP is saved in `otp_verifications` table
   - Check `expires_at` timestamp

3. **Check Email:**
   - OTP is sent to the email address entered
   - Check spam folder
   - Verify email address is correct

### Alternative Email Providers

For other email providers, update `application.properties`:

**Outlook/Hotmail:**
```properties
spring.mail.host=smtp-mail.outlook.com
spring.mail.port=587
```

**Yahoo:**
```properties
spring.mail.host=smtp.mail.yahoo.com
spring.mail.port=587
```

## Security Notes

- OTPs expire in 10 minutes
- OTPs are 6-digit random numbers
- Each OTP can only be used once
- Passwords are hashed using BCrypt
- Email verification is required before account creation

## Next Steps

After setup:
1. ✅ Configure Gmail app password
2. ✅ Update application.properties
3. ✅ Run database migration
4. ✅ Restart backend
5. ✅ Test signup flow

Your OTP email verification system is ready! 🎉

