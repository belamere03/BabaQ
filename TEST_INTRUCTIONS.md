# Testing Instructions for Warranty Baba

## 🧪 How to Test the Application

### Method 1: Using the Python Server (Recommended)

This method avoids CORS issues and works best with Firebase modules.

1. **Start the server:**
   ```bash
   cd /app
   python serve.py
   ```
   or
   ```bash
   python3 serve.py
   ```

2. **Open your browser:**
   - Visit: `http://localhost:8000/warranty-baba.html`

3. **The server will show:**
   ```
   🚀 Warranty Baba is running!
   📱 Open your browser and visit: http://localhost:8000/warranty-baba.html
   ⏹️  Press Ctrl+C to stop the server
   ```

4. **To stop the server:**
   - Press `Ctrl+C` in the terminal

---

### Method 2: Using Python's Built-in HTTP Server

1. **Start server:**
   ```bash
   cd /app
   python -m http.server 8000
   ```

2. **Open browser:**
   - Visit: `http://localhost:8000/warranty-baba.html`

---

### Method 3: Using Node.js http-server

1. **Install http-server (if not installed):**
   ```bash
   npm install -g http-server
   ```

2. **Start server:**
   ```bash
   cd /app
   http-server -p 8000
   ```

3. **Open browser:**
   - Visit: `http://localhost:8000/warranty-baba.html`

---

## 🎯 What to Test

### 1. Visual Flow
- ✅ **Splash Screen** (3 seconds)
  - Animated logo
  - Gradient background
  - "Warranty Baba" text with glow effect

- ✅ **Loading Screen** (3 seconds)
  - Rotating quotes
  - Spinning animation
  - Smooth transition

- ✅ **Login Screen**
  - Google login button
  - Microsoft login button
  - Phone login button (placeholder)
  - Email input field
  - Continue button

### 2. Authentication Testing

⚠️ **Important**: Make sure you've completed the Firebase setup first! (See SETUP_GUIDE.md)

#### Test Google Login:
1. Click "Continue with Google"
2. A popup should open with Google sign-in
3. Sign in with your Google account
4. Popup closes and you're redirected to dashboard
5. Dashboard shows your name, email, and Google avatar

#### Test Microsoft Login:
1. Click "Continue with Microsoft"
2. A popup should open with Microsoft sign-in
3. Sign in with your Microsoft account
4. Popup closes and you're redirected to dashboard
5. Dashboard shows your name, email, and Microsoft avatar

#### Test Email Login (Demo):
1. Enter any email address (e.g., `test@example.com`)
2. Click "Continue"
3. Account is auto-created with demo password
4. Redirected to dashboard
5. Dashboard shows the email address

### 3. Dashboard Testing
- ✅ User avatar displayed
- ✅ User name displayed
- ✅ User email displayed
- ✅ Welcome message personalized
- ✅ Feature cards visible and responsive

### 4. Logout Testing
1. Click on the "Logout" button in the dashboard
2. User is logged out
3. Page reloads and returns to login screen

### 5. Persistence Testing
1. Log in with Google or Microsoft
2. Close the browser tab
3. Open a new tab and visit the application again
4. You should be automatically logged in and see the dashboard

---

## 🐛 Troubleshooting Tests

### Issue: CORS Error in Browser Console
**Solution:** Use Method 1 or 2 (HTTP server) instead of opening the HTML file directly.

### Issue: Firebase Configuration Error
**Symptoms:** Alert saying "Firebase configuration error"
**Solution:** 
1. Check `firebase-config.js` has correct values
2. No placeholder text like "YOUR_API_KEY" should remain
3. Follow SETUP_GUIDE.md to get proper credentials

### Issue: "Configuration not found" Error
**Symptoms:** Alert when clicking Google/Microsoft buttons
**Solution:**
1. Go to Firebase Console
2. Navigate to Authentication > Sign-in method
3. Ensure Google and Microsoft are **enabled**
4. Wait 2-3 minutes for changes to propagate

### Issue: Popup Blocked
**Symptoms:** Nothing happens when clicking login buttons
**Solution:**
1. Check browser popup blocker
2. Allow popups for `localhost` or your domain
3. Try in incognito/private mode

### Issue: "Unauthorized domain" Error
**Symptoms:** Error message about unauthorized domain
**Solution:**
1. Go to Firebase Console
2. Authentication > Settings > Authorized domains
3. Add `localhost` (for local testing)
4. Add your actual domain (for production)

---

## ✅ Expected Results

### Successful Google Login:
```
Browser Console:
🔄 Initiating Google login...
✅ Google login successful: user@gmail.com
✅ Login successful for: user@gmail.com
```

### Successful Microsoft Login:
```
Browser Console:
🔄 Initiating Microsoft login...
✅ Microsoft login successful: user@outlook.com
✅ Login successful for: user@outlook.com
```

### Dashboard Display:
- User's name or email at top right
- User's profile photo (from Google/Microsoft)
- Welcome message: "Welcome back, [Name]!"
- 4 feature cards displayed
- Logout button functional

---

## 📊 Testing Checklist

Use this checklist to ensure everything works:

- [ ] Server starts without errors
- [ ] Application loads in browser
- [ ] Splash screen appears and animates
- [ ] Loading screen appears with quotes rotating
- [ ] Login screen appears with all buttons
- [ ] Google login button opens popup
- [ ] Google login completes successfully
- [ ] Microsoft login button opens popup
- [ ] Microsoft login completes successfully
- [ ] Dashboard shows correct user info
- [ ] Dashboard feature cards are visible
- [ ] Logout button works
- [ ] Re-opening app shows dashboard (persistence)
- [ ] No errors in browser console (F12)

---

## 🔍 Browser Console Tips

Open browser console (F12 or right-click > Inspect > Console) to see:
- ✅ Successful operations marked with green checkmarks
- ❌ Errors marked with red X
- 🔄 Loading operations marked with arrows

Example console output on successful login:
```
✅ Firebase initialized successfully
🔄 Initiating Google login...
✅ Google login successful: user@example.com
✅ Login successful for: user@example.com
```

---

## 📸 Visual Testing

Compare your screens with these expected states:

1. **Splash Screen:** Blue gradient, centered white logo, "Warranty Baba" text
2. **Loading Screen:** White background, spinner with ₹ symbol, rotating quotes
3. **Login Screen:** White background, Google/Microsoft/Phone buttons, email input
4. **Dashboard:** White background, user info top-right, 4 feature cards

---

## 🆘 Need More Help?

If tests fail:
1. Check browser console for specific errors
2. Review SETUP_GUIDE.md for configuration steps
3. Ensure Firebase project is properly set up
4. Try in a different browser
5. Clear browser cache and cookies

---

**Happy Testing! 🎉**
