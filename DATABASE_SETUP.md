# Database Setup Guide

## Quick Start

### Step 1: Access MySQL

**Option A: MySQL Command Line**
```bash
mysql -u root -p
```
Enter your MySQL root password.

**Option B: MySQL Workbench**
- Open MySQL Workbench
- Connect to your local MySQL server

**Option C: phpMyAdmin**
- Open browser: `http://localhost/phpmyadmin`
- Login with your MySQL credentials

### Step 2: Run the Schema Script

**Using MySQL Command Line:**
```sql
source C:/Final Year Project/backend/database/schema.sql
```

**Using MySQL Workbench:**
1. File → Open SQL Script
2. Select: `backend/database/schema.sql`
3. Click Execute (F5)

**Using phpMyAdmin:**
1. Click on "SQL" tab
2. Copy contents of `schema.sql`
3. Paste and click "Go"

### Step 3: (Optional) Insert Sample Data

Run the sample data script:
```sql
source C:/Final Year Project/backend/database/insert_sample_data.sql
```

## Database Connection

### Localhost MySQL Connection Details

- **Host:** localhost
- **Port:** 3306
- **Database:** petstore_db
- **Username:** root (or your MySQL username)
- **Password:** (your MySQL password)

### Update Application Properties

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/petstore_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

## Database Tables Created

1. ✅ **products** - Product catalog
2. ✅ **users** - Customer accounts
3. ✅ **admin_users** - Admin panel users
4. ✅ **orders** - Order information
5. ✅ **order_items** - Order line items
6. ✅ **cart** - Shopping cart
7. ✅ **feedback** - Customer feedback
8. ✅ **categories** - Product categories

## Default Admin Account

- **Username:** admin
- **Password:** admin123
- **Email:** admin@petstore.com

⚠️ **Change this password in production!**

## Verify Installation

Run this SQL to verify:
```sql
USE petstore_db;
SHOW TABLES;
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM users;
```

## Access Your Database

### MySQL Command Line
```bash
mysql -u root -p petstore_db
```

### MySQL Workbench
- Connect to: `localhost:3306`
- Database: `petstore_db`

### phpMyAdmin
- URL: `http://localhost/phpmyadmin`
- Select database: `petstore_db`

## Troubleshooting

### Can't connect to MySQL
- Make sure MySQL service is running
- Check if port 3306 is open
- Verify username and password

### Database already exists
- The script uses `IF NOT EXISTS`, so it's safe to run multiple times
- To start fresh: `DROP DATABASE petstore_db;` then run schema.sql again

### Permission denied
- Make sure your MySQL user has CREATE DATABASE privileges
- Try using root user or grant privileges:
  ```sql
  GRANT ALL PRIVILEGES ON petstore_db.* TO 'your_user'@'localhost';
  ```

## Next Steps

1. ✅ Run schema.sql
2. ✅ (Optional) Run insert_sample_data.sql
3. ✅ Update application.properties
4. ✅ Start Spring Boot application
5. ✅ Access admin panel at: `http://localhost:3000/admin/login`

