# Quick Gmail Email Setup - 3 Steps

## ⚠️ IMPORTANT: You need 2-Step Verification enabled first!

If you don't have 2-Step Verification enabled:
1. Go to: https://myaccount.google.com/security
2. Enable "2-Step Verification"
3. Then continue below

## Step 1: Get Gmail App Password

1. Go to: **https://myaccount.google.com/apppasswords**
2. Sign in if needed
3. Select:
   - **App**: Mail
   - **Device**: Other (Custom name)
   - **Name**: Pet Store Backend
4. Click **Generate**
5. **Copy the 16-character password** (it looks like: `abcd efgh ijkl mnop`)
   - Remove all spaces when using it: `abcdefghijklmnop`

## Step 2: Update application.properties

Open: `backend/src/main/resources/application.properties`

Find these lines (around line 35-36):
```properties
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
```

Replace with YOUR actual values:
```properties
spring.mail.username=YOUR_ACTUAL_EMAIL@gmail.com
spring.mail.password=YOUR_16_CHAR_APP_PASSWORD
```

**Example:**
```properties
spring.mail.username=myemail@gmail.com
spring.mail.password=abcdefghijklmnop
```

## Step 3: Restart Backend

1. **Stop** the backend server (Ctrl+C in the terminal)
2. **Start** it again
3. Try sending OTP again

## ✅ Test It

1. Go to signup page
2. Enter email: `sujanpun24@gmail.com` (or any email)
3. Click "Send OTP"
4. Check the inbox of the email you entered
5. You should receive the OTP!

---

**Note:** The OTP will be sent TO the email address the user enters (like `sujanpun24@gmail.com`), not to your Gmail. Your Gmail is just used as the sender.

