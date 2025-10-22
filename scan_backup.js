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
        
        // Modals
        this.processingModal = document.getElementById('processingModal');
        this.resultsModal = document.getElementById('resultsModal');
        this.progressText = document.getElementById('progressText');
        
        // Results elements
        this.extractedText = document.getElementById('extractedText');
        this.resultPreviewImage = document.getElementById('resultPreviewImage');
        this.copyBtn = document.getElementById('copyBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.scanAgainBtn = document.getElementById('scanAgainBtn');
        this.closeResultsBtn = document.getElementById('closeResultsBtn');
        
        // State
        this.currentMode = 'document';
        this.flashEnabled = false;
        this.cameraStream = null;
        this.currentImageData = null;
        this.extractedTextContent = '';
        
        this.init();
    }
    
    init() {
        console.log('📱 Camera Scanner initialized');
        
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
                console.log('📋 Mode changed to:', this.currentMode);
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
            console.log('📑 Multi-page scan feature (coming soon)');
            this.showToast('Multi-page scan feature coming soon!');
        });
        
        // Settings button
        this.settingsBtn.addEventListener('click', () => {
            console.log('⚙️ Settings (coming soon)');
            this.showToast('Settings coming soon!');
        });
        
        // Results actions
        this.copyBtn.addEventListener('click', () => {
            this.copyToClipboard();
        });
        
        this.downloadBtn.addEventListener('click', () => {
            this.downloadText();
        });
        
        this.scanAgainBtn.addEventListener('click', () => {
            this.closeResults();
        });
        
        this.closeResultsBtn.addEventListener('click', () => {
            this.closeResults();
        });
        
        // Try to start camera
        this.startCamera();
    }
    
    async startCamera() {
        try {
            console.log('📷 Starting camera...');
            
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
            
            console.log('✅ Camera started successfully');
        } catch (error) {
            console.error('❌ Camera access denied:', error);
            this.previewPlaceholder.innerHTML = `
                <div class="placeholder-icon">⚠️</div>
                <p class="placeholder-text">Camera access denied<br>Use gallery to upload image</p>
            `;
        }
    }
    
    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
            console.log('🛑 Camera stopped');
        }
    }
    
    captureImage() {
        if (!this.cameraStream) {
            console.log('📁 No camera available, opening gallery');
            this.fileInput.click();
            return;
        }
        
        console.log('📸 Capturing image...');
        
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
                this.currentImageData = e.target.result;
                this.processImage(this.currentImageData);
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
        
        console.log('📁 Image uploaded:', file.name);
        
        // Read the file
        const reader = new FileReader();
        reader.onload = (e) => {
            this.currentImageData = e.target.result;
            this.processImage(this.currentImageData);
        };
        reader.readAsDataURL(file);
    }
    
    async processImage(imageSrc) {
        // Show captured image briefly
        this.capturedImage.src = imageSrc;
        this.capturedImage.style.display = 'block';
        this.cameraVideo.style.display = 'none';
        
        // Start OCR processing
        await this.performOCR(imageSrc);
    }
    
    async performOCR(imageSrc) {
        try {
            console.log('🔍 Starting OCR process...');
            
            // Show processing modal
            this.processingModal.style.display = 'flex';
            
            // Create Tesseract worker
            const worker = await Tesseract.createWorker('eng', 1, {
                logger: (m) => {
                    console.log(m);
                    if (m.status === 'recognizing text') {
                        const progress = Math.round(m.progress * 100);
                        this.progressText.textContent = `Processing: ${progress}%`;
                    } else {
                        this.progressText.textContent = m.status || 'Processing...';
                    }
                }
            });
            
            console.log('✅ OCR worker initialized');
            
            // Recognize text
            const { data: { text, confidence } } = await worker.recognize(imageSrc);
            
            console.log('✅ OCR completed with confidence:', confidence);
            console.log('Extracted text:', text);
            
            // Terminate worker
            await worker.terminate();
            
            // Hide processing modal
            this.processingModal.style.display = 'none';
            
            // Check if text was extracted
            if (text && text.trim().length > 0) {
                this.extractedTextContent = text.trim();
                this.showResults(this.extractedTextContent, imageSrc);
            } else {
                throw new Error('No text could be extracted from the image');
            }
            
        } catch (error) {
            console.error('❌ OCR error:', error);
            this.processingModal.style.display = 'none';
            this.showToast('Failed to extract text. Please try again.');
            this.resetCamera();
        }
    }
    
    showResults(text, imageSrc) {
        // Set extracted text
        this.extractedText.textContent = text;
        this.resultPreviewImage.src = imageSrc;
        
        // Show results modal
        this.resultsModal.style.display = 'flex';
        
        console.log('✅ Results displayed');
    }
    
    closeResults() {
        this.resultsModal.style.display = 'none';
        this.resetCamera();
    }
    
    resetCamera() {
        // Reset captured image
        this.capturedImage.style.display = 'none';
        this.cameraVideo.style.display = 'block';
        this.currentImageData = null;
        this.extractedTextContent = '';
        this.fileInput.value = '';
        
        console.log('🔄 Camera reset');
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
                    console.log('💡 Flash:', this.flashEnabled ? 'ON' : 'OFF');
                }).catch(err => {
                    console.log('❌ Flash not supported:', err);
                    this.showToast('Flash not supported on this device');
                });
            } else {
                console.log('❌ Flash not available');
                this.showToast('Flash not available');
            }
        }
    }
    
    copyToClipboard() {
        if (!this.extractedTextContent) return;
        
        navigator.clipboard.writeText(this.extractedTextContent)
            .then(() => {
                console.log('✅ Text copied to clipboard');
                
                // Visual feedback
                const originalText = this.copyBtn.innerHTML;
                this.copyBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    Copied!
                `;
                
                setTimeout(() => {
                    this.copyBtn.innerHTML = originalText;
                }, 2000);
            })
            .catch((err) => {
                console.error('❌ Failed to copy:', err);
                this.showToast('Failed to copy text');
            });
    }
    
    downloadText() {
        if (!this.extractedTextContent) return;
        
        // Create blob
        const blob = new Blob([this.extractedTextContent], { type: 'text/plain' });
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${Date.now()}.txt`;
        
        // Trigger download
        document.body.appendChild(a);
        a.click();
        
        // Cleanup
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        console.log('✅ Text downloaded');
        
        // Visual feedback
        const originalText = this.downloadBtn.innerHTML;
        this.downloadBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Downloaded!
        `;
        
        setTimeout(() => {
            this.downloadBtn.innerHTML = originalText;
        }, 2000);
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
    console.log('📱 Camera Scanner page loaded');
    new CameraScanner();
});
