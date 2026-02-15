# Production Deployment Guide

## 🚀 Quick Start

Your application is now **production-ready**! Follow these steps to deploy:

---

## Step 1: Get Google OAuth Client ID

### 1.1 Go to Google Cloud Console
Visit: https://console.cloud.google.com

### 1.2 Create/Select Project
- Click "Select a project" → "New Project"
- Name: "Anurag Venue Booking"
- Click "Create"

### 1.3 Enable Google+ API
- Go to "APIs & Services" → "Library"
- Search for "Google+ API"
- Click "Enable"

### 1.4 Create OAuth 2.0 Credentials
1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client ID"
3. Configure consent screen (if prompted):
   - User Type: Internal (for @anurag.edu.in only)
   - App name: "Venue Booking System"
   - User support email: your email
   - Developer contact: your email
4. Application type: **Web application**
5. Name: "Venue Booking Frontend"
6. **Authorized JavaScript origins:**
   ```
   http://localhost:8081
   http://127.0.0.1:8081
   https://your-production-domain.com
   ```
7. **Authorized redirect URIs:**
   ```
   http://localhost:8081
   http://127.0.0.1:8081
   https://your-production-domain.com
   ```
8. Click "Create"
9. **Copy the Client ID** (looks like: `123456789-abc...apps.googleusercontent.com`)

---

## Step 2: Update Frontend Configuration

### 2.1 Update index.html
Open `frontend/index.html` and replace on **line 14**:
```javascript
client_id: 'YOUR_GOOGLE_CLIENT_ID',
```
With:
```javascript
client_id: '123456789-abc...apps.googleusercontent.com',
```

### 2.2 Verify Changes
```bash
grep "client_id" frontend/index.html
```

---

## Step 3: Test Locally

### 3.1 Start Backend
```bash
cd /Users/dharunkamisetty/Desktop/01_Active/campus-event-management
uv run uvicorn backend.main:app --reload --port 8000
```

### 3.2 Start Frontend
```bash
cd frontend
python3 -m http.server 8081
```

### 3.3 Test Login Flow
1. Open `http://localhost:8081`
2. Click "Sign in with Google"
3. Select your @anurag.edu.in account
4. Confirm/edit your full name
5. Click "Continue"
6. ✅ You should be logged in!

---

## Step 4: Production Deployment

### Option A: Deploy to Vercel/Netlify (Frontend)

#### Frontend (Static Files)
1. **Build/Prepare:**
   - No build step needed (vanilla HTML/CSS/JS)
   - Upload `frontend/` directory

2. **Environment Variables:**
   - Update `API_BASE_URL` in `app.js` to your backend URL
   - Update Google Client ID authorized origins

3. **Deploy:**
   ```bash
   # Vercel
   cd frontend
   vercel deploy

   # Netlify
   netlify deploy --dir=frontend
   ```

#### Backend (FastAPI)
1. **Choose hosting:**
   - Railway.app
   - Render.com
   - Heroku
   - AWS/GCP/Azure

2. **Environment Variables:**
   ```bash
   SECRET_KEY=your-production-secret-key
   GOOGLE_CLIENT_ID=your-client-id
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   ```

3. **Update CORS:**
   Edit `backend/main.py`:
   ```python
   app.add_middleware(
       CORSMiddleware,
       allow_origins=[
           "https://your-frontend-domain.com",
           "http://localhost:8081"  # Keep for local dev
       ],
       allow_credentials=True,
       allow_methods=["*"],
       allow_headers=["*"],
   )
   ```

### Option B: Deploy to Single Server

#### Using Docker (Recommended)

1. **Create Dockerfile (Backend):**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install uv
RUN uv sync
CMD ["uv", "run", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

2. **Create Dockerfile (Frontend - Nginx):**
```dockerfile
FROM nginx:alpine
COPY frontend /usr/share/nginx/html
EXPOSE 80
```

3. **Docker Compose:**
```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - SECRET_KEY=${SECRET_KEY}
      - GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
  
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "80:80"
```

---

## Step 5: Configure Email Notifications (Optional)

### Using Gmail

1. **Enable 2FA** on your Gmail account

2. **Generate App Password:**
   - Visit: https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name: "Venue Booking System"
   - Copy the 16-character password

3. **Update .env:**
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=admin@anurag.edu.in
SMTP_PASSWORD=abcd efgh ijkl mnop
```

---

## Security Checklist

- [ ] Changed SECRET_KEY from development to production
- [ ] Updated CORS origins to production domains only
- [ ] Enabled HTTPS for production
- [ ] Restricted Google OAuth to @anurag.edu.in domain
- [ ] Set up proper firewall rules
- [ ] Regular database backups
- [ ] Monitor error logs

---

## Troubleshooting

### "OAuth client not found"
- Verify Client ID is correct in `index.html`
- Check authorized origins in Google Console

### "CORS error"
- Update `allow_origins` in `backend/main.py`
- Ensure frontend domain is whitelisted

### "Email not sending"
- Verify SMTP credentials
- Check 2FA is enabled
- Ensure using App Password, not regular password

---

## Production URLs

After deployment, update these:

**Frontend:**
```javascript
// frontend/app.js
const API_BASE_URL = 'https://api.your-domain.com';
```

**Google OAuth:**
- Add production domain to authorized origins
- Add production domain to redirect URIs

**Backend CORS:**
```python
# backend/main.py
allow_origins=["https://your-frontend-domain.com"]
```

---

## Support

For issues:
1. Check browser console for errors
2. Check backend logs
3. Verify all environment variables are set
4. Test locally first before deploying

**Your app is ready for production! 🎉**
