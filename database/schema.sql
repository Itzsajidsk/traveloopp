-- Traveloopp Database Schema
-- MySQL 8.0+

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

-- Cities table
CREATE TABLE IF NOT EXISTS cities (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    country VARCHAR(255) NOT NULL,
    region VARCHAR(255) NOT NULL,
    cost_index INT NOT NULL CHECK (cost_index BETWEEN 1 AND 5),
    popularity INT NOT NULL CHECK (popularity BETWEEN 1 AND 100),
    image VARCHAR(500),
    blurb TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_popularity (popularity),
    INDEX idx_region (region),
    INDEX idx_country (country)
);

-- Trips table
CREATE TABLE IF NOT EXISTS trips (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    budget DECIMAL(10,2),
    status ENUM('planning', 'upcoming', 'active', 'completed') NOT NULL DEFAULT 'planning',
    cover_image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date),
    CONSTRAINT chk_dates CHECK (end_date > start_date)
);

-- Stops table (cities within trips)
CREATE TABLE IF NOT EXISTS stops (
    id VARCHAR(36) PRIMARY KEY,
    trip_id VARCHAR(36) NOT NULL,
    city_id VARCHAR(36) NOT NULL,
    arrival_date DATE,
    departure_date DATE,
    notes TEXT,
    order_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE RESTRICT,
    INDEX idx_trip_id (trip_id),
    INDEX idx_city_id (city_id),
    INDEX idx_order (trip_id, order_index),
    CONSTRAINT chk_stop_dates CHECK (
        departure_date IS NULL OR 
        arrival_date IS NULL OR 
        departure_date >= arrival_date
    )
);

-- Activities table (activities within stops)
CREATE TABLE IF NOT EXISTS activities (
    id VARCHAR(36) PRIMARY KEY,
    stop_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type ENUM('Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature') NOT NULL,
    duration VARCHAR(50) NOT NULL,
    cost DECIMAL(10,2),
    rating DECIMAL(3,2) CHECK (rating BETWEEN 1 AND 5),
    description TEXT,
    scheduled_date DATE,
    order_index INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (stop_id) REFERENCES stops(id) ON DELETE CASCADE,
    INDEX idx_stop_id (stop_id),
    INDEX idx_type (type),
    INDEX idx_order (stop_id, order_index),
    INDEX idx_scheduled_date (scheduled_date)
);

-- Notes table (trip notes)
CREATE TABLE IF NOT EXISTS notes (
    id VARCHAR(36) PRIMARY KEY,
    trip_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    INDEX idx_trip_id (trip_id),
    INDEX idx_created_at (created_at)
);

-- Insert sample cities data
INSERT IGNORE INTO cities (id, name, country, region, cost_index, popularity, image, blurb) VALUES
('c1', 'Kyoto', 'Japan', 'Asia', 4, 92, '/dest-kyoto.jpg', 'Temples, tea houses & tranquil bamboo.'),
('c2', 'Marrakech', 'Morocco', 'Africa', 2, 84, '/dest-marrakech.jpg', 'Spice-scented souks and golden riads.'),
('c3', 'Cortina', 'Italy', 'Europe', 4, 71, '/dest-dolomites.jpg', 'Dolomite peaks reflected in alpine lakes.'),
('c4', 'Lisbon', 'Portugal', 'Europe', 3, 89, '/dest-lisbon.jpg', 'Pastel hills, fado nights & yellow trams.'),
('c5', 'Positano', 'Italy', 'Europe', 5, 95, '/hero-coast.jpg', 'Cliffside lemon groves on the Amalfi coast.'),
('c6', 'Oaxaca', 'Mexico', 'Americas', 2, 76, '/dest-marrakech.jpg', 'Mezcal, mole and mountain markets.'),
('c7', 'Reykjavík', 'Iceland', 'Europe', 5, 68, '/dest-dolomites.jpg', 'Geysers, glaciers and aurora skies.'),
('c8', 'Hoi An', 'Vietnam', 'Asia', 1, 82, '/dest-kyoto.jpg', 'Lantern-lit lanes by an ancient river.');

