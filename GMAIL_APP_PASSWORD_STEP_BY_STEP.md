# Step-by-Step Guide: Getting Gmail App Password

## Prerequisites: Enable 2-Step Verification First

**Before you can create an App Password, you MUST have 2-Step Verification enabled.**

### Check if 2-Step Verification is Enabled:
1. Go to: https://myaccount.google.com/security
2. Look for "2-Step Verification" section
3. If it says "Off" or "Not set up", you need to enable it first (see below)

### Enable 2-Step Verification (if not enabled):
1. Go to: https://myaccount.google.com/security
2. Click on **"2-Step Verification"**
3. Click **"Get Started"**
4. Follow the prompts:
   - Enter your password
   - Add your phone number
   - Verify with a code sent to your phone
   - Click **"Turn On"**
5. Once enabled, you can proceed to create App Password

---

## Step 1: Open App Passwords Page

1. **Open your web browser** (Chrome, Firefox, Edge, etc.)
2. **Go to this URL**: https://myaccount.google.com/apppasswords
   - You can also type it in the address bar
   - Or search "Google App Passwords" in Google

3. **Sign in** if you're not already signed in:
   - Enter your Gmail address
   - Enter your password
   - Complete 2-Step Verification if prompted

---

## Step 2: Navigate to App Passwords

After signing in, you should see the **"App passwords"** page.

**If you don't see "App passwords" option:**
- Make sure 2-Step Verification is enabled (see Prerequisites above)
- The option only appears after 2-Step Verification is turned on

---

## Step 3: Select App Type

On the App passwords page, you'll see a form with dropdown menus:

1. **First Dropdown - "Select app":**
   - Click the dropdown
   - Scroll down and select **"Mail"**
   - (This tells Google you want a password for email sending)

2. **Second Dropdown - "Select device":**
   - Click the dropdown
   - Scroll down and select **"Other (Custom name)"**
   - (This allows you to name it yourself)

---

## Step 4: Enter Custom Name

After selecting "Other (Custom name)", a text box will appear:

1. **Click in the text box**
2. **Type**: `Pet Store Backend`
   - You can use any name you want, but this helps you remember what it's for
3. **Click "Generate"** button (usually blue, at the bottom)

---

## Step 5: Copy the App Password

After clicking "Generate", Google will show you a **16-character password**:

**What it looks like:**
```
abcd efgh ijkl mnop
```
(It will have spaces between groups of 4 characters)

**What to do:**
1. **Click the "Copy" button** (if available) OR
2. **Select all the text** (Ctrl+A or click and drag)
3. **Copy it** (Ctrl+C)
4. **IMPORTANT**: When you paste it in `application.properties`, **remove all spaces**
   - Original: `abcd efgh ijkl mnop`
   - Use this: `abcdefghijklmnop` (no spaces)

**Example:**
- If Google shows: `wxyz abcd efgh ijkl`
- Use in application.properties: `wxyzabcdefghijkl`

---

## Step 6: Save It Securely

⚠️ **Important**: You can only see this password ONCE. If you lose it, you'll need to generate a new one.

**Options:**
1. **Paste it directly** into `application.properties` (recommended)
2. **Save it in a secure note** (password manager, encrypted file, etc.)
3. **Write it down temporarily** until you've added it to the config file

---

## Step 7: Update application.properties

1. **Open** the file: `backend/src/main/resources/application.properties`
2. **Find** these lines (around line 35-36):
   ```properties
   spring.mail.username=your-email@gmail.com
   spring.mail.password=your-app-password
   ```

3. **Replace** with your actual values:
   ```properties
   spring.mail.username=YOUR_ACTUAL_GMAIL@gmail.com
   spring.mail.password=YOUR_16_CHAR_PASSWORD_NO_SPACES
   ```

**Example:**
```properties
spring.mail.username=myemail@gmail.com
spring.mail.password=wxyzabcdefghijkl
```

4. **Save** the file (Ctrl+S)

---

## Step 8: Restart Backend

1. **Stop** the backend server:
   - If running in terminal: Press `Ctrl+C`
   - If running in IDE: Stop the application

2. **Start** it again:
   - Run your backend startup script
   - Or start from your IDE

3. **Check the console** for any errors

---

## Step 9: Test It

1. **Go to** your frontend signup page
2. **Enter** an email address (like `sujanpun24@gmail.com`)
3. **Click** "Send OTP"
4. **Check** the email inbox of the address you entered
5. **You should receive** an OTP email!

---

## Troubleshooting

### "App passwords" option not showing?
- **Solution**: Enable 2-Step Verification first (see Prerequisites)

### "Generate" button is grayed out?
- **Solution**: Make sure you selected both "Mail" and "Other (Custom name)"

### Password not working?
- **Check**: Did you remove all spaces from the password?
- **Check**: Did you use the App Password (not your regular Gmail password)?
- **Check**: Did you restart the backend after updating application.properties?

### Still getting "Email not configured" error?
- **Check**: Is the username your full Gmail address (with @gmail.com)?
- **Check**: Is the password exactly 16 characters (no spaces)?
- **Check**: Did you save the application.properties file?
- **Check**: Did you restart the backend?

---

## Visual Guide (What You'll See)

### On the App Passwords Page:

```
┌─────────────────────────────────────────┐
│  App passwords                          │
├─────────────────────────────────────────┤
│                                         │
│  Select app: [Mail ▼]                  │
│  Select device: [Other (Custom name) ▼]│
│  Custom name: [Pet Store Backend     ]  │
│                                         │
│              [Generate]                 │
│                                         │
└─────────────────────────────────────────┘
```

### After Generating:

```
┌─────────────────────────────────────────┐
│  Your app password                      │
├─────────────────────────────────────────┤
│                                         │
│  abcd efgh ijkl mnop                   │
│                                         │
│  [Copy]                                 │
│                                         │
│  ⚠️ You won't be able to see this      │
│     password again.                     │
│                                         │
└─────────────────────────────────────────┘
```

---

## Quick Checklist

- [ ] 2-Step Verification is enabled
- [ ] Went to https://myaccount.google.com/apppasswords
- [ ] Selected "Mail" as app
- [ ] Selected "Other (Custom name)" as device
- [ ] Entered "Pet Store Backend" as name
- [ ] Clicked "Generate"
- [ ] Copied the 16-character password
- [ ] Removed all spaces from password
- [ ] Updated application.properties with Gmail and password
- [ ] Saved application.properties
- [ ] Restarted backend server
- [ ] Tested OTP sending

---

**Need more help?** Check the backend console logs for specific error messages!

