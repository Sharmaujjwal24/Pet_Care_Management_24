# 🐾 Pet Care Management System

A comprehensive web application for managing pets, appointments, and users. Built with Flask and SQLite, featuring user authentication, pet management, appointment booking, and an admin panel.

## 📋 Table of Contents

- [Features](#features)
- [System Requirements](#system-requirements)
- [Installation](#installation)
- [Running the Application](#running-the-application)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Troubleshooting](#troubleshooting)

## ✨ Features

### User Features
- 👤 **User Registration & Login** - Secure account creation with password hashing
- 🐕 **Pet Management** - Add, edit, and delete pet profiles
- 📅 **Appointment Booking** - Schedule appointments for pets
- 📊 **Dashboard** - View all pets and appointments at a glance
- 🔒 **Session Management** - Secure login sessions

### Admin Features
- 👨‍💼 **Admin Dashboard** - System-wide statistics and management
- 👥 **User Management** - Promote users to admin or remove privileges
- 📋 **Appointment Approval** - Review and approve pending appointments
- 🗑️ **User Deletion** - Remove user accounts and associated data
- 📊 **System Statistics** - View total users, pets, and appointments

### Technical Features
- 🔐 **Secure Password Hashing** - Using Werkzeug security
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Professional UI** - Clean, modern design with gradient colors
- 💾 **SQLite Database** - Lightweight, file-based database
- 📡 **REST API Endpoints** - JSON endpoints for appointments and pets
- 🚀 **Flask Framework** - Lightweight Python web framework

## 🖥️ System Requirements

- **Python 3.7 or higher**
- **pip** (Python package manager)
- **Windows, macOS, or Linux**
- **Modern web browser** (Chrome, Firefox, Safari, Edge)

## 📦 Installation

### Step 1: Install Python

Download and install Python from [python.org](https://www.python.org/downloads/)

Verify installation:
```bash
python --version
```

### Step 2: Create a Project Directory

```bash
# Navigate to your desired location
cd path/to/projects

# Create project folder
mkdir pet-care-system
cd pet-care-system
```

### Step 3: Create Virtual Environment

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**On macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

Your terminal should now show `(venv)` at the beginning of each line.

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

This will install:
- Flask 2.3.2
- Werkzeug 2.3.6

## 🚀 Running the Application

### Start the Flask Server

```bash
python app.py
```

You should see output similar to:
```
WARNING in app.run() This is a development server. Do not use it in production deployments.
Use a production WSGI server instead.
 * Running on http://127.0.0.1:5000
```

### Access the Application

Open your web browser and navigate to:
```
http://localhost:5000
```

## 💡 Usage

### First Time Setup

1. **Create Admin User**
   - Go to http://localhost:5000/register
   - Create an account (this will be your admin account)
   - After creating the account, manually set `is_admin = 1` in the database, or use the SQL:
     ```sql
     UPDATE users SET is_admin = 1 WHERE username = 'your_username';
     ```

2. **Access Admin Panel**
   - Login with your admin account
   - Click "Admin Panel" in the navigation

### Regular User Workflow

1. **Register/Login**
   - Create a new account
   - Login with credentials

2. **Add Pets**
   - Click "Add Pet" button
   - Fill in pet details (name, species, breed, etc.)
   - Submit form

3. **Book Appointments**
   - Click "Book Appointment"
   - Select a pet and service type
   - Choose date and time
   - Add notes if needed

4. **View Dashboard**
   - Dashboard shows all your pets and appointments
   - Monitor appointment status (pending/approved)

### Admin Workflow

1. **View Statistics**
   - Admin Panel shows system statistics
   - User count, pet count, pending appointments

2. **Manage Appointments**
   - Review pending appointments
   - Approve appointments

3. **Manage Users**
   - View all users
   - Promote users to admin status
   - Remove admin privileges
   - Delete user accounts

## 📁 Project Structure

```
pet-care-system/
├── app.py                          # Main Flask application
├── requirements.txt                # Python dependencies
├── petcare.db                      # SQLite database (created on first run)
├── templates/                      # HTML templates
│   ├── base.html                   # Base template with navigation
│   ├── login.html                  # Login page
│   ├── register.html               # Registration page
│   ├── dashboard.html              # User dashboard
│   ├── add_pet.html                # Add pet form
│   ├── edit_pet.html               # Edit pet form
│   ├── book_appointment.html       # Appointment booking form
│   ├── admin_panel.html            # Admin management panel
│   ├── 404.html                    # Not found error page
│   └── 500.html                    # Server error page
├── static/                         # Static files
│   ├── css/
│   │   └── style.css               # Main stylesheet
│   └── js/
│       └── script.js               # Client-side JavaScript
└── README.md                       # This file
```

## 💾 Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Pets Table
```sql
CREATE TABLE pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    species TEXT NOT NULL,
    breed TEXT NOT NULL,
    age INTEGER,
    weight REAL,
    health_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Appointments Table
```sql
CREATE TABLE appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pet_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    service_type TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## 📡 API Endpoints

### Authentication Routes
- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /logout` - Logout user

### User Routes
- `GET /` - Home page (redirects based on session)
- `GET /dashboard` - User dashboard

### Pet Management Routes
- `GET /add_pet` - Pet form (GET)
- `POST /add_pet` - Add pet (POST)
- `GET /edit_pet/<id>` - Edit pet form
- `POST /edit_pet/<id>` - Update pet
- `POST /delete_pet/<id>` - Delete pet

### Appointment Routes
- `GET /book_appointment` - Booking form
- `POST /book_appointment` - Book appointment
- `POST /cancel_appointment/<id>` - Cancel appointment

### Admin Routes
- `GET /admin` - Admin panel
- `POST /admin/make_admin/<id>` - Promote user
- `POST /admin/remove_admin/<id>` - Demote user
- `POST /admin/approve_appointment/<id>` - Approve appointment
- `POST /admin/delete_user/<id>` - Delete user

### REST API Endpoints
- `GET /api/appointments` - Fetch user's appointments (JSON)
- `GET /api/pets` - Fetch user's pets (JSON)

## 🔒 Authentication

### Password Security
- Passwords are hashed using Werkzeug's `generate_password_hash()`
- Passwords are verified using `check_password_hash()`
- Minimum password length: 6 characters

### Session Management
- User sessions are stored using Flask sessions
- Secret key is used for session encryption
- Sessions are cleared on logout

### Important Security Notes
⚠️ **For Production Use:**
1. Change the `secret_key` in `app.py` to a strong random value
2. Set `debug=False` in production
3. Use a proper WSGI server like Gunicorn
4. Implement HTTPS/SSL certificates
5. Use environment variables for sensitive data

### Reset the designated admin password
Set these environment variables on the hosting service, redeploy, and verify the login:

- `ADMIN_RESET_USERNAME=sharma_ujjwal_24`
- `ADMIN_RESET_PASSWORD=<a new password with at least 8 characters>`

The reset updates the existing account and marks it as an administrator. Remove
`ADMIN_RESET_PASSWORD` from the hosting environment after the reset.

## 🐛 Troubleshooting

### Issue: "Module not found" error

**Solution:**
```bash
# Ensure virtual environment is activated
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Reinstall dependencies
pip install -r requirements.txt
```

### Issue: Port 5000 already in use

**Solution:**
```bash
# Use a different port
python app.py
# Then modify the last line in app.py:
# app.run(debug=True, host='localhost', port=5001)
```

### Issue: Database errors

**Solution:**
```bash
# Delete the old database and restart
# The app will create a new one automatically
del petcare.db
python app.py
```

### Issue: "Address already in use"

**Solution - Windows:**
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Solution - macOS/Linux:**
```bash
lsof -ti:5000 | xargs kill -9
```

### Issue: CSS/JS not loading

**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+Shift+R)
3. Check browser console for errors (F12)

### Issue: Can't login after registration

**Solution:**
1. Ensure password is at least 6 characters
2. Check that username and email are unique
3. Verify database file exists (petcare.db)

## 📚 Code Comments

The code includes detailed comments explaining:
- Function purposes and parameters
- Database operations
- Authentication logic
- Form validation
- Error handling
- Security considerations

Each function includes docstrings with explanations of what it does and what parameters it accepts.

## 🔐 Data Privacy

- User passwords are hashed and never stored in plain text
- Email addresses are stored securely
- Pet information is only accessible to the owner
- Admin can access all data for management purposes
- All sessions are server-side and encrypted

## 📄 License

This project is provided as-is for educational purposes.

## 🤝 Support

For issues or questions:
1. Check the Troubleshooting section
2. Review the code comments
3. Check the browser console (F12) for JavaScript errors
4. Review Flask server output for backend errors

## 🎯 Learning Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Python Security](https://werkzeug.palletsprojects.com/)
- [HTML/CSS/JavaScript](https://developer.mozilla.org/)

---

**Created:** 2026
**Version:** 1.0
**Status:** Production Ready

Enjoy building with Pet Care Management System! 🐾
