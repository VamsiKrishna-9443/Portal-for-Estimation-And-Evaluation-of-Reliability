# PEER — Portal for Estimation, Evaluation, and Reliability

A simple, professional, offline-capable web app to calculate the reliability of control systems based on previous and current failure dates.

## Overview
- Frontend: HTML + CSS (responsive, clean, modern UI)
- Logic: JavaScript (dropdowns, filtering, date calculations, CRUD, toasts)
- Data model: SQL schema (for Plants, Facilities, Control Systems) in `database.sql`
- Persistence (demo): Browser `localStorage`
- Offline: Fully self-contained (no external network calls)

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
RELIABILITY APP/
├─ index.html       # UI layout (Home, Admin, modal, toast stack)
├─ style.css        # Theme, layout, tables, toasts, responsive styles
├─ script.js        # Data handling, UI bindings, CRUD, date math, toasts
└─ database.sql     # SQL schema + seed data (for future DB integration)
```

## Data Model (SQL)
- `plants (id, name)`
- `facilities (id, plant_id, name)` → FK to `plants`
- `control_systems (id, plant_id, facility_id, name, t2, t1)` → FK to `plants`, `facilities`
- See `database.sql` for schema and sample seed data; dates are stored as `TEXT` in `dd-mm-yyyy` format.

## How to Run (Offline)
1. Open `index.html` in a modern browser (Edge, Chrome, or Firefox).
2. Use the `Admin` tab to add Plants, Facilities, and Control Systems.
3. Switch to `Home`, select Plant and Facility, and click `Search`.
4. Data is persisted to `localStorage`; clear browser storage to reset.

## Usage Tips
- Date pickers are used for T2 and T1; values are converted and stored as `dd-mm-yyyy`.
- You can modify a Facility's parent Plant; related Control Systems update accordingly.
- Deleting Plants/Facilities is blocked if referenced by children.

## Accessibility & Responsiveness
- Keyboard accessible forms and buttons
- Clear focus styles on inputs and controls
- Responsive grid collapses to a single column on smaller screens

## Browser Support
- Edge, Chrome, Firefox, and most modern Chromium-based browsers
- No server required; purely client-side

## Migrating to a Real Database
- Use `database.sql` to create tables and seed data in SQLite/PostgreSQL/MySQL.
- Replace `localStorage` with API calls; map:
  - Plants → `/plants`
  - Facilities → `/facilities`
  - Control Systems → `/control-systems`
- Accept/emit dates as `dd-mm-yyyy` or ISO and convert at the edges.

## Possible Enhancements
- Export results as CSV
- Column sorting and simple filters in the results table
- Sticky table headers for long lists
- Pagination for large datasets
- Dark theme toggle
- Role-based access control for Admin

## License
This project is provided as-is for internal or educational use.
