# XAMPP Setup Guide for PEER Application

This guide will help you set up and connect your PEER website to XAMPP server with MySQL database.

## Prerequisites

- XAMPP installed on your system (download from https://www.apachefriends.org/)
- Basic knowledge of file navigation

## Step-by-Step Setup Instructions

### 1. Install XAMPP

If you haven't already installed XAMPP:
- Download XAMPP from https://www.apachefriends.org/
- Run the installer and follow the installation wizard
- Install Apache and MySQL modules (required)

### 2. Start XAMPP Services

1. Open **XAMPP Control Panel**
2. Start **Apache** (click "Start" button next to Apache)
3. Start **MySQL** (click "Start" button next to MySQL)
4. Both should show green "Running" status

### 3. Copy Project Files to XAMPP Directory

1. Locate your XAMPP installation directory:
   - **Windows**: `C:\xampp\htdocs\`
   - **Mac**: `/Applications/XAMPP/htdocs/`
   - **Linux**: `/opt/lampp/htdocs/`

2. Create a new folder for your project:
   - Create folder: `C:\xampp\htdocs\peer\` (Windows)
   - Or: `/Applications/XAMPP/htdocs/peer/` (Mac)

3. Copy ALL project files to this folder:
   ```
   peer/
   ├── api/
   │   ├── plants.php
   │   ├── facilities.php
   │   ├── control_systems.php
   │   └── index.php
   ├── config.php
   ├── database.sql
   ├── index.php (main file)
   ├── index.html (offline version)
   ├── script-api.js
   ├── script.js (offline version)
   ├── style.css
   ├── report.css
   ├── report.html
   ├── setup_database.php
   └── XAMPP_SETUP_GUIDE.md (this file)
   ```

### 4. Setup Database

**Option A: Using the Setup Script (Recommended)**

1. Open your web browser
2. Navigate to: `http://localhost/peer/setup_database.php`
3. The script will automatically:
   - Create the database `peer_db`
   - Create all required tables
   - Insert sample data
4. You should see success messages
5. **IMPORTANT**: Delete `setup_database.php` after successful setup for security

**Option B: Manual Setup via phpMyAdmin**

1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Click "New" in the left sidebar to create a new database
3. Name it `peer_db` and select `utf8mb4_unicode_ci` collation
4. Click "Create"
5. Click on the `peer_db` database in the left sidebar
6. Click the "SQL" tab at the top
7. Open the `database.sql` file with a text editor
8. Copy all contents and paste into the SQL query box
9. Click "Go" to execute
10. You should see "3 rows affected" messages for the INSERT statements

### 5. Configure Database Connection (Optional)

The default configuration should work for most XAMPP installations. If needed, edit `config.php`:

```php
define('DB_HOST', 'localhost');        // Usually localhost
define('DB_NAME', 'peer_db');          // Database name
define('DB_USER', 'root');             // Default XAMPP user
define('DB_PASS', '');                 // Default XAMPP password is empty
```

### 6. Access Your Application

1. Open your web browser
2. Navigate to: `http://localhost/peer/index.php`
3. You should see the PEER application homepage

**Alternative URLs:**
- Full version with database: `http://localhost/peer/index.php`
- Offline version (localStorage): `http://localhost/peer/index.html`

### 7. Test the Application

1. Click on the **Admin** tab
2. Try adding a new plant:
   - Enter a plant name
   - Click "Add"
   - You should see a success notification
3. Go back to the **Home** tab
4. Select the plant you just added
5. You should see it in the dropdown

## API Endpoints

The application uses the following API endpoints:

- **Plants**: `http://localhost/peer/api/plants.php`
  - GET: Retrieve all plants
  - POST: Create new plant
  - PUT: Update plant
  - DELETE: Delete plant

- **Facilities**: `http://localhost/peer/api/facilities.php`
  - GET: Retrieve all facilities
  - POST: Create new facility
  - PUT: Update facility
  - DELETE: Delete facility

- **Control Systems**: `http://localhost/peer/api/control_systems.php`
  - GET: Retrieve control systems (with optional filtering)
  - POST: Create new control system
  - PUT: Update control system
  - DELETE: Delete control system

## File Structure Explained

### PHP Files

- **config.php**: Database configuration and connection handler
- **setup_database.php**: One-time database setup script
- **index.php**: Main application page (uses PHP backend)

### API Files (in /api directory)

- **plants.php**: Handles all plant-related operations
- **facilities.php**: Handles all facility-related operations
- **control_systems.php**: Handles all control system operations
- **index.php**: API router (optional)

### JavaScript Files

- **script-api.js**: JavaScript with API integration (for database version)
- **script.js**: JavaScript with localStorage (for offline version)

### HTML/CSS Files

- **index.html**: Offline version of the application
- **style.css**: Main application styles
- **report.html**: Project documentation
- **report.css**: Report styles

### Database

- **database.sql**: Database schema and sample data

## Troubleshooting

### Issue: "Database connection failed"

**Solutions:**
1. Make sure MySQL is running in XAMPP Control Panel
2. Verify database name is `peer_db` in both config.php and phpMyAdmin
3. Check that the database user is `root` with empty password
4. Restart MySQL service in XAMPP

### Issue: "404 Not Found" when accessing the site

**Solutions:**
1. Verify files are in the correct directory: `C:\xampp\htdocs\peer\`
2. Check that Apache is running in XAMPP Control Panel
3. Use the correct URL: `http://localhost/peer/index.php`
4. Clear browser cache and try again

### Issue: "Forbidden - You don't have permission to access"

**Solutions:**
1. Check file permissions (on Linux/Mac)
2. Make sure .htaccess isn't blocking access
3. Verify Apache configuration allows directory access

### Issue: "Failed to load data from server"

**Solutions:**
1. Check browser console (F12) for specific error messages
2. Verify API files are in the `api/` subdirectory
3. Test API directly: `http://localhost/peer/api/plants.php`
4. Check that database has tables and data

### Issue: "Cannot delete: plant/facility in use"

**Explanation:**
This is by design. You cannot delete plants or facilities that have associated records (to maintain data integrity).

**Solution:**
1. First delete all control systems using that facility/plant
2. Then delete the facility/plant

## Security Recommendations

For production deployment:

1. **Change database password**:
   - Set a strong password for MySQL root user
   - Update `config.php` with the new password

2. **Delete setup file**:
   - Remove `setup_database.php` after initial setup
   - Remove `XAMPP_SETUP_GUIDE.md` if desired

3. **Update CORS settings**:
   - In `config.php`, change `Access-Control-Allow-Origin: *` to your specific domain

4. **Enable error logging**:
   - Don't display errors to users in production
   - Log errors to a file instead

5. **Use HTTPS**:
   - Configure SSL certificate in XAMPP
   - Force HTTPS connections

## Accessing from Other Devices on Network

To access from another device on the same network:

1. Find your computer's IP address:
   - Windows: Open CMD and type `ipconfig`
   - Mac/Linux: Open Terminal and type `ifconfig` or `ip addr`
   - Look for IPv4 address (e.g., 192.168.1.100)

2. On the other device, use:
   - `http://YOUR-IP-ADDRESS/peer/index.php`
   - Example: `http://192.168.1.100/peer/index.php`

3. Make sure Windows Firewall allows connections to Apache

## Additional Resources

- XAMPP Documentation: https://www.apachefriends.org/docs/
- PHP Manual: https://www.php.net/manual/
- MySQL Documentation: https://dev.mysql.com/doc/

## Support

If you encounter issues not covered in this guide:

1. Check browser console (F12 → Console tab) for JavaScript errors
2. Check XAMPP error logs:
   - Apache error log: `xampp/apache/logs/error.log`
   - PHP error log: Check `php.ini` for error_log location
3. Check MySQL error log in XAMPP logs directory

---

**Version**: 1.0  
**Last Updated**: 2025-10-06  
**Application**: PEER (Portal for Estimation, Evaluation, and Reliability)
