# 🎨 Customization & Extension Guide

This guide helps you customize and extend the Pet Care Management System to match your needs.

---

## 🎨 Customizing the UI

### Change Colors

Edit `static/css/style.css` - Update the `:root` variables:

```css
:root {
    --primary-color: #FF6B6B;        /* Change main color */
    --secondary-color: #4ECDC4;      /* Change accent color */
    --success-color: #95E1D3;        /* Change success color */
    --warning-color: #FFE66D;        /* Change warning color */
    --danger-color: #FF6B6B;         /* Change danger color */
    --dark-color: #2C3E50;           /* Change dark color */
    --text-color: #34495E;           /* Change text color */
}
```

**Color Ideas**:
```css
/* Modern Blue Theme */
--primary-color: #3498DB;
--secondary-color: #2C3E50;

/* Green Theme */
--primary-color: #27AE60;
--secondary-color: #16A085;

/* Purple Theme */
--primary-color: #8E44AD;
--secondary-color: #2980B9;

/* Orange Theme */
--primary-color: #E67E22;
--secondary-color: #D35400;
```

### Change Fonts

In `static/css/style.css`:

```css
body {
    /* Change to different fonts */
    font-family: 'Segoe UI', ...    /* Current */
    font-family: 'Arial', sans-serif;
    font-family: 'Courier New', monospace;
    font-family: 'Georgia', serif;
    font-family: 'Comic Sans MS', cursive;
}
```

### Add Logo/Icon

Edit `templates/base.html`:

```html
<div class="nav-brand">
    <img src="{{ url_for('static', filename='images/logo.png') }}" alt="Logo" height="40">
    <h1>🐾 PetCare</h1>
</div>
```

Create `static/images/` folder and add your logo.

### Change Hero Text

Edit `templates/dashboard.html`:

```html
<h2>Welcome, {{ username }}! 👋</h2>
<!-- Change to -->
<h2>Hello {{ username }}, Here's Your Pet Family! 🐕🐈</h2>
```

---

## 🔧 Database Customization

### Add New Pet Species

Edit `templates/add_pet.html` and `templates/edit_pet.html`:

```html
<select id="species" name="species" required>
    <option value="">-- Select Species --</option>
    <option value="Dog">Dog</option>
    <option value="Cat">Cat</option>
    <option value="Bird">Bird</option>
    <option value="Rabbit">Rabbit</option>
    <option value="Hamster">Hamster</option>
    <option value="Guinea Pig">Guinea Pig</option>    <!-- Add this -->
    <option value="Reptile">Reptile</option>          <!-- Add this -->
    <option value="Fish">Fish</option>                <!-- Add this -->
    <option value="Other">Other</option>
</select>
```

### Add New Service Types

Edit `templates/book_appointment.html`:

```html
<select id="service_type" name="service_type" required>
    <option value="">-- Select Service --</option>
    <option value="Vaccination">Vaccination</option>
    <option value="Health Checkup">Health Checkup</option>
    <option value="Grooming">Grooming</option>
    <option value="Dental Cleaning">Dental Cleaning</option>
    <option value="Surgery">Surgery</option>
    <option value="Training">Training</option>            <!-- Add this -->
    <option value="Behavior Consultation">Behavior Consultation</option>
    <option value="Other">Other</option>
</select>
```

### Add New User Fields

Example: Add phone number

1. Update database schema in `app.py`:

```python
cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        phone TEXT,                    <!-- Add this -->
        is_admin INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
''')
```

2. Update registration form in `templates/register.html`:

```html
<div class="form-group">
    <label for="phone">Phone Number</label>
    <input 
        type="tel" 
        id="phone" 
        name="phone"
        placeholder="Enter your phone number"
    >
</div>
```

3. Update registration route in `app.py`:

```python
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        phone = request.form.get('phone')  # Add this
        password = request.form.get('password')
        
        # ... validation code ...
        
        cursor.execute(
            'INSERT INTO users (username, email, phone, password) VALUES (?, ?, ?, ?)',
            (username, email, phone, hashed_password)  # Add phone
        )
```

---

## 📱 Responsive Design Tweaks

### Adjust Mobile Breakpoints

In `static/css/style.css`, modify media queries:

```css
/* Current breakpoints */
@media (max-width: 768px) { ... }
@media (max-width: 480px) { ... }

/* Add tablet breakpoint */
@media (max-width: 1024px) { ... }

/* Add larger screen support */
@media (max-width: 1440px) { ... }
```

### Adjust Column Widths

```css
.pets-grid {
    /* Current: 300px minimum */
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    
    /* Make wider */
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
}
```

---

## 🔐 Security Enhancements

### Add CAPTCHA

Install:
```bash
pip install flask-recaptcha
```

Add to `app.py`:
```python
from flask_recaptcha import ReCaptcha

app.config['RECAPTCHA_SITE_KEY'] = 'your_site_key'
app.config['RECAPTCHA_SECRET_KEY'] = 'your_secret_key'

recaptcha = ReCaptcha(app=app)
```

### Add Rate Limiting

Install:
```bash
pip install flask-limiter
```

Add to `app.py`:
```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

@app.route('/login', methods=['POST'])
@limiter.limit("5 per minute")
def login():
    # ... login code ...
```

### Enforce HTTPS in Production

Add to `app.py`:
```python
@app.before_request
def enforce_https():
    if not request.is_secure and app.env == 'production':
        url = request.url.replace('http://', 'https://', 1)
        return redirect(url, code=301)
```

---

## 📧 Email Notifications

