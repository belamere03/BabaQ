// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { 
    getAuth, 
    signInWithPopup, 
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPhoneNumber,
    RecaptchaVerifier,
    GoogleAuthProvider, 
    OAuthProvider,
    onAuthStateChanged,
    signOut 
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import firebaseConfig from './firebase-config.js';

// Login Tracking Utilities
const LoginTracker = {
    // Get user's IP address
    async getIPAddress() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            console.error('Error fetching IP address:', error);
            return 'Unknown';
        }
    },
    
    // Save login record to localStorage
    async saveLoginRecord(userInfo, loginMethod) {
        try {
            // Get IP address
            const ipAddress = await this.getIPAddress();
            
            // Create login record
            const loginRecord = {
                email: userInfo.email || userInfo.phoneNumber || 'Unknown',
                phone: userInfo.phoneNumber || 'N/A',
                loginMethod: loginMethod,
                ipAddress: ipAddress,
                timestamp: new Date().toISOString(),
                displayName: userInfo.displayName || 'N/A'
            };
            
            // Get existing records from localStorage
            const existingRecords = JSON.parse(localStorage.getItem('loginRecords') || '[]');
            
            // Add new record
            existingRecords.push(loginRecord);
            
            // Save back to localStorage
            localStorage.setItem('loginRecords', JSON.stringify(existingRecords));
            
            console.log('✅ Login record saved:', loginRecord);
            return true;
        } catch (error) {
            console.error('❌ Error saving login record:', error);
            return false;
        }
    }
};
// Initialize Firebase
let app;
let auth;
let googleProvider;
let microsoftProvider;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    microsoftProvider = new OAuthProvider('microsoft.com');
    console.log('✅ Firebase initialized successfully');
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
    alert('Firebase configuration error. Please check your credentials in firebase-config.js');
}

// Screen transition controller
class ScreenController {
    constructor() {
        this.splashScreen = document.getElementById('splashScreen');
        this.loadingScreen = document.getElementById('loadingScreen');
        this.loginScreen = document.getElementById('loginScreen');
        this.otpScreen = document.getElementById('otpScreen');
        this.dashboardScreen = document.getElementById('dashboardScreen');
        this.currentScreen = this.splashScreen;
        
        this.init();
    }
    
    init() {
        // Check if user is already logged in
        onAuthStateChanged(auth, (user) => {
            if (user && this.currentScreen !== this.dashboardScreen) {
                // User is signed in, redirect to home page
                console.log('✅ User already logged in:', user.email);
                
                // Store user data in sessionStorage
                const userEmail = user.email || user.phoneNumber || 'User';
                sessionStorage.setItem('userEmail', userEmail);
                sessionStorage.setItem('userName', userEmail);
                
                // Redirect to home page
                setTimeout(() => {
                    window.location.href = 'home.html';
                }, 100);
            } else if (!user && this.currentScreen === this.splashScreen) {
                // No user, show normal flow
                this.showSplash();
            }
        });
    }
    
    showSplash() {
        // Show splash for 3 seconds
        setTimeout(() => {
            this.transitionTo(this.loadingScreen);
        }, 3000);
    }
    
    showLoading() {
        // Show loading for 3 seconds
        setTimeout(() => {
            this.transitionTo(this.loginScreen);
        }, 3000);
    }
    
    transitionTo(nextScreen) {
        // Fade out current screen
        this.currentScreen.classList.add('fade-out');
        
        setTimeout(() => {
            // Hide current screen
            this.currentScreen.classList.remove('active', 'fade-out');
            this.currentScreen.style.display = 'none';
            
            // Show next screen
            nextScreen.style.display = 'flex';
            setTimeout(() => {
                nextScreen.classList.add('active');
            }, 10);
            
            this.currentScreen = nextScreen;
            
            // If transitioning to loading screen, set up its timer
            if (nextScreen === this.loadingScreen) {
                this.showLoading();
            }
        }, 500);
    }
    
    updateDashboard(user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        const welcomeMessageEl = document.getElementById('welcomeMessage');
        
        if (userNameEl) userNameEl.textContent = user.displayName || 'User';
        if (userEmailEl) userEmailEl.textContent = user.email;
        if (userAvatarEl) userAvatarEl.src = user.photoURL || 'https://via.placeholder.com/40';
        if (welcomeMessageEl) welcomeMessageEl.textContent = `Welcome back, ${user.displayName || user.email}!`;
    }
}

