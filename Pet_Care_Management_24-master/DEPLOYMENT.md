# 🚀 Production Deployment Guide

Guide for deploying Pet Care Management System to production.

---

## ⚠️ Pre-Deployment Checklist

- [ ] Change `secret_key` in `app.py`
- [ ] Set `debug=False`
- [ ] Test thoroughly on local machine
- [ ] Backup database
- [ ] Set up HTTPS/SSL certificate
- [ ] Configure environment variables
- [ ] Set up proper logging
- [ ] Test all features in production environment
- [ ] Set up monitoring and alerts

---

## 🔧 Production Server Setup

### Option 1: Deploy on Heroku (Easiest)

1. **Create Procfile**
```bash
# Create file named: Procfile
web: gunicorn app:app
```

2. **Install Gunicorn**
```bash
pip install gunicorn
```

3. **Update requirements.txt**
```bash
pip freeze > requirements.txt
```

4. **Initialize Git repository**
```bash
git init
git add .
git commit -m "Initial commit"
```

5. **Deploy to Heroku**
```bash
heroku create your-app-name
git push heroku main
```

### Option 2: AWS EC2

**Steps:**
1. Launch an EC2 instance (Ubuntu 20.04 LTS)
2. SSH into the instance
3. Install Python and dependencies:
   ```bash
   sudo apt update
   sudo apt install python3 python3-pip python3-venv nginx
   ```
4. Clone your repository
5. Create virtual environment
6. Install requirements
7. Run with Gunicorn and Nginx

**Nginx Configuration** (`/etc/nginx/sites-available/default`):
```nginx
server {
    listen 80 default_server;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /static {
        alias /path/to/project/static;
    }
}
```

### Option 3: DigitalOcean App Platform

1. Push code to GitHub
2. Connect DigitalOcean to GitHub
3. Create new App
4. Set buildpack to Python
5. Configure port to 5000
6. Deploy

---

## 🔒 Security Configuration

### 1. Set Secure Secret Key

```python
# In app.py - Generate strong secret key
import secrets
secret = secrets.token_hex(32)
print(secret)  # Use this value
```

Update `app.py`:
```python
app.secret_key = 'your-very-long-random-secret-key-from-above'
```

Or use environment variable:
```python
import os
app.secret_key = os.environ.get('SECRET_KEY', 'dev-key-change-this')
```

### 2. Enable HTTPS

Get free SSL from Let's Encrypt:
```bash
# On Ubuntu/Debian
sudo certbot certonly --standalone -d yourdomain.com
```

For production apps, use SSL/TLS with your hosting provider.

### 3. Disable Debug Mode

```python
# Change in app.py
if __name__ == '__main__':
    app.run(debug=False)  # Changed from True
```

### 4. Set Secure Headers

Add to `app.py`:
```python
@app.after_request
def set_security_headers(response):
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
    return response
```

### 5. Environment Variables

Create `.env` file:
```
SECRET_KEY=your-secret-key-here
DEBUG=False
DATABASE_URL=sqlite:///petcare.db
```

Use in `app.py`:
```python
from dotenv import load_dotenv
import os

load_dotenv()

app.secret_key = os.getenv('SECRET_KEY')
DEBUG = os.getenv('DEBUG', False)
```

---

## 📦 Production Dependencies

Update `requirements.txt` for production:

```
Flask==2.3.2
Werkzeug==2.3.6
gunicorn==21.2.0
python-dotenv==1.0.0
```

Install:
```bash
pip install -r requirements.txt
```

---

## 🗄️ Database Configuration

### Use PostgreSQL for Production

Install PostgreSQL:
```bash
pip install psycopg2-binary
```

Update `app.py`:
```python
import os
from urllib.parse import quote_plus

# For SQLite (development)
if os.getenv('ENV') == 'development':
    DATABASE = 'petcare.db'
    
# For PostgreSQL (production)
else:
    db_user = os.getenv('DB_USER')
    db_password = os.getenv('DB_PASSWORD')
    db_host = os.getenv('DB_HOST')
    db_name = os.getenv('DB_NAME')
    
    DATABASE = f'postgresql://{db_user}:{quote_plus(db_password)}@{db_host}/{db_name}'
```

---

## 📊 Monitoring & Logging

### Setup Logging

Add to `app.py`:
```python
import logging
from logging.handlers import RotatingFileHandler
import os

if not os.path.exists('logs'):
    os.mkdir('logs')

file_handler = RotatingFileHandler('logs/petcare.log', maxBytes=10240000, backupCount=10)
file_handler.setFormatter(logging.Formatter(
    '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
))
file_handler.setLevel(logging.INFO)
app.logger.addHandler(file_handler)
app.logger.setLevel(logging.INFO)
app.logger.info('Pet Care Management System startup')
```

### Add Error Tracking

