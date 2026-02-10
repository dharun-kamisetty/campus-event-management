# 🎓 University Venue Booking System

A backend API for managing venue bookings at Anurag University with Google OAuth authentication and role-based access control.

---

## 📋 Table of Contents
- [What is This Project?](#what-is-this-project)
- [Prerequisites](#prerequisites)
- [Quick Start Guide](#quick-start-guide)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [How It Works](#how-it-works)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

---

## 🤔 What is This Project?

This is a **backend-only** system that allows:
- **Students/Clubs/Faculty**: Submit venue booking requests
- **Admins**: Approve or reject booking requests
- **Everyone**: View available venues

**Key Features:**
- ✅ Login with Google (only `@anurag.edu.in` emails allowed)
- ✅ Different permissions for different roles (student, faculty, club, admin)
- ✅ Track booking requests (pending, approved, rejected)
- ✅ Email notifications when requests are approved/rejected
- ✅ Admin can see which requests they've already viewed

---

## 📦 Prerequisites

Before you start, make sure you have these installed:

### 1. **Python 3.11 or higher**
Check if you have it:
```bash
python3 --version
```
If not installed, download from: https://www.python.org/downloads/

### 2. **UV (Python Package Manager)**
Install UV (it's faster than pip):
```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Or on macOS with Homebrew:
```bash
brew install uv
```

Verify installation:
```bash
uv --version
```

### 3. **Git** (to clone the repository)
Check if you have it:
```bash
git --version
```

---

## 🚀 Quick Start Guide

Follow these steps **exactly** to get the project running:

### Step 1: Clone the Repository
```bash
cd ~/Desktop
git clone <your-repo-url>
cd campus-event-management
```

### Step 2: Install Dependencies
This will automatically create a virtual environment and install all packages:
```bash
uv sync
```

**What this does:** Downloads and installs FastAPI, SQLAlchemy, and all other required libraries.

### Step 3: Set Up Environment Variables
Copy the example environment file:
```bash
cp .env.example .env
```

Open `.env` in a text editor and update these values:

```bash
# Generate a secret key (run this command in terminal):
# openssl rand -hex 32

SECRET_KEY=paste-the-generated-key-here

# Get this from Google Cloud Console (see "Getting Google OAuth Credentials" below)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# Email settings (optional - only needed for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### Step 4: Initialize the Database
This creates the database file and adds sample venues:
```bash
uv run python backend/init_db.py
```

**Expected output:**
```
Creating database tables...
✓ Tables created successfully
No admin user found. You can create one via Google OAuth and manually update the role in the database.
Seeding initial venues...
✓ Seeded 3 venues

✅ Database initialization complete!
```

### Step 5: Start the Server
```bash
uv run uvicorn backend.main:app --reload --port 8000
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using StatReload
INFO:     Started server process [12346]
INFO:     Application startup complete.
```

### Step 6: Test the API
Open your browser and go to:
```
http://127.0.0.1:8000/docs
```

You should see the **Swagger UI** with all API endpoints! 🎉

---

## 📁 Project Structure

```
campus-event-management/
│
├── backend/                    # All backend code lives here
│   ├── auth/                   # Authentication logic
│   │   ├── google_auth.py      # Verifies Google login tokens
│   │   ├── jwt_utils.py        # Creates/verifies JWT tokens
│   │   └── dependencies.py     # Protects routes (login required, admin only, etc.)
│   │
│   ├── routers/                # API endpoints (routes)
│   │   ├── auth.py             # Login endpoint
│   │   ├── venues.py           # Venue CRUD operations
│   │   └── requests.py         # Booking request operations
│   │
│   ├── utils/                  # Helper functions
│   │   └── mailer.py           # Sends email notifications
│   │
│   ├── database.py             # Database connection setup
│   ├── models.py               # Database tables (User, Venue, VenueRequest)
│   ├── schemas.py              # Data validation (what data looks like)
│   ├── main.py                 # Main application (starts everything)
│   ├── init_db.py              # Database setup script
│   │
│   └── data/                   # Database storage
│       └── app.db              # SQLite database file
│
├── .env                        # Your secret configuration (DO NOT COMMIT)
├── .env.example                # Template for .env
├── pyproject.toml              # Project dependencies
└── README.md                   # This file!
```

---

## 📖 API Documentation

Once the server is running, visit:
- **Swagger UI (Interactive)**: http://127.0.0.1:8000/docs
- **ReDoc (Alternative)**: http://127.0.0.1:8000/redoc

### Available Endpoints

#### 🔐 Authentication
- `POST /auth/google` - Login with Google

#### 🏫 Venues
- `GET /venues/` - List all venues (requires login)
- `POST /venues/` - Create venue (admin only)
- `PUT /venues/{id}` - Update venue (admin only)
- `DELETE /venues/{id}` - Delete venue (admin only)

#### 📝 Booking Requests
- `POST /requests/` - Submit booking request (student/club/faculty)
- `GET /requests/` - List requests (admin sees all, others see only their own)
- `GET /requests/{id}` - View specific request (marks as "seen" for admin)
- `POST /requests/{id}/approve` - Approve request (admin only)
- `POST /requests/{id}/reject` - Reject request (admin only)

---

## 🔧 How It Works

### User Roles
1. **Student** (default) - Can submit booking requests, view their own requests
2. **Club** - Same as student
3. **Faculty** - Same as student
4. **Admin** - Can do everything + approve/reject requests + manage venues

### Workflow Example

```
1. Student logs in with Google (@anurag.edu.in email)
   ↓
2. System creates account with "student" role
   ↓
3. Student submits venue booking request
   ↓
4. Admin sees request in their inbox (status: pending)
   ↓
5. Admin clicks on request (marks as "seen")
   ↓
6. Admin approves or rejects with comment
   ↓
7. Student receives email notification
   ↓
8. Student can view updated status in their requests
```

---

## 🛠️ Troubleshooting

### Problem: `ModuleNotFoundError: No module named 'backend'`
**Solution:** Make sure you're running commands from the project root directory:
```bash
cd campus-event-management
uv run python backend/init_db.py
```

### Problem: `Address already in use` (Port 8000 busy)
**Solution:** Kill the process using port 8000:
```bash
lsof -ti:8000 | xargs kill -9
```
Then restart the server.

### Problem: Server starts but crashes immediately
**Solution:** Check if all dependencies are installed:
```bash
uv sync
```

### Problem: Can't access Swagger UI
**Solution:** 
1. Make sure server is running (check terminal for "Application startup complete")
2. Try `http://localhost:8000/docs` instead of `127.0.0.1`
3. Clear browser cache

---

## ❓ FAQ

### Q: How do I create an admin user?
**A:** 
1. First, login via Google OAuth (this creates a user with "student" role)
2. Open the database file: `backend/data/app.db` (use DB Browser for SQLite or similar)
3. Find your user in the `users` table
4. Change the `role` column from `student` to `admin`
5. Restart the server

### Q: Where is the database stored?
**A:** In `backend/data/app.db` (it's a single file)

### Q: How do I reset the database?
**A:**
```bash
rm backend/data/app.db
uv run python backend/init_db.py
```

### Q: Do I need to set up email notifications?
**A:** No, it's optional. The system works without it, but users won't receive email alerts.

### Q: How do I get Google OAuth credentials?
**A:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or select existing)
3. Enable "Google+ API"
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Choose "Web application"
6. Add authorized redirect URIs (your frontend URL)
7. Copy the Client ID and paste in `.env`

### Q: Can I use a different database?
**A:** Yes! SQLite is for development. For production, you can switch to PostgreSQL by:
1. Installing `psycopg2` or `asyncpg`
2. Changing the database URL in `backend/database.py`
3. No code changes needed (SQLAlchemy handles it)

### Q: How do I stop the server?
**A:** Press `Ctrl + C` in the terminal where the server is running

---

## 🎯 Next Steps

1. **Test the API** using Swagger UI
2. **Create an admin user** (see FAQ above)
3. **Configure email notifications** (optional)
4. **Build a frontend** to consume this API

---

## 📞 Need Help?

If you're stuck:
1. Check the [Troubleshooting](#troubleshooting) section
2. Read the [FAQ](#faq)
3. Check the terminal for error messages
4. Ask your team lead or mentor

---

## 🔒 Security Notes

- ✅ Never commit `.env` file to Git (it contains secrets)
- ✅ Only `@anurag.edu.in` emails can login
- ✅ Passwords are NOT stored (Google handles authentication)
- ✅ JWT tokens expire after 24 hours
- ✅ Admin routes are protected (non-admins get 403 Forbidden)

---

## 📝 License

This project is for internal use at Anurag University.

---

**Happy Coding! 🚀**

If you found this README helpful, give it a ⭐!