// Quote rotator for loading screen
class QuoteRotator {
    constructor() {
        this.quotes = [
            "Protecting your purchases, one receipt at a time",
            "Your warranty guardian is here",
            "Never lose track of your warranties again",
            "Secure your investments with smart tracking",
            "Every purchase deserves protection",
            "Making warranty management effortless",
            "Your receipts, safely stored and organized",
            "Connect with service centers instantly",
            "Peace of mind for every purchase",
            "Smart warranty tracking at your fingertips"
        ];
        this.currentIndex = 0;
        this.quoteElement = document.getElementById('quoteText');
        
        if (this.quoteElement) {
            this.startRotation();
        }
    }
    
    startRotation() {
        // Change quote every 2 seconds
        this.interval = setInterval(() => {
            this.rotateQuote();
        }, 2000);
    }
    
    rotateQuote() {
        // Fade out
        this.quoteElement.style.opacity = '0';
        this.quoteElement.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            // Change text
            this.currentIndex = (this.currentIndex + 1) % this.quotes.length;
            this.quoteElement.textContent = this.quotes[this.currentIndex];
            
            // Fade in
            this.quoteElement.style.opacity = '1';
            this.quoteElement.style.transform = 'translateY(0)';
        }, 300);
    }
    
    stop() {
        if (this.interval) {
            clearInterval(this.interval);
        }
    }
}

// Login form functionality
class LoginForm {
    constructor(screenController) {
        this.screenController = screenController;
        this.loginInput = document.getElementById('loginInput');
        this.sendOtpBtn = document.getElementById('sendOtpBtn');
        this.googleBtn = document.querySelector('.google-btn');
        this.microsoftBtn = document.querySelector('.microsoft-btn');
        this.phoneBtn = document.querySelector('.phone-btn');
        this.recaptchaVerifier = null;
        
        this.init();
    }
    
