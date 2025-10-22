// Firebase Configuration
// Replace these values with your Firebase project credentials
// Get these from: Firebase Console > Project Settings > General > Your apps > Web app

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Export the config
export default firebaseConfig;

// Instructions to get your Firebase credentials:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project or select existing one
// 3. Click on "Web" icon to add a web app
// 4. Register your app and copy the configuration
// 5. Go to Authentication > Sign-in method
// 6. Enable "Google" provider
// 7. Enable "Microsoft" provider (may require additional setup)
// 8. Replace the values above with your actual credentials