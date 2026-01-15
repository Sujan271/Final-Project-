# Quick Fix: OTP Error

## The Error
"Failed to send OTP. Please try again."

## Immediate Steps

### Step 1: Check Backend Status
Open browser and go to: `http://localhost:8080/api/products`

**If you see JSON data (even empty `[]`):**
- ✅ Backend is running
- Go to Step 2

**If you see "This site can't be reached" or error:**
- ❌ Backend is NOT running
- **Fix:** Double-click `backend/START_BACKEND.bat`
- Wait for "Started PetStoreApplication"
- Then go to Step 2

### Step 2: Configure Gmail (REQUIRED)

**You MUST configure Gmail before OTP will work!**

1. **Get Gmail App Password:**
   - Open: https://myaccount.google.com/apppasswords
   - Sign in with: `sujanpun24@gmail.com`
   - Click "Select app" → Choose "Mail"
   - Click "Select device" → Choose "Other (Custom name)"
   - Type: "Pet Store"
   - Click "Generate"
   - **Copy the 16-character password** (looks like: `abcd efgh ijkl mnop`)

2. **Update Configuration:**
   - Open: `backend/src/main/resources/application.properties`
   - Find these lines:
     ```properties
     spring.mail.username=your-email@gmail.com
     spring.mail.password=your-app-password
     ```
   - Replace with:
     ```properties
     spring.mail.username=sujanpun24@gmail.com
     spring.mail.password=abcd efgh ijkl mnop
     ```
   - **Important:** Remove spaces from the app password if any
   - Save the file

3. **Restart Backend:**
   - Stop the backend (close the console window or press Ctrl+C)
   - Double-click `backend/START_BACKEND.bat` again
   - Wait for "Started PetStoreApplication"

### Step 3: Test Again
1. Go to: `http://localhost:3000/login`
2. Click "Sign Up"
3. Enter:
   - Name: `sujan pun`
   - Email: `sujanpun24@gmail.com`
4. Click "Send OTP"
5. Check your Gmail inbox for the OTP

## Still Not Working?

### Check Browser Console (F12)
Look for errors like:
- `Network Error` → Backend not running
- `404 Not Found` → Backend not running or endpoint wrong
- `500 Internal Server Error` → Email configuration issue

### Check Backend Console
Look for errors like:
- `Authentication failed` → Wrong app password
- `Connection refused` → Network/firewall issue
- `Email not configured` → application.properties not updated

## Common Issues

### Issue 1: "Backend not running"
**Solution:** Start backend using `backend/START_BACKEND.bat`

### Issue 2: "Email not configured"
**Solution:** Update `application.properties` with Gmail app password

### Issue 3: "Authentication failed"
**Solution:** 
- Make sure you're using App Password, not regular password
- Remove spaces from app password
- Regenerate app password if needed

### Issue 4: "OTP sent but not received"
**Solution:**
- Check spam folder
- Verify email address is correct
- Check Gmail account settings

## Test Backend Directly

Open browser and test:
```
http://localhost:8080/api/users/signup/request-otp
```

Or use this in browser console (F12):
```javascript
fetch('http://localhost:8080/api/users/signup/request-otp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'sujanpun24@gmail.com', name: 'sujan pun' })
})
.then(r => r.json())
.then(console.log)
.catch(console.error)
```

## Summary

1. ✅ Backend must be running
2. ✅ Gmail app password must be configured
3. ✅ application.properties must be updated
4. ✅ Backend must be restarted after config change

**Most likely issue:** Email not configured. Follow Step 2 above!

