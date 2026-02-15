# 🔧 .env Setup Guide

## Quick Setup (3 Steps)

### Step 1: Create the .env file
```bash
cd /Users/dharunkamisetty/Desktop/01_Active/campus-event-management
cp .env.example .env
```

### Step 2: Generate SECRET_KEY
```bash
openssl rand -hex 32
```
Copy the output and paste it in `.env` as `SECRET_KEY`

### Step 3: Add Google Client ID (Optional for now)
You can skip this for now since we're using Test Mode.

---

## Detailed Instructions

### 1. SECRET_KEY (Required)

**What it does:** Signs JWT tokens for authentication

**How to generate:**
```bash
openssl rand -hex 32
```

**Example output:**
```
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

**Add to .env:**
```bash
SECRET_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

---

### 2. GOOGLE_CLIENT_ID (Optional - for production)

**What it does:** Enables Google OAuth login

**For Test Mode:** You can use a dummy value:
```bash
GOOGLE_CLIENT_ID=test-client-id
```

**For Production:** Get from [Google Cloud Console](https://console.cloud.google.com)

<details>
<summary>Click to see detailed Google OAuth setup</summary>

1. Go to https://console.cloud.google.com
2. Create a new project or select existing
3. Enable **Google+ API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add authorized JavaScript origins:
   - `http://localhost:8081`
   - `http://127.0.0.1:8081`
7. Copy the Client ID
8. Paste in `.env`:
   ```bash
   GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
   ```

</details>

---

### 3. SMTP Settings (Optional - for email notifications)

**What it does:** Sends email notifications when requests are approved/rejected

**For Testing:** Leave blank or comment out:
```bash
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=
# SMTP_PASSWORD=
```

**For Production with Gmail:**

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password:**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "Venue Booking System"
   - Copy the 16-character password

3. **Add to .env:**
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
```

---

## Complete .env Example

### Minimal (Test Mode)
```bash
SECRET_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
GOOGLE_CLIENT_ID=test-client-id
```

### Full (Production)
```bash
SECRET_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=admin@anurag.edu.in
SMTP_PASSWORD=abcd efgh ijkl mnop
```

---

## Verification

After creating `.env`, verify it's working:

```bash
# Check if file exists
ls -la .env

# View contents (be careful not to share this!)
cat .env
```

---

## Security Reminders

⚠️ **NEVER commit .env to Git** (already in .gitignore)  
⚠️ **NEVER share your SECRET_KEY or passwords**  
⚠️ **Use different keys for development and production**

---

## Troubleshooting

**Problem:** "SECRET_KEY not found"
- Make sure `.env` is in the project root directory
- Check that the file is named exactly `.env` (not `.env.txt`)

**Problem:** "openssl command not found"
- On Mac: `brew install openssl`
- Alternative: Use Python:
  ```bash
  python3 -c "import secrets; print(secrets.token_hex(32))"
  ```

**Problem:** Email not sending
- Check SMTP credentials are correct
- Verify 2FA is enabled and you're using an App Password
- Check firewall/antivirus isn't blocking port 587
