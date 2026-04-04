# 💾 Database Reference Guide

## Database File Location
```
c:\new app\petcare.db
```

## Opening the Database

### Option 1: Using Python (Recommended for this project)
```python
import sqlite3

# Connect to database
conn = sqlite3.connect('petcare.db')
cursor = conn.cursor()

# Example: View all users
cursor.execute('SELECT * FROM users')
users = cursor.fetchall()
for user in users:
    print(user)

conn.close()
```

### Option 2: Using SQLite Browser
- Download: https://sqlitebrowser.org/
- Open `petcare.db` file
- Browse and edit tables visually

### Option 3: Using Command Line
```bash
sqlite3 petcare.db
sqlite> .tables
sqlite> SELECT * FROM users;
sqlite> .quit
```

---

## Database Schema

### 📋 USERS Table

**Purpose**: Store user account information

**Columns**:
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PRIMARY KEY | Unique user ID |
| username | TEXT UNIQUE | Login username |
| email | TEXT UNIQUE | User email address |
| password | TEXT | Hashed password |
| is_admin | INTEGER | Admin status (0=user, 1=admin) |
| created_at | TIMESTAMP | Account creation time |

**Useful Queries**:

```sql
-- View all users
SELECT * FROM users;

-- View specific user
SELECT * FROM users WHERE username = 'john_doe';

-- Count total users
SELECT COUNT(*) as total_users FROM users;

-- Promote user to admin
UPDATE users SET is_admin = 1 WHERE username = 'john_doe';

-- Demote user from admin
UPDATE users SET is_admin = 0 WHERE username = 'john_doe';

-- Delete user and all data
DELETE FROM users WHERE id = 1;

-- View all admins
SELECT * FROM users WHERE is_admin = 1;

-- Find user by email
SELECT * FROM users WHERE email = 'john@example.com';
```

---

### 🐾 PETS Table

**Purpose**: Store pet information for each user

**Columns**:
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PRIMARY KEY | Unique pet ID |
| user_id | INTEGER FOREIGN KEY | Owner's user ID |
| name | TEXT | Pet's name |
| species | TEXT | Type (Dog, Cat, etc) |
| breed | TEXT | Pet's breed |
| age | INTEGER | Age in years |
| weight | REAL | Weight in kg |
| health_notes | TEXT | Special health info |
| created_at | TIMESTAMP | Creation time |

**Useful Queries**:

```sql
-- View all pets
SELECT * FROM pets;

-- View pets for specific user
SELECT * FROM pets WHERE user_id = 1;

-- View pet details with owner info
SELECT p.*, u.username 
FROM pets p 
JOIN users u ON p.user_id = u.id;

-- Count pets by species
SELECT species, COUNT(*) as count 
FROM pets 
GROUP BY species;

-- Find pets with health notes
SELECT * FROM pets WHERE health_notes IS NOT NULL;

-- Update pet information
UPDATE pets 
SET age = 5, weight = 25.5 
WHERE id = 1;

-- Delete specific pet
DELETE FROM pets WHERE id = 1;

-- Find oldest pet
SELECT * FROM pets ORDER BY age DESC LIMIT 1;
```

---

### 📅 APPOINTMENTS Table

**Purpose**: Store appointment bookings for pets

**Columns**:
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PRIMARY KEY | Unique appointment ID |
| pet_id | INTEGER FOREIGN KEY | Pet being seen |
| user_id | INTEGER FOREIGN KEY | Owner's user ID |
| appointment_date | DATE | Appointment date |
| appointment_time | TIME | Appointment time |
| service_type | TEXT | Type of service |
| status | TEXT | pending/approved/cancelled |
| notes | TEXT | Additional notes |
| created_at | TIMESTAMP | Creation time |

**Service Types**:
- Vaccination
- Health Checkup
- Grooming
- Dental Cleaning
- Surgery
- Other

**Appointment Status**:
- `pending` - Awaiting approval
- `approved` - Confirmed
- `cancelled` - Cancelled by user

**Useful Queries**:

```sql
-- View all appointments
SELECT * FROM appointments;

-- View pending appointments
SELECT * FROM appointments WHERE status = 'pending';

-- View approved appointments
SELECT * FROM appointments WHERE status = 'approved';

-- Appointments for specific user
SELECT * FROM appointments WHERE user_id = 1;

-- Appointments for specific pet
SELECT * FROM appointments WHERE pet_id = 1;

-- View appointments with pet and user details
SELECT 
    a.id,
    u.username,
    p.name as pet_name,
    a.appointment_date,
    a.appointment_time,
    a.service_type,
    a.status
FROM appointments a
JOIN users u ON a.user_id = u.id
JOIN pets p ON a.pet_id = p.id
ORDER BY a.appointment_date;

-- Count appointments by status
SELECT status, COUNT(*) as count 
FROM appointments 
GROUP BY status;

-- Upcoming appointments (next 7 days)
SELECT * FROM appointments 
WHERE appointment_date >= DATE('now') 
  AND appointment_date <= DATE('now', '+7 days')
ORDER BY appointment_date;

-- Approve appointment
UPDATE appointments SET status = 'approved' WHERE id = 1;

-- Cancel appointment
UPDATE appointments SET status = 'cancelled' WHERE id = 1;

-- Delete appointment
DELETE FROM appointments WHERE id = 1;

-- Count appointments by service type
SELECT service_type, COUNT(*) as count 
FROM appointments 
GROUP BY service_type;
```

