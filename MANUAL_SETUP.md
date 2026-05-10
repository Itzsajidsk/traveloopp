# 📋 Manual Database Setup Guide

Perfect! I see you've configured your `.env` file with the MySQL password "root". Now let's set up the database.

## Method 1: Using MySQL Workbench (Recommended)

1. **Open MySQL Workbench**
2. **Connect to your MySQL server** (localhost, user: root, password: root)
3. **Run these commands in the query editor**:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the database
USE traveloopp;

-- Copy and paste the entire contents of database/schema.sql here
-- (Or use File > Import > SQL Script)
```

## Method 2: Using MySQL Command Line

1. **Open Command Prompt** (not PowerShell)
2. **Navigate to MySQL bin directory** (usually):
   ```
   cd "C:\Program Files\MySQL\MySQL Server 8.0\bin"
   ```
3. **Run these commands**:
   ```cmd
   mysql -u root -proot
   ```

4. **In MySQL shell, run**:
   ```sql
   CREATE DATABASE IF NOT EXISTS traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE traveloopp;
   SOURCE C:/Users/sajid/OneDrive/Documents/Traveloopp/interactive-showcase/database/schema.sql;
   ```

## Method 3: Using the Batch Script

1. **Open Command Prompt** as Administrator
2. **Navigate to project directory**:
   ```
   cd C:\Users\sajid\OneDrive\Documents\Traveloopp\interactive-showcase
   ```
3. **Run the setup script**:
   ```
   setup-database.bat
   ```

## Method 4: Using phpMyAdmin (if installed)

1. **Open phpMyAdmin** in your browser
2. **Click "New"** to create database
3. **Name it**: `traveloopp`
4. **Collation**: `utf8mb4_unicode_ci`
5. **Click "Create"**
6. **Select the database**
7. **Click "Import"**
8. **Choose file**: `database/schema.sql`
9. **Click "Go"**

## ✅ Verify Setup

After setup, run this to verify:
```sql
USE traveloopp;
SHOW TABLES;
SELECT COUNT(*) FROM cities;
SELECT COUNT(*) FROM activity_templates;
SELECT COUNT(*) FROM budget_categories;
```

You should see:
- 8+ tables created
- Cities count: 8
- Activities count: 27
- Budget categories: 6

## 🚀 Start Testing

Once database is set up:

1. **Server is already running**: http://localhost:8080
2. **Test signup**: http://localhost:8080/signup
3. **Test login**: http://localhost:8080/login
4. **Browse cities**: http://localhost:8080/cities
5. **Create trip**: http://localhost:8080/trips/new

## 🔧 Troubleshooting

**"Access denied" error**:
- Check MySQL password in `.env` file
- Ensure MySQL service is running

**"Database doesn't exist" error**:
- Run the database creation commands first
- Verify schema import completed successfully

**Connection timeout**:
- Check if MySQL server is running
- Verify host and port settings

## 🎯 Success Indicators

Your setup is successful when:
- ✅ Database tables are created
- ✅ Sample data is imported
- ✅ App loads without database errors
- ✅ Signup/login forms work
- ✅ City search returns results

Your Traveloopp app will be fully functional! 🏆️
