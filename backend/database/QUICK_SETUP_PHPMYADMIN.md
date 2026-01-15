# Quick Setup in phpMyAdmin

## Step-by-Step Instructions

### Step 1: Open phpMyAdmin
1. Go to: **http://localhost/phpmyadmin/**
2. You should see the phpMyAdmin interface

### Step 2: Create Database (if not exists)
1. Click on **"SQL"** tab at the top
2. Copy and paste this command:
   ```sql
   CREATE DATABASE IF NOT EXISTS petstore_db;
   ```
3. Click **"Go"** button
4. You should see a success message

### Step 3: Select the Database
1. In the left sidebar, click on **"petstore_db"** database
   - If you don't see it, refresh the page (F5)
2. The database should now be selected

### Step 4: Run the Schema Script
1. Click on the **"SQL"** tab at the top
2. Click **"Import files"** or just paste the SQL code
3. **Option A - Copy/Paste:**
   - Open the file: `backend/database/schema.sql`
   - Copy ALL the contents (Ctrl+A, Ctrl+C)
   - Paste into the SQL text area in phpMyAdmin
   - Click **"Go"** button

4. **Option B - Import File:**
   - Click **"Import"** tab
   - Click **"Choose File"**
   - Navigate to: `C:\Final Year Project\backend\database\schema.sql`
   - Click **"Go"** button

### Step 5: Verify Tables Created
1. After running the script, you should see success messages
2. In the left sidebar under "petstore_db", you should see:
   - ✅ products
   - ✅ users
   - ✅ admin_users
   - ✅ orders
   - ✅ order_items
   - ✅ cart
   - ✅ feedback
   - ✅ categories

### Step 6: (Optional) Insert Sample Data
1. Click on **"SQL"** tab again
2. Open file: `backend/database/insert_sample_data.sql`
3. Copy ALL contents and paste into SQL area
4. Click **"Go"**

## Troubleshooting

**If you get errors:**
- Make sure you selected the "petstore_db" database first
- Check that MySQL/MariaDB is running
- Try running the SQL in smaller chunks if it's too large

**If database doesn't exist:**
- Run: `CREATE DATABASE petstore_db;` first
- Then select it and run the schema.sql