    init() {
        // Setup reCAPTCHA for phone verification
        this.setupRecaptcha();
        
        // Input validation
        this.loginInput.addEventListener('input', () => {
            this.validateInput();
        });
        
        // Send OTP button handler
        this.sendOtpBtn.addEventListener('click', () => {
            this.handleSendOtp();
        });
        
        // Enter key handler
        this.loginInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSendOtp();
            }
        });
        
        // Google login button
        this.googleBtn.addEventListener('click', () => {
            this.handleGoogleLogin();
        });
        
        // Microsoft login button
        this.microsoftBtn.addEventListener('click', () => {
            this.handleMicrosoftLogin();
        });
        
        // Phone login button (placeholder)
        this.phoneBtn.addEventListener('click', () => {
            alert('Phone authentication coming soon!');
        });
    }
    
    setupRecaptcha() {
        try {
            this.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': (response) => {
                    console.log('✅ reCAPTCHA verified');
                },
                'expired-callback': () => {
                    console.log('⚠️ reCAPTCHA expired');
                }
            });
            console.log('✅ reCAPTCHA initialized');
        } catch (error) {
            console.error('❌ reCAPTCHA initialization error:', error);
        }
    }
    
    validateInput() {
        const input = this.loginInput.value.trim();
        const isValid = this.detectInputType(input) !== null;
        
        this.sendOtpBtn.disabled = !isValid;
        return isValid;
    }
    
    detectInputType(input) {
        if (!input) return null;
        
        // Phone number regex: supports international format with +91 and similar
        const phoneRegex = /^\+?\d{10,}$/;
        // Email regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (phoneRegex.test(input)) {
            return 'phone';
        } else if (emailRegex.test(input)) {
            return 'email';
        }
        
        return null;
    }
    
    async handleSendOtp() {
        const input = this.loginInput.value.trim();
        const inputType = this.detectInputType(input);
        
        if (!inputType) {
            alert('Please enter a valid email address or phone number (with country code, e.g., +91)');
            return;
        }
        
        this.sendOtpBtn.disabled = true;
        this.sendOtpBtn.textContent = 'Sending...';
        
        try {
            if (inputType === 'phone') {
                await this.handlePhoneOtp(input);
            } else if (inputType === 'email') {
                await this.handleEmailOtp(input);
            }
        } catch (error) {
            console.error('❌ Send OTP error:', error);
            alert(`Failed to send OTP: ${error.message}`);
            this.sendOtpBtn.disabled = false;
            this.sendOtpBtn.textContent = 'Send OTP';
        }
    }
    
    async handlePhoneOtp(phoneNumber) {
        try {
            console.log('📱 Sending OTP to phone:', phoneNumber);
            
            // Firebase phone authentication
            const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, this.recaptchaVerifier);
            console.log('✅ OTP sent to phone successfully');
            
            // Store confirmation result and input type for verification
            window.otpVerificationData = {
                type: 'phone',
                destination: phoneNumber,
                confirmationResult: confirmationResult
            };
            
            // Transition to OTP verification screen
            this.screenController.transitionTo(this.screenController.otpScreen);
            
            // Update OTP destination display
            document.getElementById('otpDestination').textContent = phoneNumber;
            
        } catch (error) {
            throw error;
        }
    }
    
    async handleEmailOtp(email) {
        try {
            console.log('📧 Sending mock OTP to email:', email);
            
            // Mock email OTP system using fixed code "1234"
            const mockOtp = "1234";
            
            // Store mock OTP for verification
            window.otpVerificationData = {
                type: 'email',
                destination: email,
                otp: mockOtp,
                timestamp: Date.now()
            };
            
            // Transition to OTP verification screen
            this.screenController.transitionTo(this.screenController.otpScreen);
            
            // Update OTP destination display
            document.getElementById('otpDestination').textContent = email;
            
        } catch (error) {
            throw error;
        }
    }
    
    async handleGoogleLogin() {
        try {
            console.log('🔄 Initiating Google login...');
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;
            console.log('✅ Google login successful:', user.email);
            await this.handleSuccessfulLogin(user, 'Google');
        } catch (error) {
            console.error('❌ Google login error:', error);
            if (error.code === 'auth/popup-closed-by-user') {
                alert('Login cancelled. Please try again.');
            } else if (error.code === 'auth/configuration-not-found') {
                alert('Firebase configuration error. Please check your firebase-config.js file and ensure Google authentication is enabled in Firebase Console.');
            } else {
                alert(`Google login failed: ${error.message}`);
            }
        }
    }
    
    async handleMicrosoftLogin() {
        try {
            console.log('🔄 Initiating Microsoft login...');
            const result = await signInWithPopup(auth, microsoftProvider);
            const user = result.user;
            console.log('✅ Microsoft login successful:', user.email);
            await this.handleSuccessfulLogin(user, 'Microsoft');
        } catch (error) {
            console.error('❌ Microsoft login error:', error);
            if (error.code === 'auth/popup-closed-by-user') {
                alert('Login cancelled. Please try again.');
            } else if (error.code === 'auth/configuration-not-found') {
                alert('Firebase configuration error. Please check your firebase-config.js file and ensure Microsoft authentication is enabled in Firebase Console.');
            } else {
                alert(`Microsoft login failed: ${error.message}`);
            }
        }
    }
    
    async handleSuccessfulLogin(user, loginMethod = 'Unknown') {
        console.log('✅ Login successful for:', user.email);
        
        // Track login
        await LoginTracker.saveLoginRecord(user, loginMethod);
        
        // Store user data in sessionStorage
        const userEmail = user.email || user.phoneNumber || 'User';
        sessionStorage.setItem('userEmail', userEmail);
        sessionStorage.setItem('userName', userEmail); // Use email as username
        
        // Redirect to home page
        window.location.href = 'home.html';
    }
}

// OTP Verification functionality
class OTPVerification {
    constructor(screenController) {
        this.screenController = screenController;
        this.otpInputs = [
            document.getElementById('otp1'),
            document.getElementById('otp2'),
            document.getElementById('otp3'),
            document.getElementById('otp4')
        ];
        this.verifyBtn = document.getElementById('verifyOtpBtn');
        this.resendBtn = document.getElementById('resendOtpBtn');
        this.backBtn = document.getElementById('backToLoginBtn');
        this.errorEl = document.getElementById('otpError');
        
        this.init();
    }
    