### Send Appointment Reminder

Install:
```bash
pip install flask-mail
```

Configure in `app.py`:
```python
from flask_mail import Mail, Message

app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'your_email@gmail.com'
app.config['MAIL_PASSWORD'] = 'your_app_password'

mail = Mail(app)

def send_appointment_reminder(user_email, pet_name, date):
    msg = Message(
        subject=f'Appointment Reminder for {pet_name}',
        recipients=[user_email],
        body=f'Your appointment is scheduled for {date}'
    )
    mail.send(msg)
```

---

## 📊 Analytics & Reports

### Add View Counter

Add to `app.py`:
```python
from datetime import datetime

page_views = {}

@app.before_request
def track_views():
    today = datetime.now().date()
    if today not in page_views:
        page_views[today] = 0
    page_views[today] += 1
```

### Generate PDF Reports

Install:
```bash
pip install flask-weasyprint
```

Add to `app.py`:
```python
from flask_weasyprint import HTML, CSS, render_pdf

@app.route('/report/appointments')
@admin_required
def generate_appointment_report():
    # ... get appointments ...
    return render_pdf(HTML('templates/report.html').render(appointments=appointments))
```

---

## 🌐 Internationalization (i18n)

### Support Multiple Languages

Install:
```bash
pip install flask-babel
```

Usage example - change greeting language:
```python
# In app.py
from flask_babel import gettext

@app.route('/dashboard')
@login_required
def dashboard():
    greeting = gettext('Welcome')  # Translatable text
    return render_template('dashboard.html', greeting=greeting)
```

---

## 🔔 Real-time Notifications

### Add WebSocket Support

Install:
```bash
pip install flask-socketio
pip install python-socketio
```

---

## 📸 File Upload

### Allow Pet Photos

Install:
```bash
pip install werkzeug
```

Update database schema:
```python
cursor.execute('''
    ALTER TABLE pets ADD COLUMN photo_filename TEXT;
''')
```

Add to form handling:
```python
from werkzeug.utils import secure_filename

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

@app.route('/add_pet', methods=['POST'])
def add_pet():
    if 'photo' in request.files:
        file = request.files['photo']
        if file and file.filename:
            filename = secure_filename(file.filename)
            file.save(os.path.join(UPLOAD_FOLDER, filename))
```

---

## 🔄 API Enhancement

### Add More API Endpoints

```python
@app.route('/api/statistics')
@login_required
def get_statistics():
    """Return user's statistics"""
    stats = {
        'total_pets': len(user_pets),
        'total_appointments': len(user_appointments),
        'pending_appointments': len(pending),
    }
    return jsonify(stats)

@app.route('/api/pet/<int:pet_id>')
@login_required
def get_pet(pet_id):
    """Return specific pet details"""
    # ... fetch pet ...
    return jsonify(pet_dict)
```

---

## 🧪 Testing

### Add Unit Tests

Create `test_app.py`:
```python
import unittest
from app import app, init_db

class PetCareTestCase(unittest.TestCase):
    def setUp(self):
        app.config['TESTING'] = True
        self.app = app.test_client()
        
    def test_login_page(self):
        response = self.app.get('/login')
        self.assertEqual(response.status_code, 200)
    
    def test_register_user(self):
        response = self.app.post('/register', data={
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'testpass123',
            'confirm_password': 'testpass123'
        })
        self.assertIn(b'login', response.data.lower())

if __name__ == '__main__':
    unittest.main()
```

Run tests:
```bash
python -m unittest test_app.py
```

---

## 🚀 Performance Optimization

### Add Caching

```python
from flask_caching import Cache

cache = Cache(app, config={'CACHE_TYPE': 'simple'})

@app.route('/dashboard')
@login_required
@cache.cached(timeout=300)  # Cache for 5 minutes
def dashboard():
    # ... dashboard code ...
```

### Database Query Optimization

```python
# Instead of multiple queries
for pet in pets:
    cursor.execute('SELECT * FROM appointments WHERE pet_id = ?', (pet['id'],))

# Use JOIN
cursor.execute('''
    SELECT p.*, COUNT(a.id) as appointment_count
    FROM pets p
    LEFT JOIN appointments a ON p.id = a.pet_id
    GROUP BY p.id
''')
```

---

## 📝 Add New Features

### Example: Pet Vaccination Tracker

1. Add table to database
```python
cursor.execute('''
    CREATE TABLE IF NOT EXISTS vaccinations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pet_id INTEGER NOT NULL,
        vaccine_name TEXT NOT NULL,
        vaccination_date DATE NOT NULL,
        next_due DATE,
        FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE
    )
''')
```

2. Add route in `app.py`:
```python
@app.route('/add_vaccination/<int:pet_id>', methods=['GET', 'POST'])
@login_required
def add_vaccination(pet_id):
    if request.method == 'POST':
        vaccine_name = request.form.get('vaccine_name')
        # ... process ...
    return render_template('add_vaccination.html')
```

3. Create template `templates/add_vaccination.html`

---

## 🎯 Best Practices

1. **Backup Before Changes** - Always backup database
2. **Test Locally** - Test changes on local machine first
3. **Use Version Control** - Use Git to track changes
4. **Document Changes** - Comment your modifications
5. **Keep Dependencies Updated** - Periodically update Flask and packages

---

For more help, see:
- Main README: README.md
- Quick Start: QUICKSTART.md  
- Database Guide: DATABASE_GUIDE.md
- Application Code: app.py (fully commented)

Happy customizing! 🎨
