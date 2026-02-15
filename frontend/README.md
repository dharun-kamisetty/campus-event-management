# Frontend Setup Guide

## Quick Start

### 1. Configure Google OAuth Client ID

Open `frontend/index.html` and `frontend/app.js` and replace `YOUR_GOOGLE_CLIENT_ID` with your actual Google Client ID.

**Where to find it:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project (or create one)
3. Navigate to **APIs & Services** → **Credentials**
4. Create **OAuth 2.0 Client ID** (Web application)
5. Add authorized JavaScript origins:
   - `http://localhost:8080`
   - `http://127.0.0.1:8080`
6. Copy the Client ID

### 2. Start the Backend

Make sure the backend is running:
```bash
cd /path/to/campus-event-management
uv run uvicorn backend.main:app --reload --port 8000
```

### 3. Serve the Frontend

You can use any static file server. Here are a few options:

**Option A: Python HTTP Server**
```bash
cd frontend
python3 -m http.server 8080
```

**Option B: Node.js http-server**
```bash
npm install -g http-server
cd frontend
http-server -p 8080
```

**Option C: VS Code Live Server**
- Install "Live Server" extension
- Right-click `index.html` → "Open with Live Server"

### 4. Open in Browser

Navigate to: `http://localhost:8080`

---

## Features

### For All Users
- ✅ Google OAuth login (@anurag.edu.in only)
- ✅ View all available venues
- ✅ Submit booking requests
- ✅ Track request status (pending/approved/rejected)
- ✅ View admin comments on requests

### For Admins
- ✅ All user features +
- ✅ Add/Edit/Delete venues
- ✅ View all pending requests
- ✅ Approve/Reject requests with comments
- ✅ View all requests (not just own)

---

## Project Structure

```
frontend/
├── index.html      # Main HTML structure
├── styles.css      # Modern, responsive styling
└── app.js          # Application logic & API integration
```

---

## Testing the Application

### Test as Student
1. Login with `student@anurag.edu.in`
2. View venues
3. Create a booking request
4. Check "My Requests" to see status

### Test as Admin
1. Login with `admin@anurag.edu.in`
2. Go to Admin dashboard
3. View pending requests
4. Approve/Reject requests
5. Manage venues (Add/Edit/Delete)

**Note:** First login creates a user with "student" role. To test admin features, manually update the role in the database:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@anurag.edu.in';
```

---

## Troubleshooting

### Issue: "Failed to load venues"
**Solution:** Make sure backend is running on port 8000

### Issue: Google Sign-In button not showing
**Solution:** 
1. Check that you replaced `YOUR_GOOGLE_CLIENT_ID` with actual ID
2. Verify authorized JavaScript origins in Google Console
3. Check browser console for errors

### Issue: CORS errors
**Solution:** Backend already has CORS enabled. If still seeing errors:
1. Make sure you're accessing via `http://localhost:8080` (not `file://`)
2. Check that backend CORS allows your origin

### Issue: "Only @anurag.edu.in emails allowed"
**Solution:** This is intentional. Use a test Google account with @anurag.edu.in domain, or temporarily modify the backend domain restriction for testing.

---

## Customization

### Change Colors
Edit CSS variables in `styles.css`:
```css
:root {
    --primary: #667eea;      /* Primary color */
    --secondary: #764ba2;    /* Secondary color */
    --success: #48bb78;      /* Success color */
    /* ... */
}
```

### Change API URL
Edit `app.js`:
```javascript
const API_BASE_URL = 'http://127.0.0.1:8000';
```

---

## Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers

---

## Security Notes

- JWT tokens stored in localStorage
- Tokens expire after 24 hours
- All API calls include Authorization header
- Domain restriction enforced on backend

---

**Enjoy testing your backend! 🚀**
