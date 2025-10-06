# PEER — Portal for Estimation, Evaluation, and Reliability

A simple, professional web application to calculate the reliability of control systems based on previous and current failure dates.

## Overview
- **Frontend**: HTML + CSS (responsive, clean, modern UI)
- **Logic**: JavaScript (dropdowns, filtering, date calculations, CRUD, toasts)
- **Backend**: PHP with MySQL database (via XAMPP)
- **Data model**: SQL schema (for Plants, Facilities, Control Systems) in `database.sql`
- **Persistence**: MySQL database (with offline localStorage version also available)
- **Deployment**: XAMPP server with Apache and MySQL

## Two Versions Available

### 1. Database Version (Recommended for Production)
- Uses PHP backend with MySQL database
- Full API implementation with CRUD operations
- Multi-user support with persistent storage
- **Files**: `index.php`, `script-api.js`, `api/*.php`, `config.php`

### 2. Offline Version (For Demo/Development)
- Uses browser localStorage
- No server required
- Single-user, browser-based storage
- **Files**: `index.html`, `script.js`

## Features
- **Home**
  - Dropdowns to select `Plant` and `Facility`
  - `Search` to filter control systems
  - Results table shows:
    - Control System Name
    - T2 (Previous Failure Date)
    - T1 (Current Failure Date)
    - Δt = |T2 – T1| in days
    - Reliability = 1/Δt
- **Admin**
  - Add `Plant`, `Facility`, and `Control System`
  - Modify `Plant` name
  - Modify `Facility` name and change its parent `Plant` (linked Control Systems update to the new Plant)
  - Edit/Delete for Plants, Facilities, Control Systems (with safeguards against deleting in-use items)
- **Dates**
  - Inputs use calendar pickers (yyyy-mm-dd)
  - Internally stored and displayed as `dd-mm-yyyy`
- **Feedback**
  - Toast notifications for success, warnings, and deletions

## Reliability Calculation
- Date format: `dd-mm-yyyy`
- Day difference: Δt = |T2 − T1| (absolute days)
- Reliability: `Reliability = 1 / Δt`
- Edge cases:
  - If Δt is 0 or invalid, Reliability is left blank

## Color Palette (UI)
- Primary: `#1E88E5`
- Secondary: `#43A047`
- Accent: `#FBC02D`
- Background Light: `#F5F7FA`
- Text: `#333333`
- Navbar: Blue gradient `#1E88E5 → #1565C0` with white text

## Project Structure
```
PEER/
├─ api/                         # API endpoints directory
│  ├─ plants.php               # Plant CRUD operations
│  ├─ facilities.php           # Facility CRUD operations
│  ├─ control_systems.php      # Control System CRUD operations
│  └─ index.php                # API router
├─ config.php                   # Database configuration
├─ database.sql                 # SQL schema + seed data
├─ setup_database.php           # One-time database setup script
├─ index.php                    # Main app (database version)
├─ index.html                   # Offline version (localStorage)
├─ script-api.js                # JavaScript with API integration
├─ script.js                    # JavaScript with localStorage
├─ style.css                    # Theme, layout, tables, toasts, responsive
├─ report.html                  # Project documentation
├─ report.css                   # Report styles
├─ .htaccess                    # Apache configuration
├─ XAMPP_SETUP_GUIDE.md        # Detailed XAMPP setup instructions
├─ QUICK_START.txt             # Quick reference guide
└─ README.md                   # This file
```

## Data Model (SQL)
- `plants (id, name)`
- `facilities (id, plant_id, name)` → FK to `plants`
- `control_systems (id, plant_id, facility_id, name, t2, t1)` → FK to `plants`, `facilities`
- See `database.sql` for schema and sample seed data; dates are stored as `TEXT` in `dd-mm-yyyy` format.

## How to Run

### Option 1: XAMPP Server (Database Version) - **RECOMMENDED**