    init() {
        // Setup OTP input handlers
        this.otpInputs.forEach((input, index) => {
            // Handle input
            input.addEventListener('input', (e) => {
                const value = e.target.value;
                
                // Only allow numbers
                e.target.value = value.replace(/[^0-9]/g, '');
                
                // Auto-focus next input
                if (e.target.value && index < this.otpInputs.length - 1) {
                    this.otpInputs[index + 1].focus();
                }
                
                // Add filled class
                if (e.target.value) {
                    e.target.classList.add('filled');
                } else {
                    e.target.classList.remove('filled');
                }
                
                // Clear error
                this.clearError();
            });
            
            // Handle backspace
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    this.otpInputs[index - 1].focus();
                    this.otpInputs[index - 1].value = '';
                    this.otpInputs[index - 1].classList.remove('filled');
                }
            });
            
            // Handle paste
            input.addEventListener('paste', (e) => {
                e.preventDefault();
                const pasteData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
                
                // Distribute pasted digits across inputs
                for (let i = 0; i < Math.min(pasteData.length, 4); i++) {
                    if (this.otpInputs[i]) {
                        this.otpInputs[i].value = pasteData[i];
                        this.otpInputs[i].classList.add('filled');
                    }
                }
                
                // Focus the next empty input or the last one
                const nextEmptyIndex = this.otpInputs.findIndex(inp => !inp.value);
                if (nextEmptyIndex !== -1) {
                    this.otpInputs[nextEmptyIndex].focus();
                } else {
                    this.otpInputs[3].focus();
                }
            });
        });
        
        // Verify button handler
        this.verifyBtn.addEventListener('click', () => {
            this.verifyOtp();
        });
        
        // Resend button handler
        this.resendBtn.addEventListener('click', () => {
            this.resendOtp();
        });
        
        // Back button handler
        this.backBtn.addEventListener('click', () => {
            this.goBackToLogin();
        });
        
        // Auto-focus first input when OTP screen becomes active
        setTimeout(() => {
            if (this.otpInputs[0]) {
                this.otpInputs[0].focus();
            }
        }, 600);
    }
    
    getEnteredOtp() {
        return this.otpInputs.map(input => input.value).join('');
    }
    
    clearOtpInputs() {
        this.otpInputs.forEach(input => {
            input.value = '';
            input.classList.remove('filled', 'error');
        });
        if (this.otpInputs[0]) {
            this.otpInputs[0].focus();
        }
    }
    
    showError(message) {
        this.errorEl.textContent = message;
        this.errorEl.classList.add('show');
        this.otpInputs.forEach(input => input.classList.add('error'));
    }
    
    clearError() {
        this.errorEl.textContent = '';
        this.errorEl.classList.remove('show');
        this.otpInputs.forEach(input => input.classList.remove('error'));
    }
    
    async verifyOtp() {
        const enteredOtp = this.getEnteredOtp();
        
        // Check if all digits are entered
        if (enteredOtp.length !== 4) {
            this.showError('Please enter all 4 digits');
            return;
        }
        
        this.verifyBtn.disabled = true;
        this.verifyBtn.textContent = 'Verifying...';
        
        try {
            const verificationData = window.otpVerificationData;
            
            if (!verificationData) {
                throw new Error('No verification data found');
            }
            
            if (verificationData.type === 'phone') {
                // Verify phone OTP using Firebase
                await this.verifyPhoneOtp(enteredOtp, verificationData.confirmationResult);
            } else if (verificationData.type === 'email') {
                // Verify email OTP (mock)
                await this.verifyEmailOtp(enteredOtp, verificationData.otp);
            }
            
        } catch (error) {
            console.error('❌ OTP verification error:', error);
            this.showError(error.message || 'Invalid OTP. Please try again.');
            this.clearOtpInputs();
            this.verifyBtn.disabled = false;
            this.verifyBtn.textContent = 'Verify Code';
        }
    }
    
    async verifyPhoneOtp(enteredOtp, confirmationResult) {
        try {
            // Use Firebase confirmation result to verify OTP
            const result = await confirmationResult.confirm(enteredOtp);
            const user = result.user;
            console.log('✅ Phone OTP verified successfully:', user.phoneNumber);
            
            // Track login
            await LoginTracker.saveLoginRecord(user, 'Phone');
            
            // Get user phone number
            const userPhone = user.phoneNumber;
            
            // Store user data in sessionStorage
            sessionStorage.setItem('userEmail', userPhone);
            sessionStorage.setItem('userName', userPhone); // Use phone as username
            
            // Success - show verified message
            this.verifyBtn.textContent = 'Verified ✓';
            
            // Redirect to home page
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 500);
            
        } catch (error) {
            if (error.code === 'auth/invalid-verification-code') {
                throw new Error('Invalid OTP. Please check and try again.');
            } else if (error.code === 'auth/code-expired') {
                throw new Error('OTP has expired. Please request a new one.');
            } else {
                throw error;
            }
        }
    }
    
    async verifyEmailOtp(enteredOtp, correctOtp) {
        // Mock email OTP verification
        return new Promise((resolve, reject) => {
            setTimeout(async () => {
                if (enteredOtp === correctOtp) {
                    console.log('✅ Email OTP verified successfully');
                    
                    // Get user email
                    const userEmail = window.otpVerificationData.destination;
                    
                    // Create a user object for tracking
                    const userInfo = {
                        email: userEmail,
                        phoneNumber: null,
                        displayName: userEmail
                    };
                    
                    // Track login
                    await LoginTracker.saveLoginRecord(userInfo, 'Email');
                    
                    // Store user data in sessionStorage
                    sessionStorage.setItem('userEmail', userEmail);
                    sessionStorage.setItem('userName', userEmail); // Use full email as username
                    
                    // Success - show verified message
                    this.verifyBtn.textContent = 'Verified ✓';
                    
                    // Redirect to home page
                    setTimeout(() => {
                        window.location.href = 'home.html';
                    }, 500);
                    
                    resolve();
                } else {
                    reject(new Error('Invalid OTP. Please try again.'));
                }
            }, 800); // Simulate network delay
        });
    }
    
    resendOtp() {
        // Disable resend button temporarily
        this.resendBtn.disabled = true;
        this.resendBtn.textContent = 'Sending...';
        
        // Clear current inputs
        this.clearOtpInputs();
        this.clearError();
        
        // Simulate resend delay
        setTimeout(() => {
            console.log('📲 OTP resent');
            this.resendBtn.textContent = 'OTP Sent ✓';
            
            setTimeout(() => {
                this.resendBtn.textContent = 'Resend OTP';
                this.resendBtn.disabled = false;
            }, 2000);
        }, 1000);
    }
    
    goBackToLogin() {
        // Clear OTP inputs and data
        this.clearOtpInputs();
        this.clearError();
        window.otpVerificationData = null;
        
        // Transition back to login screen
        this.screenController.transitionTo(this.screenController.loginScreen);
    }
}

// Logout functionality
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            try {
                await signOut(auth);
                console.log('✅ User logged out');
                // Reload the page to go back to login
                window.location.reload();
            } catch (error) {
                console.error('❌ Logout error:', error);
                alert('Logout failed. Please try again.');
            }
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Start screen transitions
    const screenController = new ScreenController();
    
    // Initialize quote rotator for loading screen
    let quoteRotator = null;
    
    // Start quote rotation when loading screen becomes active
    setTimeout(() => {
        quoteRotator = new QuoteRotator();
    }, 3000); // Start after splash screen (3s)
    
    // Stop quote rotation when moving to login screen
    setTimeout(() => {
        if (quoteRotator) {
            quoteRotator.stop();
        }
    }, 6000); // Stop after splash (3s) + loading (3s)
    
    // Initialize login form after a delay
    setTimeout(() => {
        const loginForm = new LoginForm(screenController);
    }, 6000); // Initialize after splash (3s) + loading (3s)
    
    // Initialize OTP verification (always ready when needed)
    const otpVerification = new OTPVerification(screenController);
    
    // Setup logout functionality
    setupLogout();
    
    // Add smooth transition styles to quote element
    const quoteElement = document.getElementById('quoteText');
    if (quoteElement) {
        quoteElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    }
});