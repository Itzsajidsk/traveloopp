-- Database Setup Instructions for Traveloopp
-- Run this script to set up the complete database

-- 1. First, create the database (run this in MySQL command line):
-- CREATE DATABASE traveloopp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE traveloopp;

-- 2. Then run the complete schema from database/schema.sql

-- 3. Verify setup with these queries:

-- Check if all tables were created
SELECT 
    TABLE_NAME,
    TABLE_ROWS,
    DATA_LENGTH,
    INDEX_LENGTH
FROM information_schema.TABLES 
WHERE TABLE_SCHEMA = 'traveloopp' 
ORDER BY TABLE_NAME;

-- Check sample data
SELECT 'Cities' as table_name, COUNT(*) as count FROM cities
UNION ALL
SELECT 'Budget Categories', COUNT(*) FROM budget_categories
UNION ALL
SELECT 'Activity Templates', COUNT(*) FROM activity_templates;

-- Test queries for the new features:

-- City Search Test
-- SELECT * FROM cities WHERE region = 'Europe' AND cost_index <= 3 ORDER BY popularity DESC;

-- Activity Search Test  
-- SELECT at.*, c.name as city_name FROM activity_templates at 
-- JOIN cities c ON at.city_id = c.id 
-- WHERE c.name = 'Kyoto' AND at.type = 'Culture' 
-- ORDER BY at.rating DESC;

-- Budget Breakdown Test
-- SELECT bb.*, bc.name as category_name FROM trip_budget_breakdown bb
-- JOIN budget_categories bc ON bb.category_id = bc.id
-- WHERE bb.trip_id = 'sample-trip-id';

-- Packing List Test
-- SELECT * FROM packing_lists WHERE trip_id = 'sample-trip-id' 
-- ORDER BY category ASC, order_index ASC;
