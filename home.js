// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { 
    getAuth, 
    onAuthStateChanged,
    signOut 
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import firebaseConfig from './firebase-config.js';

// Initialize Firebase
let app;
let auth;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    console.log('✅ Firebase initialized successfully');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
}

// Check if user is logged in
function checkUserAuth() {
    // First check sessionStorage for user data
    const storedUserEmail = sessionStorage.getItem('userEmail');
    const storedUserName = sessionStorage.getItem('userName');
    
    if (storedUserEmail) {
        // User data found in sessionStorage
        displayUserInfo(storedUserEmail, storedUserName || storedUserEmail);
        return;
    }
    
    // Check Firebase auth state
    onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is signed in
            const userEmail = user.email || user.phoneNumber || 'User';
            const userName = userEmail; // Use email as username
            displayUserInfo(userEmail, userName);
            
            // Store in sessionStorage
            sessionStorage.setItem('userEmail', userEmail);
            sessionStorage.setItem('userName', userName);
        } else {
            // No user is signed in, redirect to login
            console.log('⚠️ No user found, redirecting to login...');
            window.location.href = 'warranty-baba.html';
        }
    });
}

// Display user information
function displayUserInfo(email, name) {
    const userEmailEl = document.getElementById('userEmail');
    const welcomeMessageEl = document.getElementById('welcomeMessage');
    
    if (userEmailEl) {
        userEmailEl.textContent = email;
    }
    
    if (welcomeMessageEl) {
        welcomeMessageEl.textContent = `Welcome, ${name}!`;
    }
}

// Setup logout functionality
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                // Clear sessionStorage
                sessionStorage.removeItem('userEmail');
                sessionStorage.removeItem('userName');
                
                // Sign out from Firebase (if authenticated)
                if (auth.currentUser) {
                    await signOut(auth);
                }
                
                console.log('✅ User logged out');
                
                // Redirect to login page
                window.location.href = 'warranty-baba.html';
            } catch (error) {
                console.error('❌ Logout error:', error);
                alert('Logout failed. Please try again.');
            }
        });
    }
}
// Download login records functionality
function setupDownloadRecords() {
    const downloadBtn = document.getElementById('downloadRecordsBtn');
    
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            downloadLoginRecords();
        });
    }
}

// Setup navigation for Scan Receipts card
function setupScanReceipts() {
    const scanReceiptsCard = document.getElementById('scanReceiptsCard');
    
    if (scanReceiptsCard) {
        scanReceiptsCard.addEventListener('click', () => {
            console.log('📱 Navigating to scan page...');
            window.location.href = 'scan.html';
        });
    }
}

// Setup navigation for Track Warranties card
function setupTrackWarranties() {
    const trackWarrantiesCard = document.querySelector('[data-testid="feature-track-warranties"]');
    
    if (trackWarrantiesCard) {
        trackWarrantiesCard.style.cursor = 'pointer';
        trackWarrantiesCard.addEventListener('click', () => {
            console.log('⏰ Navigating to warranties page...');
            window.location.href = 'warranties.html';
        });
    }
}
function downloadLoginRecords() {
    try {
        // Get login records from localStorage
        const loginRecords = JSON.parse(localStorage.getItem('loginRecords') || '[]');
        
        if (loginRecords.length === 0) {
            alert('No login records found.');
            return;
        }
        
        // Format data for Excel
        const worksheetData = [
            // Header row
            ['Email', 'Phone', 'Login Method', 'IP Address', 'Timestamp', 'Display Name']
        ];
        
        // Add data rows
        loginRecords.forEach(record => {
            worksheetData.push([
                record.email || 'N/A',
                record.phone || 'N/A',
                record.loginMethod || 'Unknown',
                record.ipAddress || 'Unknown',
                new Date(record.timestamp).toLocaleString(),
                record.displayName || 'N/A'
            ]);
        });
        
        // Create workbook and worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        
        // Set column widths
        ws['!cols'] = [
            { wch: 30 }, // Email
            { wch: 15 }, // Phone
            { wch: 15 }, // Login Method
            { wch: 15 }, // IP Address
            { wch: 20 }, // Timestamp
            { wch: 20 }  // Display Name
        ];
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Login Records');
        
        // Generate and download Excel file
        XLSX.writeFile(wb, 'records.xlsx');
        
        console.log('✅ Login records downloaded successfully');
    } catch (error) {
        console.error('❌ Error downloading records:', error);
        alert('Failed to download records. Please try again.');
    }
}

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    console.log('🏠 Home page loaded');
    checkUserAuth();
    setupLogout();
    setupDownloadRecords();
    setupScanReceipts();
    setupTrackWarranties();
});
