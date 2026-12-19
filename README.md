# Pet Care Management System

A Flask and SQLite web application for managing pet profiles, health information, and veterinary appointments.

## Project source

The application is maintained in [Pet_Care_Management_24-master](./Pet_Care_Management_24-master/).

## Features

- User registration and login
- Pet profile management
- Appointment booking and status tracking
- Admin dashboard and user management
- Responsive interface

## Tech stack

- Python
- Flask
- SQLite
- HTML, CSS, JavaScript

## Run locally

1. Open the project directory:
   `cd Pet_Care_Management_24-master`
2. Install dependencies:
   `pip install -r requirements.txt`
3. Set a development secret key (recommended):
   `SECRET_KEY=replace-with-a-random-value`
4. Start the application:
   `python app.py`
5. Open `http://127.0.0.1:5000`.

For production, use a WSGI server such as Gunicorn and configure `SECRET_KEY` in the hosting provider's environment settings.

## Documentation

- [Detailed README](./Pet_Care_Management_24-master/README.md)
- [API documentation](./Pet_Care_Management_24-master/API_DOCUMENTATION.md)
- [Deployment guide](./Pet_Care_Management_24-master/DEPLOYMENT.md)
- [Database guide](./Pet_Care_Management_24-master/DATABASE_GUIDE.md)
- [Quick start](./Pet_Care_Management_24-master/QUICKSTART.md)

## Note

Do not commit local databases, virtual environments, environment files, or generated Python cache files. Configure persistent storage for SQLite when deploying to a host with ephemeral filesystems.
