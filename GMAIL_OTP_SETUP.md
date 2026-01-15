# Gmail OTP Email Setup Guide

This guide will help you configure Gmail to send OTP emails to users during signup.

## Step 1: Enable 2-Step Verification on Your Gmail Account

1. Go to your Google Account: https://myaccount.google.com/
2. Click on **Security** in the left sidebar
3. Under "Signing in to Google", find **2-Step Verification**
4. Click on it and follow the prompts to enable it
5. You'll need to verify your phone number

## Step 2: Generate an App Password

1. After enabling 2-Step Verification, go back to **Security**
2. Under "Signing in to Google", you'll now see **App passwords**
3. Click on **App passwords**
4. You may need to sign in again
5. Select **Mail** as the app
6. Select **Other (Custom name)** as the device
7. Enter a name like "Pet Store Backend"
8. Click **Generate**
9. **Copy the 16-character password** (it will look like: `abcd efgh ijkl mnop`)
   - Remove spaces when using it (so: `abcdefghijklmnop`)

## Step 3: Update application.properties

Open `backend/src/main/resources/application.properties` and update:

```properties
# Email Configuration (Gmail)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=YOUR_GMAIL_ADDRESS@gmail.com
spring.mail.password=YOUR_16_CHARACTER_APP_PASSWORD
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
```

**Important:**
- Replace `YOUR_GMAIL_ADDRESS@gmail.com` with your actual Gmail address
- Replace `YOUR_16_CHARACTER_APP_PASSWORD` with the app password you generated (without spaces)
- Do NOT use your regular Gmail password - it won't work!

## Step 4: Restart the Backend

After updating `application.properties`:
1. Stop the backend server (if running)
2. Restart it
3. The email service will now be configured

## Step 5: Test the OTP System

1. Go to the signup page
2. Enter a valid email address (can be any email, not just Gmail)
3. Click "Send OTP"
4. Check the email inbox of the address you entered
5. You should receive an OTP email from your Gmail account

## Troubleshooting

### Error: "Email authentication failed"
- Make sure you're using the **App Password**, not your regular Gmail password
- Verify 2-Step Verification is enabled
- Try generating a new App Password

### Error: "Email not configured"
- Check that `spring.mail.username` and `spring.mail.password` are set in `application.properties`
- Make sure you restarted the backend after updating the file

### Error: "Failed to send email"
- Check your internet connection
- Verify the recipient email address is valid
- Check Gmail's security settings - sometimes Google blocks sign-ins from "less secure apps"
- Try generating a new App Password

### OTP not received
- Check spam/junk folder
- Wait a few seconds (email delivery can take 10-30 seconds)
- Verify the email address is correct
- Check backend console logs for error messages

## How It Works

1. User enters their email during signup
2. Backend generates a 6-digit OTP
3. Backend sends the OTP to the **user's email address** (the one they entered)
4. User receives email with OTP
5. User enters OTP to verify
6. Account is created

The OTP is sent **to the user's email** (the email they entered during signup), not to your Gmail account. Your Gmail account is only used as the **sender** email.

