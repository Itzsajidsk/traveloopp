# 🚀 Next Steps: Database Setup & Testing

## Step 1: Set Up MySQL Database

### 1.1 Create Database
```sql
-- Open MySQL Command Line or GUI Tool
CREATE DATABASE traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE traveloopp;
```

### 1.2 Run Complete Schema
Execute the complete schema file:

**Option A: Command Line**
```bash
mysql -u root -p traveloopp < database/schema.sql
```

**Option B: Copy-Paste**
- Copy contents of `database/schema.sql`
- Paste into your MySQL tool and execute

### 1.3 Verify Setup
Check that all tables were created:
```sql
SHOW TABLES;
SELECT COUNT(*) FROM cities;
SELECT COUNT(*) FROM activity_templates;
SELECT COUNT(*) FROM budget_categories;
```

## Step 2: Configure Environment

### 2.1 Create .env file
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

### 2.2 Update .env with your credentials
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=traveloopp
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
VITE_API_URL=http://localhost:8080
```

## Step 3: Test Complete Application

### 3.1 Start Development Server
```bash
npm run dev
```

### 3.2 Test Authentication Flow
1. **Go to**: http://localhost:8080/signup
2. **Create account** with email/password
3. **Verify login** at: http://localhost:8080/login
4. **Check dashboard** redirects work

### 3.3 Test Core Features
1. **City Search**: http://localhost:8080/cities
   - Try searching for "Kyoto"
   - Filter by region "Asia"
   - Test "Add to Trip" buttons

2. **Activity Search**: http://localhost:8080/activities
   - Search for "Culture" activities
   - Test cost and duration filters

3. **Trip Creation**: http://localhost:8080/trips/new
   - Create a new trip
   - Fill all fields and submit
   - Verify it appears in dashboard

4. **Budget & Packing**: These need trip IDs first
   - Create a trip, then test budget/packing features

## Step 4: Database Verification

### 4.1 Check Data Persistence
```sql
-- Verify users were created
SELECT * FROM users;

-- Check trips and related data
SELECT t.*, s.*, a.* 
FROM trips t
LEFT JOIN stops s ON t.id = s.trip_id
LEFT JOIN activities a ON s.id = a.stop_id;
```

## Step 5: Common Issues & Solutions

### 5.1 Connection Issues
**Problem**: "Connection refused" or "Access denied"
**Solution**: 
- Check MySQL is running: `mysqladmin status`
- Verify credentials in `.env`
- Check user permissions: `GRANT ALL PRIVILEGES ON traveloopp.* TO 'root'@'localhost';`

### 5.2 API Issues
**Problem**: 404 or 500 errors
**Solution**:
- Check browser network tab for API calls
- Verify JWT_SECRET is set
- Check database tables exist

### 5.3 CORS Issues (if using external API calls)
**Problem**: Cross-origin errors
**Solution**: Add to Vite config if needed

## 🎯 Success Criteria

Your application is fully working when:

✅ **Authentication**: Can signup, login, and access protected pages  
✅ **Database**: All tables created with sample data  
✅ **Search**: Cities and activities load from database  
✅ **Trips**: Can create and view trips  
✅ **Budget**: Categories and breakdowns work  
✅ **Packing**: Full CRUD operations on packing lists  
✅ **UI**: All pages load without errors  
✅ **Navigation**: Routing works correctly  

## 🚀 Ready for Hackathon!

Once you complete these steps, you'll have:
- Complete travel planning application
- Real MySQL database integration
- Full CRUD functionality
- Beautiful, responsive UI
- Authentication system
- Search and filtering capabilities

**Your Traveloopp app will be ready to impress!** 🏆️
