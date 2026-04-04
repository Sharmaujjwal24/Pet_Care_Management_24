# Pet Care Management System
# A comprehensive Flask application for managing pets and appointments
# Features: User Authentication, Pet Management, Appointment Booking, Admin Panel

from flask import Flask, render_template, request, redirect, url_for, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
from datetime import datetime
from functools import wraps

# Initialize Flask app
app = Flask(__name__)
app.secret_key = 'your_secret_key_change_this_in_production'

# Database configuration
DATABASE = 'petcare.db'

# ==================== DATABASE FUNCTIONS ====================

def get_db_connection():
    """
    Establish connection to SQLite database
    Returns a connection object with row factory for easier access
    """
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """
    Initialize database with required tables
    Creates schemas for users, pets, and appointments
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Users table with authentication details
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            is_admin INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Pets table linked to users
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS pets (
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
        )
    ''')
    
    # Appointments table for pet care bookings
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS appointments (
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
        )
    ''')
    
    conn.commit()
    conn.close()

def create_default_admin():
    """
    Create default admin user if it doesn't already exist
    Admin Credentials: username=admin, password=Admin@2026
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        # Check if admin already exists
        cursor.execute('SELECT * FROM users WHERE username = ?', ('admin',))
        admin_exists = cursor.fetchone()
        
        if not admin_exists:
            # Create admin user with hashed password
            admin_password = generate_password_hash('Admin@2026')
            cursor.execute(
                'INSERT INTO users (username, email, password, is_admin) VALUES (?, ?, ?, ?)',
                ('admin', 'admin@petcareapp.com', admin_password, 1)
            )
            conn.commit()
            print('\n' + '='*70)
            print('✅ ADMIN USER CREATED SUCCESSFULLY')
            print('='*70)
            print('📧 Username: admin')
            print('🔐 Password: Admin@2026')
            print('📨 Email: admin@petcareapp.com')
            print('⚙️ Access: Full Admin Privileges')
            print('='*70 + '\n')
        else:
            print('\n✅ Admin user already exists\n')
    
    except Exception as e:
        print(f'\n❌ Error creating admin: {str(e)}\n')
    
    finally:
        conn.close()

# ==================== AUTHENTICATION ROUTES ====================

