# Firebase Authentication Setup Guide

## 🚀 Quick Start

This guide will help you set up Firebase Authentication with Google and Microsoft login for your Warranty Baba application.

## Prerequisites

- A Google account
- 10-15 minutes of setup time

---

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: `warranty-baba` (or any name you prefer)
4. Click **Continue**
5. Disable Google Analytics (optional for this project)
6. Click **Create project**
7. Wait for the project to be created, then click **Continue**

---

## Step 2: Register Your Web App

1. In the Firebase Console, you'll see the project overview
2. Click on the **Web icon** (`</>`) to add a web app
3. Enter app nickname: `Warranty Baba Web`
4. **Do NOT check** "Also set up Firebase Hosting"
5. Click **Register app**
6. You'll see your Firebase configuration code. **KEEP THIS PAGE OPEN** - you'll need these values!

The configuration looks like this:
```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

---

## Step 3: Update firebase-config.js

1. Open the file `/app/firebase-config.js` in your project
2. Replace the placeholder values with your actual Firebase configuration:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",              // Replace with your apiKey
    authDomain: "YOUR_AUTH_DOMAIN",      // Replace with your authDomain
    projectId: "YOUR_PROJECT_ID",        // Replace with your projectId
    storageBucket: "YOUR_STORAGE_BUCKET", // Replace with your storageBucket
    messagingSenderId: "YOUR_SENDER_ID", // Replace with your messagingSenderId
    appId: "YOUR_APP_ID"                 // Replace with your appId
};
```

3. Save the file

---

## Step 4: Enable Google Authentication

1. In Firebase Console, click on **Authentication** in the left sidebar
2. Click **Get started** (if first time)
3. Go to the **Sign-in method** tab
4. Click on **Google** in the providers list
5. Toggle **Enable** to ON
6. Select a **Project support email** from the dropdown
7. Click **Save**

✅ **Google authentication is now enabled!**

---

## Step 5: Enable Microsoft Authentication

1. Still in the **Sign-in method** tab
2. Scroll down and click on **Microsoft**
3. Toggle **Enable** to ON
4. You have two options:

### Option A: Use Default Settings (Easier)
- Leave the Client ID and Client Secret fields empty
- Click **Save**
- ⚠️ Note: This uses Firebase's default Microsoft app (may have limitations)

### Option B: Use Your Own Microsoft Azure App (Recommended for Production)

#### 5a. Create Microsoft Azure App
1. Go to [Azure Portal](https://portal.azure.com/)
2. Sign in with a Microsoft account
3. Search for "Azure Active Directory" or "Microsoft Entra ID"
4. Click on **App registrations** in the left menu
5. Click **New registration**
6. Fill in:
   - Name: `Warranty Baba`
   - Supported account types: **Accounts in any organizational directory and personal Microsoft accounts**
   - Redirect URI: Select **Web** and enter your Firebase callback URL:
     ```
     https://YOUR_PROJECT_ID.firebaseapp.com/__/auth/handler
     ```
     (Replace YOUR_PROJECT_ID with your actual Firebase project ID)
7. Click **Register**

#### 5b. Get Client Credentials
1. After registration, you'll see the app overview
2. Copy the **Application (client) ID** - this is your Client ID
3. Click on **Certificates & secrets** in the left menu
4. Click **New client secret**
5. Add description: `Firebase Auth`
6. Select expiry: 24 months
7. Click **Add**
8. **IMPORTANT:** Copy the **Value** immediately (this is your Client Secret) - you won't be able to see it again!

#### 5c. Configure in Firebase
1. Go back to Firebase Console > Authentication > Sign-in method > Microsoft
2. Paste the **Application (client) ID** into the Client ID field
3. Paste the **Client secret** into the Client Secret field
4. Click **Save**

✅ **Microsoft authentication is now configured!**

---

## Step 6: Test Your Application

1. Open `warranty-baba.html` in a web browser
2. Wait for the splash and loading screens
3. On the login screen, try clicking:
   - **"Continue with Google"** - Should open Google sign-in popup
   - **"Continue with Microsoft"** - Should open Microsoft sign-in popup
4. After successful login, you'll be redirected to the dashboard

---

## 🐛 Troubleshooting

### Error: "Firebase configuration error"
- Check that all values in `firebase-config.js` are correctly copied from Firebase Console
- Make sure there are no extra spaces or quotes

### Error: "auth/configuration-not-found"
- Ensure Google/Microsoft provider is enabled in Firebase Console
- Wait a few minutes after enabling (Firebase takes time to propagate changes)

### Popup closes immediately
- Check your browser's popup blocker settings
- Try in an incognito/private window

### "Unauthorized domain" error
- In Firebase Console, go to Authentication > Settings > Authorized domains
- Add your domain (e.g., `localhost` for local testing)

### Microsoft login not working
- Ensure the Redirect URI in Azure matches exactly: `https://YOUR_PROJECT_ID.firebaseapp.com/__/auth/handler`
- Check that client secret hasn't expired
- Verify client ID and secret are correctly copied

---

## 🔐 Security Best Practices

1. **Never commit firebase-config.js to public repositories** if it contains sensitive data
2. In Firebase Console, go to Authentication > Settings > Authorized domains and only add domains you control
3. Set up Firebase Security Rules for any database/storage you add later
4. Regularly rotate your Azure client secrets (if using custom Microsoft app)
5. Monitor authentication logs in Firebase Console

---

## 📱 Local Testing

For local testing, Firebase automatically allows:
- `localhost`
- `127.0.0.1`

If you're using a different local domain, add it in:
Firebase Console > Authentication > Settings > Authorized domains

---

## 🎯 What's Working Now

✅ Splash screen with animated logo
✅ Loading screen with rotating quotes
✅ Login screen with multiple options
✅ Google OAuth login
✅ Microsoft OAuth login  
✅ Email login (basic demo implementation)
✅ Dashboard with user info
✅ Logout functionality
✅ Persistent authentication (stays logged in after refresh)

---

## 📚 Additional Resources

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Google OAuth Setup](https://firebase.google.com/docs/auth/web/google-signin)
- [Microsoft OAuth Setup](https://firebase.google.com/docs/auth/web/microsoft-oauth)
- [Azure App Registration](https://docs.microsoft.com/en-us/azure/active-directory/develop/quickstart-register-app)

---

## 🆘 Need Help?

If you encounter any issues:
1. Check the browser console (F12) for error messages
2. Verify all configuration steps are completed
3. Check Firebase Console for error logs
4. Try in a different browser or incognito mode

---

**Happy authenticating! 🎉**