**Quick Setup:**
1. Install XAMPP from https://www.apachefriends.org/
2. Copy project files to `C:\xampp\htdocs\peer\` (Windows) or `/Applications/XAMPP/htdocs/peer/` (Mac)
3. Start Apache and MySQL in XAMPP Control Panel
4. Open browser: `http://localhost/peer/setup_database.php`
5. Access application: `http://localhost/peer/index.php`

**Detailed Instructions:** See `XAMPP_SETUP_GUIDE.md` for complete setup guide  
**Quick Reference:** See `QUICK_START.txt` for step-by-step checklist

### Option 2: Offline Version (No Server Required)

1. Open `index.html` directly in a modern browser (Edge, Chrome, or Firefox)
2. Use the `Admin` tab to add Plants, Facilities, and Control Systems
3. Switch to `Home`, select Plant and Facility, and click `Search`
4. Data is persisted to `localStorage`; clear browser storage to reset

**Note:** The offline version is best for demos and development. Use the XAMPP version for production.

## Usage Tips
- Date pickers are used for T2 and T1; values are converted and stored as `dd-mm-yyyy`.
- You can modify a Facility's parent Plant; related Control Systems update accordingly.
- Deleting Plants/Facilities is blocked if referenced by children.

## Accessibility & Responsiveness
- Keyboard accessible forms and buttons
- Clear focus styles on inputs and controls
- Responsive grid collapses to a single column on smaller screens

## Browser Support
- Edge, Chrome, Firefox, Safari, and most modern browsers
- JavaScript ES6+ required
- Fetch API support required (for database version)

## Server Requirements (Database Version)
- **PHP**: 7.4 or higher
- **MySQL**: 5.7 or higher (or MariaDB 10.2+)
- **Apache**: 2.4 or higher (with mod_rewrite enabled)
- **PDO Extension**: Required for PHP database connectivity
- All requirements are included in XAMPP

## API Endpoints (Database Version)

The application includes a full REST API for all operations:

### Plants
- **GET** `api/plants.php` - Retrieve all plants
- **POST** `api/plants.php` - Create new plant
- **PUT** `api/plants.php` - Update plant
- **DELETE** `api/plants.php` - Delete plant

### Facilities
- **GET** `api/facilities.php` - Retrieve all facilities
- **POST** `api/facilities.php` - Create new facility
- **PUT** `api/facilities.php` - Update facility
- **DELETE** `api/facilities.php` - Delete facility

### Control Systems
- **GET** `api/control_systems.php` - Retrieve control systems (with optional filtering)
- **POST** `api/control_systems.php` - Create new control system
- **PUT** `api/control_systems.php` - Update control system
- **DELETE** `api/control_systems.php` - Delete control system

All API endpoints return JSON responses with `success` status and `data` or `error` fields.

## Possible Enhancements
- Export results as CSV
- Column sorting and simple filters in the results table
- Sticky table headers for long lists
- Pagination for large datasets
- Dark theme toggle
- Role-based access control for Admin

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running in XAMPP Control Panel
- Check `config.php` has correct database credentials
- Ensure database `peer_db` exists in phpMyAdmin

### 404 Errors
- Verify files are in `xampp/htdocs/peer/` directory
- Check Apache is running in XAMPP
- Clear browser cache

### API Not Responding
- Check browser console (F12) for JavaScript errors
- Test API directly: `http://localhost/peer/api/plants.php`
- Verify `api/` folder exists with PHP files

See `XAMPP_SETUP_GUIDE.md` for detailed troubleshooting steps.

## Security Notes

**For Development (Local XAMPP):**
- Default settings are fine
- Root user with no password is OK

**For Production Deployment:**
1. Change MySQL root password
2. Update `config.php` with secure credentials
3. Delete `setup_database.php` after initial setup
4. Update CORS settings in `config.php` for specific domain
5. Enable HTTPS
6. Review and adjust `.htaccess` security rules

## License
This project is provided as-is for internal or educational use.