-- Budget Categories table
CREATE TABLE IF NOT EXISTS budget_categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7), -- hex color code
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Trip Budget Breakdown table
CREATE TABLE IF NOT EXISTS trip_budget_breakdown (
    id VARCHAR(36) PRIMARY KEY,
    trip_id VARCHAR(36) NOT NULL,
    category_id VARCHAR(36) NOT NULL,
    estimated_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    actual_cost DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES budget_categories(id) ON DELETE RESTRICT,
    INDEX idx_trip_id (trip_id),
    INDEX idx_category_id (category_id),
    UNIQUE KEY unique_trip_category (trip_id, category_id)
);

-- Packing Lists table
CREATE TABLE IF NOT EXISTS packing_lists (
    id VARCHAR(36) PRIMARY KEY,
    trip_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_checked BOOLEAN DEFAULT FALSE,
    quantity INT DEFAULT 1,
    category VARCHAR(100) DEFAULT 'General',
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    INDEX idx_trip_id (trip_id),
    INDEX idx_category (category),
    INDEX idx_order (trip_id, order_index)
);

-- Global Activities template table (for activity search)
CREATE TABLE IF NOT EXISTS activity_templates (
    id VARCHAR(36) PRIMARY KEY,
    city_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type ENUM('Sightseeing', 'Food', 'Adventure', 'Culture', 'Nature') NOT NULL,
    duration VARCHAR(50) NOT NULL,
    estimated_cost DECIMAL(10,2),
    rating DECIMAL(3,2) CHECK (rating BETWEEN 1 AND 5),
    description TEXT,
    image VARCHAR(500),
    is_popular BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    INDEX idx_city_id (city_id),
    INDEX idx_type (type),
    INDEX idx_popular (is_popular),
    INDEX idx_cost (estimated_cost)
);

-- Insert budget categories
INSERT IGNORE INTO budget_categories (id, name, description, icon, color) VALUES
('cat1', 'Transport', 'Flights, trains, buses, taxis, and other transportation', 'plane', '#3B82F6'),
('cat2', 'Accommodation', 'Hotels, hostels, rentals, and other lodging', 'hotel', '#10B981'),
('cat3', 'Activities', 'Tours, tickets, experiences, and entertainment', 'map-pin', '#F59E0B'),
('cat4', 'Food & Dining', 'Restaurants, cafes, bars, and groceries', 'utensils', '#EF4444'),
('cat5', 'Shopping', 'Souvenirs, clothing, and other purchases', 'shopping-bag', '#8B5CF6'),
('cat6', 'Emergency', 'Medical expenses, insurance, and unexpected costs', 'shield', '#6B7280');

-- Insert sample activity templates
INSERT IGNORE INTO activity_templates (id, city_id, name, type, duration, estimated_cost, rating, description, is_popular) VALUES
-- Kyoto Activities
('at1', 'c1', 'Fushimi Inari at Sunrise', 'Culture', '3h', 0.00, 4.9, 'Walk the path of 10,000 vermilion gates before the crowds.', TRUE),
('at2', 'c1', 'Bamboo Grove Walk', 'Nature', '2h', 0.00, 4.7, 'Stroll through the famous Arashiyama bamboo forest.', TRUE),
('at3', 'c1', 'Kaiseki Dinner Experience', 'Food', '3h', 85.00, 4.8, 'Traditional multi-course Japanese dinner with seasonal ingredients.', FALSE),
('at4', 'c1', 'Tea Ceremony', 'Culture', '1.5h', 25.00, 4.6, 'Learn the art of Japanese tea ceremony.', FALSE),

