# Step-by-Step: Fix OTP Error

## Current Problem
❌ Backend is NOT running
❌ Email not configured

## Fix in 3 Steps

### ✅ Step 1: Start Backend (DO THIS FIRST)

**I just started it for you!** Look for a new console window that opened.

**What to look for:**
- Window title: "Spring Boot Backend"
- You'll see: "Starting Spring Boot application..."
- Wait for: **"Started PetStoreApplication in X.XXX seconds"**

**If no window opened:**
- Go to: `C:\Final Year Project\backend`
- Double-click: `START_BACKEND.bat`
- Wait for it to start

**Verify it's running:**
- Open browser: `http://localhost:8080/api/products`
- Should show JSON (even if empty `[]`)

---

### ✅ Step 2: Configure Gmail Email (REQUIRED)

**Without this, OTP cannot be sent!**

#### 2.1 Get Gmail App Password

1. **Open:** https://myaccount.google.com/apppasswords
2. **Sign in** with: `sujanpun24@gmail.com`
3. **If asked for 2-Step Verification:**
   - Enable it first (required for app passwords)
   - Then come back to app passwords page
4. **Select:**
   - App: **Mail**
   - Device: **Other (Custom name)**
   - Type: **Pet Store**
5. **Click:** "Generate"
6. **Copy the 16-character password**
   - Looks like: `abcd efgh ijkl mnop`
   - **Remove spaces** when using it

#### 2.2 Update Configuration File

1. **Open:** `C:\Final Year Project\backend\src\main\resources\application.properties`
2. **Find these lines** (around line 35-36):
   ```properties
   spring.mail.username=your-email@gmail.com
   spring.mail.password=your-app-password
   ```
3. **Replace with:**
   ```properties
   spring.mail.username=sujanpun24@gmail.com
   spring.mail.password=abcdefghijklmnop
   ```
   - Replace `abcdefghijklmnop` with your actual app password (no spaces)
4. **Save the file** (Ctrl+S)

#### 2.3 Restart Backend

1. **Close the backend console window** (or press Ctrl+C)
2. **Start it again:**
   - Double-click: `backend/START_BACKEND.bat`
   - Wait for "Started PetStoreApplication"

---

### ✅ Step 3: Test Signup

1. **Go to:** `http://localhost:3000/login`
2. **Click:** "Sign Up" button
3. **Enter:**
   - Name: `sujan pun`
   - Email: `sujanpun24@gmail.com`
4. **Click:** "Send OTP"
5. **Check your Gmail inbox** for the OTP email
6. **Enter the OTP** and continue

---

## Troubleshooting

### Backend Won't Start
- Check if port 8080 is already in use
- Check MySQL is running
- Check database connection in `application.properties`

### Email Not Sending
- ✅ Verify app password is correct (no spaces)
- ✅ Verify email address in `application.properties`
- ✅ Check backend console for email errors
- ✅ Make sure 2-Step Verification is enabled on Gmail

### OTP Not Received
- Check spam folder
- Verify email address is correct
- Check Gmail account is accessible
- Try resending OTP

### Still Getting Error
1. **Check browser console (F12):**
   - Look for network errors
   - Check if request reaches backend

2. **Check backend console:**
   - Look for error messages
   - Check if email service is working

3. **Test backend directly:**
   - Open: `http://localhost:8080/api/products`
   - Should show JSON data

---

## Quick Checklist

- [ ] Backend is running (check `http://localhost:8080/api/products`)
- [ ] Gmail app password generated
- [ ] `application.properties` updated with email and password
- [ ] Backend restarted after config change
- [ ] Testing signup flow

---

## Current Status

✅ Backend restart initiated  
⏳ Waiting for backend to start  
⏳ Email configuration needed  

**Next:** Configure Gmail app password (Step 2) and restart backend!