@app.route('/register', methods=['GET', 'POST'])
def register():
    """
    Handle user registration
    GET: Display registration form
    POST: Create new user account
    """
    if request.method == 'POST':
        username = request.form.get('username')
        email = request.form.get('email')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')
        
        # Validation
        if not username or not email or not password:
            return render_template('register.html', error='All fields are required')
        
        if password != confirm_password:
            return render_template('register.html', error='Passwords do not match')
        
        if len(password) < 6:
            return render_template('register.html', error='Password must be at least 6 characters')
        
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            # Hash password for security
            hashed_password = generate_password_hash(password)
            
            cursor.execute(
                'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
                (username, email, hashed_password)
            )
            conn.commit()
            conn.close()
            
            return redirect(url_for('login'))
        
        except sqlite3.IntegrityError:
            return render_template('register.html', error='Username or email already exists')
    
    return render_template('register.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    """
    Handle user login
    GET: Display login form
    POST: Authenticate user and start session
    """
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        
        if not username or not password:
            return render_template('login.html', error='Username and password required')
        
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
        user = cursor.fetchone()
        conn.close()
        
        # Verify password if user exists
        if user and check_password_hash(user['password'], password):
            session['user_id'] = user['id']
            session['username'] = user['username']
            session['is_admin'] = user['is_admin']
            
            return redirect(url_for('dashboard'))
        else:
            return render_template('login.html', error='Invalid username or password')
    
    return render_template('login.html')

@app.route('/logout')
def logout():
    """Clear user session and redirect to login"""
    session.clear()
    return redirect(url_for('login'))

# ==================== DECORATOR FUNCTIONS ====================

def login_required(f):
    """
    Decorator to check if user is logged in
    Redirects to login if not authenticated
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    """
    Decorator to check if user is an admin
    Redirects to dashboard if not authorized
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session or not session.get('is_admin'):
            return redirect(url_for('dashboard'))
        return f(*args, **kwargs)
    return decorated_function

# ==================== MAIN ROUTES ====================

@app.route('/')
def index():
    """Redirect to login or dashboard based on session"""
    if 'user_id' in session:
        return redirect(url_for('dashboard'))
    return redirect(url_for('login'))

@app.route('/dashboard')
@login_required
def dashboard():
    """
    User dashboard showing their pets and appointments
    Displays overview of all user activities
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Fetch user's pets
    cursor.execute('SELECT * FROM pets WHERE user_id = ? ORDER BY created_at DESC', 
                   (session['user_id'],))
    pets = cursor.fetchall()
    
    # Fetch user's upcoming appointments
    cursor.execute('''
        SELECT a.*, p.name as pet_name 
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        WHERE a.user_id = ?
        ORDER BY a.appointment_date, a.appointment_time
    ''', (session['user_id'],))
    appointments = cursor.fetchall()
    
    conn.close()
    
    return render_template('dashboard.html', 
                         pets=pets, 
                         appointments=appointments,
                         username=session.get('username'))

# ==================== PET MANAGEMENT ROUTES ====================

@app.route('/add_pet', methods=['GET', 'POST'])
@login_required
def add_pet():
    """
    Add a new pet for the logged-in user
    GET: Display pet creation form
    POST: Save new pet to database
    """
    if request.method == 'POST':
        name = request.form.get('name')
        species = request.form.get('species')
        breed = request.form.get('breed')
        age = request.form.get('age')
        weight = request.form.get('weight')
        health_notes = request.form.get('health_notes')
        
        # Validation
        if not name or not species or not breed:
            return render_template('add_pet.html', error='Name, species, and breed are required')
        
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO pets (user_id, name, species, breed, age, weight, health_notes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (session['user_id'], name, species, breed, age or None, weight or None, health_notes))
            
            conn.commit()
            conn.close()
            
            return redirect(url_for('dashboard'))
        
        except Exception as e:
            return render_template('add_pet.html', error=f'Error adding pet: {str(e)}')
    
    return render_template('add_pet.html')

@app.route('/edit_pet/<int:pet_id>', methods=['GET', 'POST'])
@login_required
def edit_pet(pet_id):
    """
    Edit an existing pet's information
    GET: Display edit form with current details
    POST: Update pet information in database
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verify pet belongs to current user
    cursor.execute('SELECT * FROM pets WHERE id = ? AND user_id = ?', 
                   (pet_id, session['user_id']))
    pet = cursor.fetchone()
    
    if not pet:
        conn.close()
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        name = request.form.get('name')
        species = request.form.get('species')
        breed = request.form.get('breed')
        age = request.form.get('age')
        weight = request.form.get('weight')
        health_notes = request.form.get('health_notes')
        
        cursor.execute('''
            UPDATE pets 
            SET name = ?, species = ?, breed = ?, age = ?, weight = ?, health_notes = ?
            WHERE id = ?
        ''', (name, species, breed, age or None, weight or None, health_notes, pet_id))
        
        conn.commit()
        conn.close()
        
        return redirect(url_for('dashboard'))
    
    conn.close()
    return render_template('edit_pet.html', pet=pet)

@app.route('/delete_pet/<int:pet_id>', methods=['POST'])
@login_required
def delete_pet(pet_id):
    """
    Delete a pet and its associated appointments
    Only allows deletion by pet owner
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verify ownership
    cursor.execute('SELECT * FROM pets WHERE id = ? AND user_id = ?', 
                   (pet_id, session['user_id']))
    pet = cursor.fetchone()
    
    if pet:
        # Delete appointments first (due to foreign key)
        cursor.execute('DELETE FROM appointments WHERE pet_id = ?', (pet_id,))
        # Delete pet
        cursor.execute('DELETE FROM pets WHERE id = ?', (pet_id,))
        conn.commit()
    
    conn.close()
    return redirect(url_for('dashboard'))

# ==================== APPOINTMENT ROUTES ====================

@app.route('/book_appointment', methods=['GET', 'POST'])
@login_required
def book_appointment():
    """
    Book an appointment for a pet
    GET: Display appointment booking form with user's pets
    POST: Create new appointment
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    if request.method == 'POST':
        pet_id = request.form.get('pet_id')
        appointment_date = request.form.get('appointment_date')
        appointment_time = request.form.get('appointment_time')
        service_type = request.form.get('service_type')
        notes = request.form.get('notes')
        
        # Validation
        if not pet_id or not appointment_date or not appointment_time or not service_type:
            cursor.execute('SELECT * FROM pets WHERE user_id = ?', (session['user_id'],))
            pets = cursor.fetchall()
            conn.close()
            return render_template('book_appointment.html', 
                                 pets=pets, 
                                 error='All fields are required')
        
        # Verify pet belongs to user
        cursor.execute('SELECT * FROM pets WHERE id = ? AND user_id = ?', 
                       (pet_id, session['user_id']))
        pet = cursor.fetchone()
        
        if not pet:
            cursor.execute('SELECT * FROM pets WHERE user_id = ?', (session['user_id'],))
            pets = cursor.fetchall()
            conn.close()
            return render_template('book_appointment.html', 
                                 pets=pets, 
                                 error='Invalid pet selected')
        
        try:
            cursor.execute('''
                INSERT INTO appointments 
                (pet_id, user_id, appointment_date, appointment_time, service_type, notes)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (pet_id, session['user_id'], appointment_date, appointment_time, service_type, notes))
            
            conn.commit()
            conn.close()
            
            return redirect(url_for('dashboard'))
        
        except Exception as e:
            cursor.execute('SELECT * FROM pets WHERE user_id = ?', (session['user_id'],))
            pets = cursor.fetchall()
            conn.close()
            return render_template('book_appointment.html', 
                                 pets=pets, 
                                 error=f'Error booking appointment: {str(e)}')
    
    # GET request - fetch user's pets
    cursor.execute('SELECT * FROM pets WHERE user_id = ?', (session['user_id'],))
    pets = cursor.fetchall()
    conn.close()
    
    return render_template('book_appointment.html', pets=pets)

@app.route('/cancel_appointment/<int:appointment_id>', methods=['POST'])
@login_required
def cancel_appointment(appointment_id):
    """
    Cancel an appointment
    Only allows cancellation by appointment owner
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Verify ownership
    cursor.execute('SELECT * FROM appointments WHERE id = ? AND user_id = ?', 
                   (appointment_id, session['user_id']))
    appointment = cursor.fetchone()
    
    if appointment:
        cursor.execute('UPDATE appointments SET status = ? WHERE id = ?', 
                       ('cancelled', appointment_id))
        conn.commit()
    
    conn.close()
    return redirect(url_for('dashboard'))

# ==================== ADMIN ROUTES ====================

@app.route('/admin')
@admin_required
def admin_panel():
    """
    Admin dashboard for managing users and appointments
    Shows system-wide statistics and user management options
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Fetch all users
    cursor.execute('SELECT * FROM users ORDER BY created_at DESC')
    users = cursor.fetchall()
    
    # Fetch all appointments
    cursor.execute('''
        SELECT a.*, p.name as pet_name, u.username
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        JOIN users u ON a.user_id = u.id
        ORDER BY a.appointment_date DESC
    ''')
    all_appointments = cursor.fetchall()
    
    # Calculate statistics
    cursor.execute('SELECT COUNT(*) as count FROM users')
    user_count = cursor.fetchone()['count']
    
    cursor.execute('SELECT COUNT(*) as count FROM pets')
    pet_count = cursor.fetchone()['count']
    
    cursor.execute('SELECT COUNT(*) as count FROM appointments WHERE status = "pending"')
    pending_appointments = cursor.fetchone()['count']
    
    conn.close()
    
    return render_template('admin_panel.html',
                         users=users,
                         all_appointments=all_appointments,
                         user_count=user_count,
                         pet_count=pet_count,
                         pending_appointments=pending_appointments)

@app.route('/admin/make_admin/<int:user_id>', methods=['POST'])
@admin_required
def make_admin(user_id):
    """
    Promote a user to admin status
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('UPDATE users SET is_admin = 1 WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    
    return redirect(url_for('admin_panel'))

@app.route('/admin/remove_admin/<int:user_id>', methods=['POST'])
@admin_required
def remove_admin(user_id):
    """
    Remove admin privileges from a user
    Prevents self-demotion
    """
    # Prevent removing own admin status
    if user_id == session.get('user_id'):
        return redirect(url_for('admin_panel'))
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('UPDATE users SET is_admin = 0 WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    
    return redirect(url_for('admin_panel'))

@app.route('/admin/approve_appointment/<int:appointment_id>', methods=['POST'])
@admin_required
def approve_appointment(appointment_id):
    """
    Update appointment status to approved
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('UPDATE appointments SET status = ? WHERE id = ?', 
                   ('approved', appointment_id))
    conn.commit()
    conn.close()
    
    return redirect(url_for('admin_panel'))

@app.route('/admin/delete_user/<int:user_id>', methods=['POST'])
@admin_required
def delete_user(user_id):
    """
    Delete a user account and all associated data
    Prevents self-deletion
    """
    # Prevent deleting own account
    if user_id == session.get('user_id'):
        return redirect(url_for('admin_panel'))
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Delete user and cascading data
    cursor.execute('DELETE FROM users WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    
    return redirect(url_for('admin_panel'))

# ==================== API ROUTES ====================

@app.route('/api/appointments', methods=['GET'])
@login_required
def get_appointments_api():
    """
    REST API endpoint to fetch user's appointments
    Returns JSON formatted appointment data
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT a.*, p.name as pet_name 
        FROM appointments a
        JOIN pets p ON a.pet_id = p.id
        WHERE a.user_id = ?
        ORDER BY a.appointment_date, a.appointment_time
    ''', (session['user_id'],))
    
    appointments = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify(appointments)

@app.route('/api/pets', methods=['GET'])
@login_required
def get_pets_api():
    """
    REST API endpoint to fetch user's pets
    Returns JSON formatted pet data
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM pets WHERE user_id = ?', (session['user_id'],))
    pets = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify(pets)

# ==================== ERROR HANDLING ====================

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors gracefully"""
    return render_template('404.html'), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors gracefully"""
    return render_template('500.html'), 500

# ==================== APPLICATION STARTUP ====================

if __name__ == '__main__':
    # Initialize database if it doesn't exist
    if not os.path.exists(DATABASE):
        init_db()
        print("📦 Database initialized!")
    
    # Create default admin user
    create_default_admin()
    
    # Run Flask development server
    # For production, use a proper WSGI server like Gunicorn
    app.run(debug=True, host='localhost', port=5000)
