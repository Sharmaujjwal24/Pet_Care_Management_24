# 📡 API Documentation

Complete API documentation for Pet Care Management System REST endpoints.

---

## Table of Contents
- [Authentication](#authentication)
- [Users](#users)
- [Pets](#pets)
- [Appointments](#appointments)
- [Admin](#admin)
- [Error Handling](#error-handling)
- [Examples](#examples)

---

## Authentication

### Session-Based Authentication

This API uses Flask session-based authentication. All authenticated endpoints require a valid login session.

**Session Cookie**: `session=<encrypted_session_data>`

### How to Authenticate
1. POST to `/login` with username and password
2. Session cookie is automatically set
3. Use this session for subsequent requests
4. Session persists until logout

---

## Users

### Register User
**Endpoint:** `POST /register`

**Parameters:**
```json
{
    "username": "string (3-20 chars, unique)",
    "email": "string (valid email, unique)",
    "password": "string (min 6 chars)",
    "confirm_password": "string (must match password)"
}
```

**Response:** Redirects to login on success

**Error Responses:**
- 400: Validation errors (username exists, email exists, password mismatch)
- 400: Password too short

**Example:**
```bash
curl -X POST http://localhost:5000/register \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=john_doe&email=john@example.com&password=securepass123&confirm_password=securepass123"
```

---

### Login User
**Endpoint:** `POST /login`

**Parameters:**
```json
{
    "username": "string",
    "password": "string"
}
```

**Response:** Redirects to dashboard on success, sets session cookie

**Error Responses:**
- 401: Invalid username or password

**Example:**
```bash
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -c cookies.txt \
  -d "username=john_doe&password=securepass123"
```

---

### Logout User
**Endpoint:** `GET /logout`

**Parameters:** None

**Response:** Redirects to login, clears session

**Example:**
```bash
curl http://localhost:5000/logout -b cookies.txt
```

---

## Pets

### Get All User Pets (API)
**Endpoint:** `GET /api/pets`

**Authentication:** Required (session)

**Response:**
```json
[
    {
        "id": 1,
        "user_id": 1,
        "name": "Buddy",
        "species": "Dog",
        "breed": "Golden Retriever",
        "age": 3,
        "weight": 30.5,
        "health_notes": "Allergic to chicken",
        "created_at": "2026-03-20 10:30:45"
    },
    {
        "id": 2,
        "user_id": 1,
        "name": "Whiskers",
        "species": "Cat",
        "breed": "Persian",
        "age": 2,
        "weight": 4.2,
        "health_notes": null,
        "created_at": "2026-03-21 14:15:30"
    }
]
```

**Example:**
```bash
curl http://localhost:5000/api/pets \
  -b cookies.txt \
  -H "Accept: application/json"
```

---

### Add Pet
**Endpoint:** `POST /add_pet`

**Authentication:** Required (session)

**Parameters:**
```json
{
    "name": "string (required)",
    "species": "string (required) - Dog|Cat|Bird|Rabbit|Hamster|Other",
    "breed": "string (required)",
    "age": "integer (optional, years)",
    "weight": "float (optional, kg)",
    "health_notes": "string (optional)"
}
```

**Response:** Redirects to dashboard on success

**Error Responses:**
- 400: Missing required fields
- 401: Not authenticated

**Example:**
```bash
curl -X POST http://localhost:5000/add_pet \
  -b cookies.txt \
  -d "name=Buddy&species=Dog&breed=Golden Retriever&age=3&weight=30.5&health_notes=Allergic%20to%20chicken"
```

---

### Update Pet
**Endpoint:** `POST /edit_pet/<pet_id>`

**Authentication:** Required (session, must be pet owner)

**Parameters:**
```json
{
    "name": "string (required)",
    "species": "string (required)",
    "breed": "string (required)",
    "age": "integer (optional)",
    "weight": "float (optional)",
    "health_notes": "string (optional)"
}
```

**Response:** Redirects to dashboard on success

**Error Responses:**
- 403: Not authorized to edit this pet
- 404: Pet not found

**Example:**
```bash
curl -X POST http://localhost:5000/edit_pet/1 \
  -b cookies.txt \
  -d "name=Buddy&species=Dog&breed=Golden Retriever&age=4&weight=31.0"
```

---

### Delete Pet
**Endpoint:** `POST /delete_pet/<pet_id>`

**Authentication:** Required (session, must be pet owner)

**Response:** Redirects to dashboard on success

**Error Responses:**
- 403: Not authorized to delete this pet
- 404: Pet not found

**Example:**
```bash
curl -X POST http://localhost:5000/delete_pet/1 \
  -b cookies.txt
```

---

## Appointments

### Get All User Appointments (API)
**Endpoint:** `GET /api/appointments`

**Authentication:** Required (session)

**Response:**
```json
[
    {
        "id": 1,
        "pet_id": 1,
        "user_id": 1,
        "appointment_date": "2026-04-15",
        "appointment_time": "14:30",
        "service_type": "Health Checkup",
        "status": "pending",
        "notes": "Regular checkup",
        "pet_name": "Buddy",
        "created_at": "2026-03-22 09:00:00"
    }
]
```

**Example:**
```bash
curl http://localhost:5000/api/appointments \
  -b cookies.txt \
  -H "Accept: application/json"
```

---

### Book Appointment
**Endpoint:** `POST /book_appointment`

**Authentication:** Required (session)

**Parameters:**
```json
{
    "pet_id": "integer (required, must belong to user)",
    "appointment_date": "date (required, YYYY-MM-DD, must be future date)",
    "appointment_time": "time (required, HH:MM)",
    "service_type": "string (required) - Vaccination|Health Checkup|Grooming|Dental Cleaning|Surgery|Other",
    "notes": "string (optional)"
}
```

**Response:** Redirects to dashboard on success

**Error Responses:**
- 400: Missing required fields
- 403: Pet does not belong to user
- 401: Not authenticated

**Example:**
```bash
curl -X POST http://localhost:5000/book_appointment \
  -b cookies.txt \
  -d "pet_id=1&appointment_date=2026-04-15&appointment_time=14:30&service_type=Health Checkup&notes=Regular checkup"
```

---

### Cancel Appointment
**Endpoint:** `POST /cancel_appointment/<appointment_id>`

**Authentication:** Required (session, must be appointment owner)

**Response:** Redirects to dashboard on success

**Error Responses:**
- 403: Not authorized to cancel
- 404: Appointment not found

**Example:**
```bash
curl -X POST http://localhost:5000/cancel_appointment/1 \
  -b cookies.txt
```

---

## Admin

### Get Admin Panel
**Endpoint:** `GET /admin`

**Authentication:** Required (admin session)

**Response:** HTML admin panel

**Error Responses:**
- 403: Not admin user
- 401: Not authenticated

---

### Approve Appointment
**Endpoint:** `POST /admin/approve_appointment/<appointment_id>`

**Authentication:** Required (admin session)

**Response:** Redirects to admin panel

**Error Responses:**
- 403: Not admin
- 404: Appointment not found

**Example:**
```bash
curl -X POST http://localhost:5000/admin/approve_appointment/1 \
  -b cookies.txt
```

---

### Make User Admin
**Endpoint:** `POST /admin/make_admin/<user_id>`

**Authentication:** Required (admin session)

**Response:** Redirects to admin panel

**Error Responses:**
- 403: Not admin
- 404: User not found

**Example:**
```bash
curl -X POST http://localhost:5000/admin/make_admin/5 \
  -b cookies.txt
```

---

### Remove User Admin
**Endpoint:** `POST /admin/remove_admin/<user_id>`

**Authentication:** Required (admin session)

**Response:** Redirects to admin panel

**Error Responses:**
- 403: Not admin
- 404: User not found
- 403: Cannot demote yourself

**Example:**
```bash
curl -X POST http://localhost:5000/admin/remove_admin/5 \
  -b cookies.txt
```

---

### Delete User
**Endpoint:** `POST /admin/delete_user/<user_id>`

**Authentication:** Required (admin session)

**Response:** Redirects to admin panel

**Error Responses:**
- 403: Not admin
- 404: User not found
- 403: Cannot delete yourself

**Example:**
```bash
curl -X POST http://localhost:5000/admin/delete_user/5 \
  -b cookies.txt
```

---

## Error Handling

### Error Response Format

**HTTP Status Codes:**
- `200 OK` - Request successful
- `400 Bad Request` - Invalid parameters
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Authorization failed
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Examples

### Complete Login and API Call Sequence

```bash
#!/bin/bash

# 1. Register user
curl -X POST http://localhost:5000/register \
  -c cookies.txt \
  -d "username=john_doe&email=john@example.com&password=pass123&confirm_password=pass123"

# 2. Login user
curl -X POST http://localhost:5000/login \
  -b cookies.txt \
  -c cookies.txt \
  -d "username=john_doe&password=pass123"

# 3. Add a pet
curl -X POST http://localhost:5000/add_pet \
  -b cookies.txt \
  -d "name=Buddy&species=Dog&breed=Golden Retriever&age=3&weight=30"

# 4. Get all pets
curl http://localhost:5000/api/pets \
  -b cookies.txt \
  -H "Accept: application/json"

# 5. Book appointment
curl -X POST http://localhost:5000/book_appointment \
  -b cookies.txt \
  -d "pet_id=1&appointment_date=2026-04-15&appointment_time=14:30&service_type=Health Checkup"

# 6. Get appointments
curl http://localhost:5000/api/appointments \
  -b cookies.txt \
  -H "Accept: application/json"

# 7. Logout
curl http://localhost:5000/logout \
  -b cookies.txt
```

---

### Using Python Requests

```python
import requests
import json

BASE_URL = 'http://localhost:5000'
session = requests.Session()

# Register
response = session.post(f'{BASE_URL}/register', data={
    'username': 'john_doe',
    'email': 'john@example.com',
    'password': 'pass123',
    'confirm_password': 'pass123'
})

# Login
response = session.post(f'{BASE_URL}/login', data={
    'username': 'john_doe',
    'password': 'pass123'
})

# Get pets
response = session.get(f'{BASE_URL}/api/pets')
pets = response.json()
print(json.dumps(pets, indent=2))

# Add pet
response = session.post(f'{BASE_URL}/add_pet', data={
    'name': 'Buddy',
    'species': 'Dog',
    'breed': 'Golden Retriever',
    'age': 3,
    'weight': 30
})

# Book appointment
response = session.post(f'{BASE_URL}/book_appointment', data={
    'pet_id': 1,
    'appointment_date': '2026-04-15',
    'appointment_time': '14:30',
    'service_type': 'Health Checkup',
    'notes': 'Regular checkup'
})

# Logout
response = session.get(f'{BASE_URL}/logout')
```

---

### Using JavaScript Fetch

```javascript
const BASE_URL = 'http://localhost:5000';

async function login(username, password) {
    const response = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `username=${username}&password=${password}`
    });
    return response;
}

async function getPets() {
    const response = await fetch(`${BASE_URL}/api/pets`, {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Accept': 'application/json'
        }
    });
    return await response.json();
}

async function bookAppointment(petId, date, time, serviceType) {
    const response = await fetch(`${BASE_URL}/book_appointment`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: `pet_id=${petId}&appointment_date=${date}&appointment_time=${time}&service_type=${serviceType}`
    });
    return response;
}

// Usage
(async () => {
    await login('john_doe', 'pass123');
    const pets = await getPets();
    console.log(pets);
})();
```

---

### Using cURL with Headers

```bash
# Get appointments with pretty output
curl http://localhost:5000/api/appointments \
  -b cookies.txt \
  -H "Accept: application/json" \
  -H "User-Agent: MyPetCareApp/1.0" \
  | json_pp

# POST with JSON (if endpoint supports it)
curl -X POST http://localhost:5000/add_pet \
  -b cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"name":"Buddy","species":"Dog","breed":"Golden Retriever","age":3,"weight":30}'
```

---

## Rate Limiting

Currently, no rate limiting is implemented. For production, consider implementing:

```python
# Install flask-limiter
pip install flask-limiter

# Add to routes
@app.route('/api/pets')
@limiter.limit("60 per minute")
def get_pets_api():
    # ...
```

---

## CORS Support

To enable CORS for cross-origin requests:

```bash
pip install flask-cors
```

```python
from flask_cors import CORS
CORS(app)
```

---

## Pagination

Currently not implemented. For large datasets, consider adding:

```python
@app.route('/api/appointments')
def get_appointments_api():
    page = request.args.get('page', 1, type=int)
    per_page = 10
    # ...
    appointments = appointments[(page-1)*per_page:page*per_page]
    return jsonify({
        'data': appointments,
        'page': page,
        'total': len(all_appointments)
    })
```

---

## Versioning

For API versioning, modify routes:

```python
@app.route('/api/v1/pets')
def get_pets_v1():
    # Version 1 implementation

@app.route('/api/v2/pets')
def get_pets_v2():
    # Version 2 implementation
```

---

## Testing the API

### Using Postman

1. Import collection: [Download Pet Care Postman Collection](link)
2. Set environment variables: `base_url`
3. Run requests in order

### Using Insomnia

1. Create new workspace
2. Add requests with BASE_URL
3. Test each endpoint

---

For more information:
- Main README: README.md
- Database Guide: DATABASE_GUIDE.md
- Backend Code: app.py

Happy API exploring! 🚀
