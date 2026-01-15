# Database Setup Instructions

## Prerequisites
- MySQL 8.0 or higher installed
- MySQL server running on localhost
- Access to MySQL root user or a user with CREATE DATABASE privileges

## Quick Setup

### Option 1: Using MySQL Command Line

1. **Open MySQL Command Line Client** or Terminal/PowerShell

2. **Login to MySQL:**
   ```bash
   mysql -u root -p
   ```
   Enter your MySQL root password when prompted.

3. **Run the schema file:**
   ```bash
   source C:/Final Year Project/backend/database/schema.sql
   ```
   
   Or if you're in the database directory:
   ```bash
   source schema.sql
   ```

### Option 2: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. Go to **File → Open SQL Script**
4. Navigate to: `C:\Final Year Project\backend\database\schema.sql`
5. Click **Execute** (or press F5)

### Option 3: Using phpMyAdmin

1. Open phpMyAdmin in your browser (usually `http://localhost/phpmyadmin`)
2. Click on **SQL** tab
3. Copy and paste the contents of `schema.sql`
4. Click **Go**

## Verify Installation

After running the script, verify the tables were created:

```sql
USE petstore_db;
SHOW TABLES;
```

You should see:
- products
- users
- admin_users
- orders
- order_items
- cart
- feedback
- categories

## Database Connection Details

Update these in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/petstore_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
```

## Default Admin Credentials

- **Username:** admin
- **Password:** admin123
- **Email:** admin@petstore.com

⚠️ **Important:** Change the admin password in production!

## Tables Created

1. **products** - Store all product information
2. **users** - Customer accounts
3. **admin_users** - Admin panel users
4. **orders** - Order headers
5. **order_items** - Individual items in each order
6. **cart** - Shopping cart persistence
7. **feedback** - Customer feedback from About Us page
8. **categories** - Product categories

## Additional Features

- **Views:** `order_summary` - Pre-built query for order information
- **Stored Procedures:**
  - `GetLowStockProducts(threshold)` - Get products below stock threshold
  - `GetSalesByCategory()` - Get sales statistics by category
- **Triggers:** Automatic stock update when orders are completed

## Troubleshooting

### Error: Access Denied
- Make sure you're using the correct MySQL username and password
- Ensure the user has CREATE DATABASE privileges

### Error: Database already exists
- The script uses `CREATE DATABASE IF NOT EXISTS`, so it's safe to run multiple times
- If you want to start fresh, drop the database first:
  ```sql
  DROP DATABASE IF EXISTS petstore_db;
  ```

### Error: Table already exists
- The script uses `CREATE TABLE IF NOT EXISTS`, so it's safe to run multiple times
- Tables will not be overwritten

## Next Steps

1. Run the schema.sql file
2. Update application.properties with your MySQL credentials
3. Start your Spring Boot application
4. The DataInitializer will populate products automatically