Use Sentry for error tracking:
```bash
pip install sentry-sdk
```

Add to `app.py`:
```python
import sentry_sdk
from sentry_sdk.integrations.flask import FlaskIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FlaskIntegration()],
    traces_sample_rate=1.0
)
```

---

## 🚀 Running Production Server

### Using Gunicorn

```bash
# Basic
gunicorn app:app

# With workers
gunicorn -w 4 app:app

# Specify port
gunicorn -w 4 -b 0.0.0.0:8000 app:app

# Daemonize
gunicorn -w 4 -b 0.0.0.0:8000 --daemon app:app
```

### Using Waitress (Alternative)

```bash
pip install waitress
waitress-serve --port=8000 app:app
```

---

## 🔄 Backup Strategy

### Automated Daily Backup

Create `backup.py`:
```python
import shutil
import os
from datetime import datetime

def backup_database():
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_path = f"backups/petcare_{timestamp}.db"
    os.makedirs("backups", exist_ok=True)
    shutil.copy2("petcare.db", backup_path)
    print(f"Backup created: {backup_path}")

if __name__ == "__main__":
    backup_database()
```

Schedule with cron (Linux):
```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /usr/bin/python3 /path/to/backup.py
```

---

## 📡 Scaling Considerations

### Database Connection Pooling

```bash
pip install flask-sqlalchemy
```

For multiple processes, consider using PostgreSQL instead of SQLite.

### Caching

Add Redis for caching:
```bash
pip install redis flask-caching
```

```python
from flask_caching import Cache

cache = Cache(app, config={
    'CACHE_TYPE': 'redis',
    'CACHE_REDIS_URL': 'redis://localhost:6379/0'
})
```

---

## 🧪 Performance Testing

### Load Testing with Apache Bench

```bash
# Install Apache tools
sudo apt install apache2-utils

# Test login page
ab -n 100 -c 10 http://yourdomain.com/login

# n = requests, c = concurrent
```

### Using Locust

```bash
pip install locust
```

Create `locustfile.py`:
```python
from locust import HttpUser, task, between

class PetCareUser(HttpUser):
    wait_time = between(1, 3)
    
    @task
    def load_dashboard(self):
        self.client.get("/dashboard")
    
    @task
    def load_pets(self):
        self.client.get("/api/pets")
```

Run:
```bash
locust -f locustfile.py --host=http://yourdomain.com
```

---

## 🚨 Monitoring URLs

### Health Check Endpoint

Add to `app.py`:
```python
@app.route('/health')
def health_check():
    return {'status': 'healthy'}, 200
```

Monitor with:
```bash
curl http://yourdomain.com/health
```

---

## 📋 Deployment Checklist

**Before Going Live:**
- [ ] SSL certificate installed
- [ ] Secret key changed
- [ ] Debug mode disabled
- [ ] Database backed up
- [ ] Environment variables configured
- [ ] Logging enabled
- [ ] Error tracking set up
- [ ] Backup strategy in place
- [ ] Load tested
- [ ] Security headers configured
- [ ] Database indexed for performance

**During Deployment:**
- [ ] Notify users of maintenance
- [ ] Backup production database
- [ ] Deploy code
- [ ] Run migration scripts
- [ ] Verify all services running
- [ ] Test critical functionality
- [ ] Monitor logs

**After Deployment:**
- [ ] Monitor application logs
- [ ] Check error tracking dashboard
- [ ] Monitor server resources
- [ ] Get user feedback
- [ ] Set up alerts

---

## 🔧 Troubleshooting Production Issues

### High CPU Usage
```bash
# Check process
ps aux | grep gunicorn

# Check system
top

# Solution: Increase workers if underprovisioned
gunicorn -w 8 app:app
```

### Memory Issues
```bash
# Monitor memory
free -h

# Reduce workers if needed
gunicorn -w 2 app:app
```

### Database Locks
```bash
# Check SQLite status
lsof petcare.db

# Restart application to clear locks
```

---

## 📚 Production Resources

- [Gunicorn Documentation](https://gunicorn.org/)
- [Flask Production Checklist](https://flask.palletsprojects.com/en/2.3.x/deploying/)
- [OWASP Security Guidelines](https://owasp.org/)
- [Let's Encrypt SSL](https://letsencrypt.org/)

---

## 🎯 Quick Deploy Commands

**Heroku:**
```bash
heroku logs --tail
heroku config:set SECRET_KEY=value
heroku restart
```

**AWS EC2:**
```bash
ssh -i key.pem ec2-user@instance-ip
cd /path/to/app
sudo systemctl restart petcare
```

**DigitalOcean:**
```bash
doctl apps list
doctl apps logs APPID
```

---

For help with deployment, see:
- Main README: README.md
- Customization Guide: CUSTOMIZATION.md
- Database Guide: DATABASE_GUIDE.md

Good luck with your deployment! 🚀