-- Marrakech Activities
('at5', 'c2', 'Jemaa el-Fnaa Food Tour', 'Food', '2h', 35.00, 4.7, 'Snail soup, tagine, and mint tea by lantern light.', TRUE),
('at6', 'c2', 'Majorelle Garden Visit', 'Sightseeing', '2h', 12.00, 4.5, 'Explore the beautiful blue garden and Berber Museum.', TRUE),
('at7', 'c2', 'Hot Air Balloon Ride', 'Adventure', '4h', 180.00, 4.9, 'Sunrise balloon flight over the Atlas Mountains.', FALSE),
('at8', 'c2', 'Souk Shopping Experience', 'Culture', '3h', 15.00, 4.4, 'Guided tour through the traditional markets.', FALSE),

-- Cortina Activities
('at9', 'c3', 'Tre Cime Loop Hike', 'Adventure', '6h', 0.00, 4.9, '10 km loop around the Dolomites iconic three peaks.', TRUE),
('at10', 'c3', 'Cortina Cable Car', 'Sightseeing', '3h', 45.00, 4.6, 'Scenic cable car ride to Monte Faloria.', TRUE),
('at11', 'c3', 'Mountain Hut Dinner', 'Food', '2h', 40.00, 4.7, 'Traditional Alpine dinner at a mountain rifugio.', FALSE),

-- Lisbon Activities
('at12', 'c4', 'Tram 28 & Alfama', 'Sightseeing', '2h', 4.00, 4.5, 'Ride the historic yellow tram through old quarters.', TRUE),
('at13', 'c4', 'Pastéis de Nata Workshop', 'Food', '2h', 35.00, 4.8, 'Learn to bake Portugal famous custard tarts.', TRUE),
('at14', 'c4', 'Belém Tower Visit', 'Culture', '1.5h', 12.00, 4.4, 'Visit the UNESCO World Heritage fortified tower.', FALSE),
('at15', 'c4', 'Fado Night Experience', 'Culture', '3h', 55.00, 4.7, 'Traditional Portuguese folk music with dinner.', FALSE),

-- Positano Activities
('at16', 'c5', 'Boat Trip to Capri', 'Adventure', '8h', 120.00, 4.8, 'Full day boat excursion to the island of Capri.', TRUE),
('at17', 'c5', 'Path of the Gods Hike', 'Adventure', '4h', 0.00, 4.9, 'Spectacular coastal hiking trail with panoramic views.', TRUE),
('at18', 'c5', 'Lemon Grove Tour', 'Culture', '2h', 25.00, 4.5, 'Visit traditional lemon groves and taste limoncello.', FALSE),

-- Oaxaca Activities
('at19', 'c6', 'Monte Albán Ruins', 'Culture', '4h', 15.00, 4.7, 'Explore ancient Zapotec archaeological site.', TRUE),
('at20', 'c6', 'Mezcal Tasting Tour', 'Food', '3h', 45.00, 4.6, 'Visit traditional palenques and learn about mezcal production.', TRUE),
('at21', 'c6', 'Cooking Class', 'Food', '4h', 65.00, 4.8, 'Learn to cook traditional Oaxacan mole.', FALSE),

-- Reykjavík Activities
('at22', 'c7', 'Golden Circle Tour', 'Sightseeing', '8h', 150.00, 4.8, 'Visit geysers, waterfalls, and Thingvellir National Park.', TRUE),
('at23', 'c7', 'Northern Lights Hunt', 'Nature', '4h', 95.00, 4.9, 'Evening tour to see the Aurora Borealis.', TRUE),
('at24', 'c7', 'Blue Lagoon Spa', 'Nature', '3h', 75.00, 4.7, 'Relax in the famous geothermal spa.', TRUE),

-- Hoi An Activities
('at25', 'c8', 'Lantern Making Workshop', 'Culture', '2h', 20.00, 4.6, 'Create traditional silk lanterns.', TRUE),
('at26', 'c8', 'Cooking Class', 'Food', '4h', 35.00, 4.7, 'Learn to make Vietnamese dishes like pho and banh mi.', TRUE),
('at27', 'c8', 'Bicycle Tour', 'Adventure', '3h', 15.00, 4.5, 'Cycling tour through rice paddies and villages.', FALSE);
