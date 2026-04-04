# 🚀 Quick Start Guide - Pet Care Management System

## ⚡ 30-Second Setup

### 1. **Install Python** (if not already installed)
   - Download from https://www.python.org/downloads/
   - Make sure to check "Add to PATH" during installation

### 2. **Open Terminal/Command Prompt**
   - Right-click in the project folder
   - Select "Open PowerShell here" (Windows) or "Open in Terminal" (Mac/Linux)

### 3. **Run These Commands**

```bash
# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate
# OR (Mac/Linux)
source venv/bin/activate

# Install packages
pip install -r requirements.txt

# Start the app
python app.py
```

### 4. **Open Browser**
   - Go to: http://localhost:5000

---

## 👤 First Login - Create Admin Account

1. Click **"Register here"** on login page
2. Create your account (this is your admin account)
3. The app will show error or 404 - this is okay
4. Go back to http://localhost:5000/login
5. Login with your credentials

---

## 🎯 What to Try First

### As Regular User:
1. ✅ Go to **"Add Pet"** → Add your first pet
2. ✅ Click **"Book Appointment"** → Schedule a checkup
3. ✅ View **"Dashboard"** → See all your pets and appointments

### To Test Admin Features:
1. Open **Database Manager** (optional)
2. Find your user record in SQLite
3. Set `is_admin = 1` for your user
4. Refresh and click **"Admin Panel"**
5. Try:
   - Approving appointments
   - Managing users
   - Viewing statistics

---

## 📱 Test Data (Optional)

You can create multiple accounts to test:
- User 1: john_doe / password123
- User 2: jane_smith / securepass
- Admin: admin_user / adminpass

---

## 🔑 Key URLs

| Page | URL |
|------|-----|
| Login | http://localhost:5000/login |
| Register | http://localhost:5000/register |
| Dashboard | http://localhost:5000/dashboard |
| Add Pet | http://localhost:5000/add_pet |
| Book Appointment | http://localhost:5000/book_appointment |
| Admin Panel | http://localhost:5000/admin |

---

## ❌ Common Issues & Quick Fixes

### "Command not found: python"
```bash
# Try python3 instead
python3 -m venv venv
python3 -m pip install -r requirements.txt
python3 app.py
```

### "Port 5000 already in use"
```bash
# Edit last line of app.py to use different port:
app.run(debug=True, host='localhost', port=5001)
```

### "Module 'flask' not found"
```bash
# Make sure virtual environment is activated
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
```

### "ModuleNotFoundError: No module named 'flask'"
```bash
# Reinstall in correct environment
pip uninstall flask
pip install Flask==2.3.2
```

---

## 📚 File Structure Reference

```
Your Project/
├── app.py                    ← Main application
├── requirements.txt          ← Dependencies
├── README.md                 ← Full documentation
├── QUICKSTART.md             ← This file
├── petcare.db               ← Database (auto-created)
├── templates/
│   ├── base.html            ← Navigation & layout
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── add_pet.html
│   ├── edit_pet.html
│   ├── book_appointment.html
│   └── admin_panel.html
└── static/
    ├── css/style.css        ← Styling
    └── js/script.js         ← Interactivity
```

---

## 🎓 Learning Path

1. **Beginner**: Register, add pets, book appointments
2. **Intermediate**: Edit/delete pets, cancel appointments
3. **Advanced**: Access admin panel, manage users
4. **Developer**: Review code comments, modify features

---

## 🔗 API Endpoints for Testing

```bash
# Test API in terminal/Postman

# Get all user appointments (requires login session)
GET http://localhost:5000/api/appointments

# Get all user pets (requires login session)
GET http://localhost:5000/api/pets
```

---

## ⏹️ Stopping the App

Press `Ctrl + C` in the terminal where the app is running.

---

## 🔄 Restarting the App

Simply run:
```bash
python app.py
```

---

## 📞 Need Help?

1. Check the **README.md** for detailed documentation
2. Look for **code comments** in app.py - they explain everything
3. Check browser **console** (Press F12) for errors
4. Review **Terminal output** for Flask errors

---

## ✨ Pro Tips

- Use browser's **Developer Tools** (F12) to debug
- Check **Network tab** to see API calls
- Use **Console tab** to check for JS errors
- Try **Incognito/Private window** if caching issues occur
- **Keyboard shortcuts**:
  - Alt + D: Go to Dashboard
  - Alt + L: Logout

---

**Happy Testing! 🐾**

For full documentation, see **README.md**
