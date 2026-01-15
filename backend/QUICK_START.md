# Quick Start - Spring Boot Backend

## The Problem
You're getting "Failed to save product" error because the **backend server is not running**.

## Solution: Start the Backend

### Option 1: Double-Click the Batch File (Easiest)
1. Navigate to: `C:\Final Year Project\backend`
2. Double-click: **`START_BACKEND.bat`**
3. Wait for it to start (may take 2-5 minutes first time)
4. You'll see: "Started PetStoreApplication"

### Option 2: Use IntelliJ IDEA (Recommended)
1. Open IntelliJ IDEA
2. File → Open → Select `backend` folder
3. Wait for Maven to download dependencies
4. Find: `src/main/java/com/petstore/PetStoreApplication.java`
5. Right-click → **Run 'PetStoreApplication'**

### Option 3: Command Line (If Maven is installed)
```bash
cd backend
mvn spring-boot:run
```

## How to Know It's Running

✅ **Success indicators:**
- You see: "Started PetStoreApplication in X.XXX seconds"
- Open browser: `http://localhost:8080/api/products` - should show JSON data
- No errors in the console

❌ **If you see errors:**
- Database connection error → Check MySQL is running
- Port 8080 already in use → Change port in `application.properties`
- Maven not found → Use IntelliJ or install Maven

## After Backend Starts

1. **Test the API:**
   - Open: `http://localhost:8080/api/products`
   - Should show JSON array (empty `[]` if no products)

2. **Try adding product again:**
   - Go to admin panel
   - Add product
   - Should work now! ✅

## Database Connection

Make sure:
- MySQL is running
- Database `petstore_db` exists
- Credentials in `application.properties` are correct:
  ```properties
  spring.datasource.username=root
  spring.datasource.password=root
  ```

## Need Help?

Check the console output for specific error messages!

