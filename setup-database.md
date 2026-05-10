# Database Setup Instructions

## Prerequisites
- MySQL 8.0+ installed and running
- Access to MySQL command line or GUI tool (MySQL Workbench, phpMyAdmin, etc.)

## Setup Steps

### 1. Create Database
```sql
CREATE DATABASE traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE traveloopp;
```

### 2. Run Schema
Execute the complete schema file:
```bash
mysql -u root -p traveloopp < database/schema.sql
```

Or copy-paste the contents of `database/schema.sql` into your MySQL tool.

### 3. Configure Environment
Copy `.env.example` to `.env` and configure:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=traveloopp
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## Features Implemented

### ✅ City Search
- **API**: `GET /api/cities/search`
- **Filters**: region, country, cost_index, popularity, search term
- **Sample**: `/api/cities/search?region=Europe&max_cost_index=3`

### ✅ Activity Search  
- **API**: `GET /api/activities/search`
- **Filters**: city_id, type, max_cost, min_rating, duration, popular, search
- **Sample**: `/api/activities/search?city_id=c1&type=Culture&popular=true`

### ✅ Trip Budget & Cost Breakdown
- **APIs**: 
  - `GET /api/budget/categories` - Get all categories
  - `GET /api/budget/trip/{tripId}` - Get trip budget breakdown
  - `POST /api/budget/trip/{tripId}` - Update budget category
- **Categories**: Transport, Accommodation, Activities, Food & Dining, Shopping, Emergency
- **Features**: Estimated vs actual costs, totals, visual data with colors/icons

### ✅ Packing Checklist
- **APIs**:
  - `GET /api/packing/trip/{tripId}` - Get packing list (grouped by category)
  - `POST /api/packing/trip/{tripId}` - Add packing item
  - `PUT /api/packing/item/{itemId}` - Update item (check/uncheck, quantity, etc.)
  - `DELETE /api/packing/item/{itemId}` - Delete item
- **Features**: Categories, quantities, check/uncheck, ordering

## Database Schema

### New Tables Added:
- `budget_categories` - Budget categories with icons/colors
- `trip_budget_breakdown` - Trip-specific budget tracking
- `packing_lists` - Per-trip packing checklists
- `activity_templates` - Searchable activity database

### Enhanced Features:
- 27 sample activities across 8 cities
- 6 budget categories with visual styling
- Complete relationships and constraints
- Optimized indexes for performance

## Testing

1. **Start the application**: `npm run dev`
2. **Test authentication**: Use `/login` and `/signup` pages
3. **Create a trip**: Go to `/trips/new`
4. **Test features**:
   - Search cities: `/cities` page
   - Add activities: `/activities` page  
   - Manage budget: `/budget` page
   - Packing list: `/packing` page

## Sample API Calls

```javascript
// Search cities in Europe under $200/day
fetch('/api/cities/search?region=Europe&max_cost_index=3', {
  headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
})

// Get popular activities in Kyoto
fetch('/api/activities/search?city_id=c1&popular=true', {
  headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
})

// Get trip budget breakdown
fetch('/api/budget/trip/TRIP_ID', {
  headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
})

// Add packing item
fetch('/api/packing/trip/TRIP_ID', {
  method: 'POST',
  headers: { 
    'Authorization': 'Bearer YOUR_TOKEN',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Passport',
    quantity: 1,
    category: 'Documents'
  })
})
```

The database is now fully implemented with all requested features! 🎉
