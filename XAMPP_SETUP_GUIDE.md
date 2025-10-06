# PEER Website - XAMPP Setup Guide

This guide will help you connect your PEER website to XAMPP server with PHP backend and MySQL database.

## Prerequisites

1. **XAMPP** - Download and install from [https://www.apachefriends.org/](https://www.apachefriends.org/)
2. **Web Browser** - Any modern browser (Chrome, Firefox, Safari, Edge)

## Step 1: Install and Start XAMPP

1. Download XAMPP from the official website
2. Install XAMPP following the installation wizard
3. Start XAMPP Control Panel
4. Start the following services:
   - **Apache** (Web Server)
   - **MySQL** (Database Server)

## Step 2: Set Up the Project

1. **Copy Project Files to XAMPP Directory:**
   - Navigate to your XAMPP installation directory (usually `C:\xampp\htdocs\` on Windows or `/Applications/XAMPP/htdocs/` on Mac)
   - Create a new folder called `peer` (or any name you prefer)
   - Copy all project files to this folder:
     - `index-api.html` (rename to `index.html` to make it the default)
     - `script-api.js` (rename to `script.js`)
     - `style.css`
     - `report.css`
     - `report.html`
     - `config/` folder with `database.php`
     - `api/` folder with all PHP files

2. **Your project structure should look like:**
   ```
   C:\xampp\htdocs\peer\
   ├── index.html (renamed from index-api.html)
   ├── script.js (renamed from script-api.js)
   ├── style.css
   ├── report.css
   ├── report.html
   ├── config/
   │   └── database.php
   └── api/
       ├── plants.php
       ├── facilities.php
       └── control_systems.php
   ```

## Step 3: Set Up MySQL Database

1. **Open phpMyAdmin:**
   - Open your web browser
   - Go to `http://localhost/phpmyadmin`

2. **Create Database:**
   - Click "New" in the left sidebar
   - Enter database name: `peer_db`
   - Click "Create"

3. **Import Database Schema:**
   - Select the `peer_db` database
   - Click "Import" tab
   - Click "Choose File" and select `database.sql`
   - Click "Go" to import

   **OR** manually create tables by running this SQL:

   ```sql
   -- Create tables
   CREATE TABLE plants (
     id INTEGER PRIMARY KEY AUTO_INCREMENT,
     name TEXT NOT NULL UNIQUE
   );

   CREATE TABLE facilities (
     id INTEGER PRIMARY KEY AUTO_INCREMENT,
     plant_id INTEGER NOT NULL,
     name TEXT NOT NULL,
     FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
   );

   CREATE TABLE control_systems (
     id INTEGER PRIMARY KEY AUTO_INCREMENT,
     plant_id INTEGER NOT NULL,
     facility_id INTEGER NOT NULL,
     name TEXT NOT NULL,
     t2 TEXT NOT NULL, -- dd-mm-yyyy
     t1 TEXT NOT NULL, -- dd-mm-yyyy
     FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE,
     FOREIGN KEY (facility_id) REFERENCES facilities(id) ON DELETE CASCADE
   );

   -- Insert sample data
   INSERT INTO plants (id, name) VALUES
     (1, 'Alpha Plant'),
     (2, 'Beta Plant');

   INSERT INTO facilities (id, plant_id, name) VALUES
     (1, 1, 'Boiler House'),
     (2, 1, 'Turbine Hall'),
     (3, 2, 'Substation');

   INSERT INTO control_systems (id, plant_id, facility_id, name, t2, t1) VALUES
     (1, 1, 1, 'Pressure Loop PLC', '12-06-2024', '05-09-2025'),
     (2, 1, 2, 'Turbine Governor', '01-01-2025', '15-09-2025'),
     (3, 2, 3, 'Relay Panel A', '20-03-2025', '10-09-2025');
   ```

## Step 4: Configure Database Connection

1. **Edit Database Configuration:**
   - Open `config/database.php`
   - Update the database credentials if needed:
     ```php
     private $host = 'localhost';
     private $db_name = 'peer_db';
     private $username = 'root';
     private $password = ''; // Leave empty for default XAMPP setup
     ```

## Step 5: Test the Application

1. **Access the Website:**
   - Open your web browser
   - Go to `http://localhost/peer/`
   - You should see the PEER application

2. **Test Functionality:**
   - Try searching for control systems
   - Add new plants, facilities, and control systems
   - Edit and delete existing records
   - Verify data persistence (refresh the page and check if data remains)

## Step 6: Troubleshooting

### Common Issues:

1. **"Failed to connect to server" Error:**
   - Ensure Apache and MySQL are running in XAMPP Control Panel
   - Check if the database `peer_db` exists
   - Verify database credentials in `config/database.php`

2. **"Database connection failed" Error:**
   - Check MySQL service is running
   - Verify database name and credentials
   - Ensure the database tables exist

3. **"404 Not Found" Error:**
   - Check if files are in the correct directory (`htdocs/peer/`)
   - Verify Apache is running
   - Check file permissions

4. **CORS Errors:**
   - The PHP files include CORS headers, but if you still get CORS errors, ensure you're accessing via `http://localhost/peer/` not `file://`

### Debug Steps:

1. **Check XAMPP Logs:**
   - Apache Error Log: `C:\xampp\apache\logs\error.log`
   - MySQL Error Log: `C:\xampp\mysql\data\*.err`

2. **Test Database Connection:**
   - Create a simple PHP file to test database connection:
   ```php
   <?php
   require_once 'config/database.php';
   $database = new Database();
   $db = $database->getConnection();
   if ($db) {
       echo "Database connection successful!";
   } else {
       echo "Database connection failed!";
   }
   ?>
   ```

3. **Check PHP Error Log:**
   - Enable error reporting in PHP
   - Check `C:\xampp\php\logs\php_error_log`

## Step 7: Production Deployment (Optional)

For production deployment:

1. **Update Database Configuration:**
   - Use strong database credentials
   - Update `config/database.php` with production database details

2. **Security Considerations:**
   - Remove or restrict access to `phpMyAdmin`
   - Use HTTPS in production
   - Implement proper authentication if needed
   - Validate and sanitize all inputs

3. **Performance Optimization:**
   - Enable PHP OPcache
   - Use MySQL query optimization
   - Implement caching if needed

## File Structure Summary

```
peer/
├── index.html              # Main application page
├── script.js               # Frontend JavaScript with API calls
├── style.css               # Application styles
├── report.css              # Report styles
├── report.html             # Report page
├── config/
│   └── database.php        # Database configuration
└── api/
    ├── plants.php          # Plants API endpoints
    ├── facilities.php      # Facilities API endpoints
    └── control_systems.php # Control Systems API endpoints
```

## API Endpoints

The application uses the following API endpoints:

- **Plants:** `api/plants.php`
  - GET: Retrieve all plants
  - POST: Add new plant
  - PUT: Update plant
  - DELETE: Delete plant

- **Facilities:** `api/facilities.php`
  - GET: Retrieve all facilities
  - POST: Add new facility
  - PUT: Update facility
  - DELETE: Delete facility

- **Control Systems:** `api/control_systems.php`
  - GET: Retrieve all control systems (with optional filtering)
  - POST: Add new control system
  - PUT: Update control system
  - DELETE: Delete control system

## Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Verify XAMPP services are running
3. Check browser console for JavaScript errors
4. Check PHP error logs
5. Ensure all files are in the correct directory structure

The application should now be fully functional with XAMPP, PHP backend, and MySQL database!