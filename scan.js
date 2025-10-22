class CameraScanner {
    constructor() {
        // Elements
        this.backBtn = document.getElementById('backBtn');
        this.shutterBtn = document.getElementById('shutterBtn');
        this.galleryBtn = document.getElementById('galleryBtn');
        this.multiPageBtn = document.getElementById('multiPageBtn');
        this.flashBtn = document.getElementById('flashBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.fileInput = document.getElementById('fileInput');
        
        // Mode buttons
        this.modeBtns = document.querySelectorAll('.mode-btn');
        
        // Preview elements
        this.cameraPreview = document.getElementById('cameraPreview');
        this.cameraVideo = document.getElementById('cameraVideo');
        this.cameraCanvas = document.getElementById('cameraCanvas');
        this.capturedImage = document.getElementById('capturedImage');
        this.previewPlaceholder = document.getElementById('previewPlaceholder');
        this.scanSideIndicator = document.getElementById('scanSideIndicator');
        
        // Modals
        this.processingModal = document.getElementById('processingModal');
        this.progressText = document.getElementById('progressText');
        this.textConfirmModal = document.getElementById('textConfirmModal');
        this.backSideModal = document.getElementById('backSideModal');
        this.cropModal = document.getElementById('cropModal');
        this.warrantyModal = document.getElementById('warrantyModal');
        this.successModal = document.getElementById('successModal');
        
        // Text confirmation modal elements
        this.confirmTitle = document.getElementById('confirmTitle');
        this.confirmSubtitle = document.getElementById('confirmSubtitle');
        this.extractedTextArea = document.getElementById('extractedTextArea');
        this.charCount = document.getElementById('charCount');
        this.textWarning = document.getElementById('textWarning');
        this.confirmTextBtn = document.getElementById('confirmTextBtn');
        this.rescanBtn = document.getElementById('rescanBtn');
        
        // Back side modal buttons
        this.scanBackBtn = document.getElementById('scanBackBtn');
        this.skipBackBtn = document.getElementById('skipBackBtn');
        
        // Crop elements
        this.cropImage = document.getElementById('cropImage');
        this.cropTitle = document.getElementById('cropTitle');
        this.rotateCropBtn = document.getElementById('rotateCropBtn');
        this.resetCropBtn = document.getElementById('resetCropBtn');
        this.applyCropBtn = document.getElementById('applyCropBtn');
        this.closeCropBtn = document.getElementById('closeCropBtn');
        
        // Warranty form elements
        this.warrantyForm = document.getElementById('warrantyForm');
        this.warrantyName = document.getElementById('warrantyName');
        this.expirationDate = document.getElementById('expirationDate');
        this.warrantyNotes = document.getElementById('warrantyNotes');
        this.frontPreview = document.getElementById('frontPreview');
        this.backPreview = document.getElementById('backPreview');
        this.backPreviewContainer = document.getElementById('backPreviewContainer');
        this.cancelWarrantyBtn = document.getElementById('cancelWarrantyBtn');
        
        // Success modal buttons
        this.goHomeBtn = document.getElementById('goHomeBtn');
        this.scanAnotherBtn = document.getElementById('scanAnotherBtn');
        
        // State
        this.currentMode = 'document';
        this.flashEnabled = false;
        this.cameraStream = null;
        this.scanStep = 'front'; // 'front' or 'back'
        this.frontImageData = null;
        this.backImageData = null;
        this.frontCroppedData = null;
        this.backCroppedData = null;
        this.frontText = '';
        this.backText = '';
        this.cropper = null;
        this.currentCropSide = null;
        
        this.init();
    }
    
    init() {
        console.log('ðŸ“± Camera Scanner initialized');
        
        // Initialize localStorage-only mode if no user session exists
        if (!sessionStorage.getItem('userEmail')) {
            console.log('ðŸ“¦ Initializing localStorage-only mode');
            sessionStorage.setItem('userEmail', 'local-user');
        }
        
        // Back button
        this.backBtn.addEventListener('click', () => {
            this.stopCamera();
            window.location.href = 'home.html';
        });
        
        // Mode selection
        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.modeBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentMode = btn.dataset.mode;
                console.log('ðŸ“‹ Mode changed to:', this.currentMode);
            });
        });
        
        // Gallery button
        this.galleryBtn.addEventListener('click', () => {
            this.fileInput.click();
        });
        
        // File input
        this.fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                this.handleImageUpload(e.target.files[0]);
            }
        });
        
        // Shutter button
        this.shutterBtn.addEventListener('click', () => {
            this.captureImage();
        });
        
        // Flash button
        this.flashBtn.addEventListener('click', () => {
            this.toggleFlash();
        });
        
        // Multi-page button
        this.multiPageBtn.addEventListener('click', () => {
            this.showToast('Multi-page scan feature coming soon!');
        });
        
        // Settings button
        this.settingsBtn.addEventListener('click', () => {
            this.showToast('Settings coming soon!');
        });
        
        // Text confirmation modal
        this.confirmTextBtn.addEventListener('click', () => {
            this.handleTextConfirmation();
        });
        
        this.rescanBtn.addEventListener('click', () => {
            this.handleRescan();
        });
        
        // Character counter for textarea
        this.extractedTextArea.addEventListener('input', () => {
            this.updateCharCount();
        });
        
        // Back side modal
        this.scanBackBtn.addEventListener('click', () => {
            this.backSideModal.style.display = 'none';
            this.scanStep = 'back';
            this.scanSideIndicator.textContent = 'Scan Back Side';
            this.resetCamera();
        });
        
        this.skipBackBtn.addEventListener('click', () => {
            this.backSideModal.style.display = 'none';
            this.showCropModal('front');
        });
        
        // Crop buttons
        this.rotateCropBtn.addEventListener('click', () => {
            if (this.cropper) {
                this.cropper.rotate(90);
            }
        });
        
        this.resetCropBtn.addEventListener('click', () => {
            if (this.cropper) {
                this.cropper.reset();
            }
        });
        
        this.applyCropBtn.addEventListener('click', () => {
            this.applyCrop();
        });
        
        this.closeCropBtn.addEventListener('click', () => {
            this.closeCropModal();
        });
        
        // Warranty form
        this.warrantyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveWarranty();
        });
        
        this.cancelWarrantyBtn.addEventListener('click', () => {
            this.warrantyModal.style.display = 'none';
            this.resetAll();
        });
        
        // Success modal
        this.goHomeBtn.addEventListener('click', () => {
            window.location.href = 'home.html';
        });
        
        this.scanAnotherBtn.addEventListener('click', () => {
            this.successModal.style.display = 'none';
            this.resetAll();
        });
        
        // Try to start camera
        this.startCamera();
    }
    
    async startCamera() {
        try {
            console.log('ðŸ“· Starting camera...');
            
            const constraints = {
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            };
            
            this.cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.cameraVideo.srcObject = this.cameraStream;
            this.cameraVideo.style.display = 'block';
            this.previewPlaceholder.style.display = 'none';
            
            console.log('âœ… Camera started successfully');
        } catch (error) {
            console.error('âŒ Camera access denied:', error);
            this.previewPlaceholder.innerHTML = `
                <div class="placeholder-icon">âš ï¸</div>
                <p class="placeholder-text">Camera access denied<br>Use gallery to upload image</p>
                <p class="scan-side-indicator" id="scanSideIndicator">Scan Front Side</p>
            `;
            this.scanSideIndicator = document.getElementById('scanSideIndicator');
        }
    }
    
    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
            console.log('ðŸ›‘ Camera stopped');
        }
    }
    
    captureImage() {
        if (!this.cameraStream) {
            console.log('ðŸ“ No camera available, opening gallery');
            this.fileInput.click();
            return;
        }
        
        console.log(`ðŸ“¸ Capturing ${this.scanStep} side...`);
        
        // Set canvas dimensions to match video
        const video = this.cameraVideo;
        this.cameraCanvas.width = video.videoWidth;
        this.cameraCanvas.height = video.videoHeight;
        
        // Draw video frame to canvas
        const ctx = this.cameraCanvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        // Get image data
        this.cameraCanvas.toBlob((blob) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = e.target.result;
                this.processImage(imageData);
            };
            reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.95);
        
        // Visual feedback
        this.shutterBtn.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.shutterBtn.style.transform = '';
        }, 150);
    }
    
    handleImageUpload(file) {
        // Validate file type
        if (!file.type.match('image.*')) {
            this.showToast('Please upload an image file');
            return;
        }
        
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            this.showToast('Image size must be less than 10MB');
            return;
        }
        
        console.log(`ðŸ“ ${this.scanStep} image uploaded:`, file.name);
        
        // Read the file
        const reader = new FileReader();
        reader.onload = (e) => {
            this.processImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }
    
    async processImage(imageSrc) {
        // Show captured image briefly
        this.capturedImage.src = imageSrc;
        this.capturedImage.style.display = 'block';
        this.cameraVideo.style.display = 'none';
        
        // Store image data based on current step
        if (this.scanStep === 'front') {
            this.frontImageData = imageSrc;
        } else {
            this.backImageData = imageSrc;
        }
        
        // Start OCR processing
        await this.performOCR(imageSrc);
    }
    
    async performOCR(imageSrc) {
        try {
            console.log(`ðŸ” Starting OCR for ${this.scanStep} side...`);
            
            // Show processing modal
            this.processingModal.style.display = 'flex';
            
            // Create Tesseract worker
            const worker = await Tesseract.createWorker('eng', 1, {
                logger: (m) => {
                    if (m.status === 'recognizing text') {
                        const progress = Math.round(m.progress * 100);
                        this.progressText.textContent = `Processing ${this.scanStep} side: ${progress}%`;
                    } else {
                        this.progressText.textContent = m.status || 'Processing...';
                    }
                }
            });
            
            console.log('âœ… OCR worker initialized');
            
            // Recognize text
            const { data: { text } } = await worker.recognize(imageSrc);
            
            console.log(`âœ… OCR completed for ${this.scanStep} side`);
            console.log('Extracted text:', text);
            
            // Terminate worker
            await worker.terminate();
            
            // Store extracted text
            if (this.scanStep === 'front') {
                this.frontText = text.trim();
            } else {
                this.backText = text.trim();
            }
            
            // Hide processing modal
            this.processingModal.style.display = 'none';
            
            // Handle next step
            this.handleOCRComplete();
            
        } catch (error) {
            console.error('âŒ OCR error:', error);
            this.processingModal.style.display = 'none';
            this.showToast('Failed to extract text. Please try again.');
            this.resetCamera();
        }
    }
    
    handleOCRComplete() {
        // Show text confirmation modal
        this.showTextConfirmationModal();
    }
    
    showTextConfirmationModal() {
        const text = this.scanStep === 'front' ? this.frontText : this.backText;
        const sideName = this.scanStep === 'front' ? 'Front' : 'Back';
        
        // Update modal content
        this.confirmTitle.textContent = `Confirm ${sideName} Side Text`;
        this.confirmSubtitle.textContent = 'Please review and edit if needed';
        this.extractedTextArea.value = text || '';
        
        // Update character count
        this.updateCharCount();
        
        // Show/hide warning for empty text
        if (!text || text.trim().length === 0) {
            this.textWarning.classList.add('show');
            this.extractedTextArea.classList.add('empty');
        } else {
            this.textWarning.classList.remove('show');
            this.extractedTextArea.classList.remove('empty');
        }
        
        // Show modal
        this.textConfirmModal.style.display = 'flex';
        
        // Focus textarea after animation
        setTimeout(() => {
            this.extractedTextArea.focus();
        }, 400);
        
        console.log(`ðŸ“ Showing text confirmation for ${sideName} side`);
    }
    
    updateCharCount() {
        const text = this.extractedTextArea.value;
        const charLength = text.length;
        const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        
        this.charCount.textContent = `${charLength} characters â€¢ ${wordCount} words`;
        
        // Update empty state
        if (charLength === 0) {
            this.textWarning.classList.add('show');
            this.extractedTextArea.classList.add('empty');
        } else {
            this.textWarning.classList.remove('show');
            this.extractedTextArea.classList.remove('empty');
        }
    }
    
    handleTextConfirmation() {
        // Update the text with any edits made by user
        const editedText = this.extractedTextArea.value.trim();
        
        if (this.scanStep === 'front') {
            this.frontText = editedText;
        } else {
            this.backText = editedText;
        }
        
        console.log(`âœ… Text confirmed for ${this.scanStep} side`);
        
        // Hide confirmation modal
        this.textConfirmModal.style.display = 'none';
        
        // Proceed to next step
        if (this.scanStep === 'front') {
            // Front side confirmed, prompt for back side
            this.backSideModal.style.display = 'flex';
        } else {
            // Back side confirmed, proceed to crop
            this.showCropModal('front');
        }
    }
    
    handleRescan() {
        console.log(`ðŸ”„ Rescanning ${this.scanStep} side...`);
        
        // Hide confirmation modal
        this.textConfirmModal.style.display = 'none';
        
        // Clear the current side's data
        if (this.scanStep === 'front') {
            this.frontImageData = null;
            this.frontText = '';
        } else {
            this.backImageData = null;
            this.backText = '';
        }
        
        // Reset camera to retake photo
        this.resetCamera();
    }
    
    showCropModal(side) {
        this.currentCropSide = side;
        const imageData = side === 'front' ? this.frontImageData : this.backImageData;
        
        if (!imageData) {
            // If no image for this side, skip to next
            if (side === 'front' && this.backImageData) {
                this.showCropModal('back');
            } else {
                this.showWarrantyForm();
            }
            return;
        }
        
        this.cropTitle.textContent = side === 'front' ? 'Crop Front Side' : 'Crop Back Side';
        this.cropImage.src = imageData;
        this.cropModal.style.display = 'flex';
        
        // Initialize cropper
        setTimeout(() => {
            if (this.cropper) {
                this.cropper.destroy();
            }
            this.cropper = new Cropper(this.cropImage, {
                aspectRatio: NaN,
                viewMode: 1,
                autoCropArea: 0.9,
                responsive: true,
                background: false,
                guides: true,
                center: true,
                highlight: true,
                cropBoxMovable: true,
                cropBoxResizable: true,
                toggleDragModeOnDblclick: false,
            });
        }, 100);
    }
    
    applyCrop() {
        if (!this.cropper) return;
        
        // Get cropped canvas
        const canvas = this.cropper.getCroppedCanvas({
            maxWidth: 2048,
            maxHeight: 2048,
            fillColor: '#fff',
            imageSmoothingEnabled: true,
            imageSmoothingQuality: 'high',
        });
        
        // Get cropped image data
        const croppedData = canvas.toDataURL('image/jpeg', 0.95);
        
        // Store cropped data
        if (this.currentCropSide === 'front') {
            this.frontCroppedData = croppedData;
        } else {
            this.backCroppedData = croppedData;
        }
        
        console.log(`âœ… ${this.currentCropSide} side cropped`);
        
        // Close modal and proceed
        this.closeCropModal();
        
        // Check if we need to crop the back side
        if (this.currentCropSide === 'front' && this.backImageData) {
            this.showCropModal('back');
        } else {
            this.showWarrantyForm();
        }
    }
    
    closeCropModal() {
        this.cropModal.style.display = 'none';
        if (this.cropper) {
            this.cropper.destroy();
            this.cropper = null;
        }
    }
    
    showWarrantyForm() {
        // Set preview images
        this.frontPreview.src = this.frontCroppedData || this.frontImageData;
        
        if (this.backCroppedData || this.backImageData) {
            this.backPreview.src = this.backCroppedData || this.backImageData;
            this.backPreviewContainer.style.display = 'block';
        } else {
            this.backPreviewContainer.style.display = 'none';
        }
        
        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        this.expirationDate.setAttribute('min', today);
        
        // Show warranty modal
        this.warrantyModal.style.display = 'flex';
    }
    
    async saveWarranty() {
        console.log('💾 Saving warranty...');
        
        try {
            // Compress images before saving
            const frontImageCompressed = await this.compressImage(this.frontCroppedData || this.frontImageData);
            const backImageCompressed = this.backCroppedData || this.backImageData 
                ? await this.compressImage(this.backCroppedData || this.backImageData)
                : null;
            
            const warrantyData = {
                id: Date.now().toString(), // Add unique ID
                name: this.warrantyName.value.trim(),
                expirationDate: this.expirationDate.value,
                notes: this.warrantyNotes.value.trim(),
                frontImage: frontImageCompressed,
                backImage: backImageCompressed,
                frontText: this.frontText,
                backText: this.backText,
                createdAt: new Date().toISOString()
            };
            
            console.log('💾 Saving warranty:', warrantyData.name);
            
            // Get existing warranties from localStorage
            let warranties = JSON.parse(localStorage.getItem('warranties') || '[]');
            warranties.push(warrantyData);
            
            // Try to save to localStorage with error handling
            try {
                localStorage.setItem('warranties', JSON.stringify(warranties));
                console.log('✅ Warranty saved to localStorage');
            } catch (error) {
                if (error.name === 'QuotaExceededError') {
                    console.warn('⚠️ Storage quota exceeded, attempting cleanup...');
                    
                    // Try to free up space by removing oldest warranties
                    const cleaned = await this.cleanupStorage(warranties, warrantyData);
                    
                    if (!cleaned) {
                        // If cleanup didn't help, show error to user
                        this.showToast('❌ Storage full! Please delete old warranties.');
                        return;
                    }
                } else {
                    throw error; // Re-throw if it's a different error
                }
            }
            
            // Save to Firebase
            this.saveToFirebase(warrantyData);
            
        } catch (error) {
            console.error('❌ Error saving warranty:', error);
            this.showToast('Failed to save warranty. Please try again.');
        }
    }
    
    async compressImage(imageDataUrl, maxWidth = 1200, quality = 0.7) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                // Create canvas for compression
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                
                // Calculate new dimensions while maintaining aspect ratio
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                // Draw and compress
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                
                // Convert to compressed JPEG
                const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                
                console.log(`🗜️ Image compressed: ${(imageDataUrl.length / 1024).toFixed(0)}KB → ${(compressedDataUrl.length / 1024).toFixed(0)}KB`);
                
                resolve(compressedDataUrl);
            };
            img.src = imageDataUrl;
        });
    }
    
    async cleanupStorage(warranties, newWarranty) {
        try {
            // Sort warranties by date (oldest first)
            warranties.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            
            // Remove oldest 30% of warranties to free up space
            const removeCount = Math.max(1, Math.ceil(warranties.length * 0.3));
            const remainingWarranties = warranties.slice(removeCount);
            remainingWarranties.push(newWarranty);
            
            console.log(`🧹 Cleaning up: removing ${removeCount} oldest warranties`);
            
            // Try to save again with reduced data
            localStorage.setItem('warranties', JSON.stringify(remainingWarranties));
            
            this.showToast(`✅ Cleaned up ${removeCount} old warranties to free space`);
            return true;
            
        } catch (error) {
            console.error('❌ Cleanup failed:', error);
            return false;
        }
    }
    
    async saveToFirebase(warrantyData) {
        try {
            // Get user email from session
            const userEmail = sessionStorage.getItem('userEmail');
            
            if (!userEmail) {
                console.warn('âš ï¸ No user email found, skipping Firebase save');
                this.showSuccessModal();
                return;
            }
            
            // Import Firebase modules
            const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js');
            const { getFirestore, collection, addDoc } = await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js');
            const firebaseConfig = (await import('./firebase-config.js')).default;
            
            // Check if Firebase is properly configured
            if (firebaseConfig.apiKey === "YOUR_API_KEY") {
                console.log('ðŸ“¦ Firebase not configured, using localStorage-only mode');
                this.showSuccessModal();
                return;
            }
            
            // Initialize Firebase
            const app = initializeApp(firebaseConfig);
            const db = getFirestore(app);
            
            // Add user email to warranty data
            const firestoreData = {
                ...warrantyData,
                userEmail: userEmail
            };
            
            // Add to Firestore
            const docRef = await addDoc(collection(db, 'warranties'), firestoreData);
            
            console.log('âœ… Warranty saved to Firebase with ID:', docRef.id);
            
            this.showSuccessModal();
            
        } catch (error) {
            console.error('âŒ Firebase save error:', error);
            console.log('ðŸ“¦ Falling back to localStorage-only mode');
            // Still show success modal even if Firebase fails
            this.showSuccessModal();
        }
    }
    
    showSuccessModal() {
        // Hide warranty modal and show success
        this.warrantyModal.style.display = 'none';
        this.successModal.style.display = 'flex';
    }
    
    resetCamera() {
        // Reset captured image
        this.capturedImage.style.display = 'none';
        this.cameraVideo.style.display = 'block';
        this.fileInput.value = '';
    }
    
    resetAll() {
        // Reset all state
        this.scanStep = 'front';
        this.frontImageData = null;
        this.backImageData = null;
        this.frontCroppedData = null;
        this.backCroppedData = null;
        this.frontText = '';
        this.backText = '';
        this.currentCropSide = null;
        
        // Reset form
        this.warrantyForm.reset();
        
        // Reset UI
        this.scanSideIndicator.textContent = 'Scan Front Side';
        this.resetCamera();
        
        console.log('ðŸ”„ All reset');
    }
    
    toggleFlash() {
        this.flashEnabled = !this.flashEnabled;
        this.flashBtn.classList.toggle('active');
        
        // Try to enable/disable flash
        if (this.cameraStream) {
            const track = this.cameraStream.getVideoTracks()[0];
            const capabilities = track.getCapabilities();
            
            if (capabilities.torch) {
                track.applyConstraints({
                    advanced: [{ torch: this.flashEnabled }]
                }).then(() => {
                    console.log('ðŸ’¡ Flash:', this.flashEnabled ? 'ON' : 'OFF');
                }).catch(err => {
                    this.showToast('Flash not supported on this device');
                });
            } else {
                this.showToast('Flash not available');
            }
        }
    }
    
    showToast(message) {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: #2a2a2a;
            color: #ffffff;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('ðŸ“± Camera Scanner page loaded');
    new CameraScanner();
});