---

## 🔍 Advanced Queries

### Statistics & Reports

```sql
-- Total system statistics
SELECT 
    (SELECT COUNT(*) FROM users) as total_users,
    (SELECT COUNT(*) FROM pets) as total_pets,
    (SELECT COUNT(*) FROM appointments) as total_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'pending') as pending_appointments,
    (SELECT COUNT(*) FROM appointments WHERE status = 'approved') as approved_appointments;

-- User with most pets
SELECT u.username, COUNT(p.id) as pet_count
FROM users u
LEFT JOIN pets p ON u.id = p.user_id
GROUP BY u.id
ORDER BY pet_count DESC
LIMIT 1;

-- Most common pet species
SELECT species, COUNT(*) as count
FROM pets
GROUP BY species
ORDER BY count DESC;

-- Most booked service
SELECT service_type, COUNT(*) as count
FROM appointments
GROUP BY service_type
ORDER BY count DESC;

-- Appointments by user
SELECT u.username, COUNT(a.id) as appointment_count
FROM users u
LEFT JOIN appointments a ON u.id = a.user_id
GROUP BY u.id
ORDER BY appointment_count DESC;

-- Average pet weight by species
SELECT species, AVG(weight) as avg_weight
FROM pets
GROUP BY species;

-- Users and their pets count
SELECT u.username, COUNT(p.id) as pet_count
FROM users u
LEFT JOIN pets p ON u.id = p.user_id
GROUP BY u.id;
```

---

## ⚠️ Important Notes

### Safety Tips

1. **Always Backup** before making direct edits
2. **Test Queries First** on a copy
3. **Use Transactions** for bulk changes:
   ```sql
   BEGIN TRANSACTION;
   UPDATE users SET is_admin = 1 WHERE id = 5;
   COMMIT;
   ```

4. **Check Foreign Keys**:
   ```sql
   -- Ensure user exists before assigning pet
   SELECT * FROM users WHERE id = 1;
   ```

### Password Hashing

Passwords are stored as hashes, not plain text. Example:
```
Original: password123
Stored: pbkdf2:sha256:600000$aBcDeFgH$aBcDeFgHiJkLmNoPqRsTuVwXyZ...
```

To create a hashed password for direct inserting:
```python
from werkzeug.security import generate_password_hash

hashed = generate_password_hash('mypassword')
print(hashed)
# Use this value in INSERT statement
```

---

## 🔄 Restore Database

If database gets corrupted or you want to reset:

```bash
# Delete the database file
del petcare.db

# Run the app - it will auto-create new database
python app.py
```

---

## 📊 Export Data

### Export to CSV

```python
import csv
import sqlite3

conn = sqlite3.connect('petcare.db')
cursor = conn.cursor()

# Export users
cursor.execute('SELECT * FROM users')
users = cursor.fetchall()

with open('users.csv', 'w', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(['ID', 'Username', 'Email', 'Admin', 'Created'])
    writer.writerows(users)

conn.close()
```

### Export to JSON

```python
import json
import sqlite3

conn = sqlite3.connect('petcare.db')
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

cursor.execute('SELECT * FROM pets')
pets = [dict(row) for row in cursor.fetchall()]

with open('pets.json', 'w') as f:
    json.dump(pets, f, indent=2)

conn.close()
```

---

## 🛠️ Maintenance

### Check Database Integrity

```bash
sqlite3 petcare.db "PRAGMA integrity_check;"
```

### Optimize Database

```bash
sqlite3 petcare.db "VACUUM;"
```

### View Database Size

```bash
# Windows
dir petcare.db

# Mac/Linux
ls -lh petcare.db
```

---

## 📚 Useful SQLite Commands

```sql
-- Show table structure
PRAGMA table_info(users);

-- Show all tables
.tables

-- Show schema
.schema

-- Export to SQL file
.dump > backup.sql

-- Import from SQL file
.read backup.sql

-- Show database info
PRAGMA database_list;

-- Exit database
.quit
```

---

## 🔐 Security Considerations

1. **Don't share database file** - Contains password hashes
2. **Backup regularly** - Prevent data loss
3. **Don't modify passwords directly** - Always hash them
4. **Use transactions** for bulk operations
5. **Validate data** before inserting

---

For more information, see:
- Main README: README.md
- Quick Start: QUICKSTART.md
- Application: app.py

Happy database exploring! 🗄️
