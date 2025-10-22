// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { 
    getAuth, 
    onAuthStateChanged 
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { 
    getFirestore, 
    collection, 
    query, 
    where, 
    getDocs,
    deleteDoc,
    doc
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';
import firebaseConfig from './firebase-config.js';

// Initialize Firebase
let app;
let auth;
let db;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    console.log('âœ… Firebase initialized successfully');
} catch (error) {
    console.error('âŒ Firebase initialization error:', error);
}

class WarrantiesManager {
    constructor() {
        // Elements
        this.backBtn = document.getElementById('backBtn');
        this.addWarrantyBtn = document.getElementById('addWarrantyBtn');
        this.exportExcelBtn = document.getElementById('exportExcelBtn');
        this.loadingState = document.getElementById('loadingState');
        this.emptyState = document.getElementById('emptyState');
        this.warrantiesGrid = document.getElementById('warrantiesGrid');
        this.warrantyCount = document.getElementById('warrantyCount');
        this.scanNowBtn = document.getElementById('scanNowBtn');
        
        // Filter tabs
        this.filterTabs = document.querySelectorAll('.filter-tab');
        
        // Detail modal
        this.warrantyDetailModal = document.getElementById('warrantyDetailModal');
        this.closeDetailBtn = document.getElementById('closeDetailBtn');
        this.deleteWarrantyBtn = document.getElementById('deleteWarrantyBtn');
        
        // Detail elements
        this.detailName = document.getElementById('detailName');
        this.detailExpiration = document.getElementById('detailExpiration');
        this.detailStatus = document.getElementById('detailStatus');
        this.detailCreated = document.getElementById('detailCreated');
        this.detailFrontImage = document.getElementById('detailFrontImage');
        this.detailBackImage = document.getElementById('detailBackImage');
        this.detailBackImageContainer = document.getElementById('detailBackImageContainer');
        this.detailText = document.getElementById('detailText');
        this.detailNotes = document.getElementById('detailNotes');
        this.notesSection = document.getElementById('notesSection');
        this.frontTextTab = document.getElementById('frontTextTab');
        this.backTextTab = document.getElementById('backTextTab');
        
        // State
        this.warranties = [];
        this.currentFilter = 'all';
        this.currentWarranty = null;
        this.userEmail = null;
        
        this.init();
    }
    
    init() {
        console.log('ðŸ“‹ Warranties Manager initialized');
        
        // Check user authentication
        this.checkUserAuth();
        
        // Back button
        this.backBtn.addEventListener('click', () => {
            window.location.href = 'home.html';
        });
        
        // Add warranty button
        this.addWarrantyBtn.addEventListener('click', () => {
            window.location.href = 'scan.html';
        });
        
        // Scan now button
        this.scanNowBtn.addEventListener('click', () => {
            window.location.href = 'scan.html';
        });
        
        // Export to Excel button
        this.exportExcelBtn.addEventListener('click', () => {
            this.exportToExcel();
        });
        
        // Filter tabs
        this.filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentFilter = tab.dataset.filter;
                this.displayWarranties();
            });
        });
        
        // Close detail modal
        this.closeDetailBtn.addEventListener('click', () => {
            this.warrantyDetailModal.style.display = 'none';
        });
        
        // Delete warranty
        this.deleteWarrantyBtn.addEventListener('click', () => {
            this.deleteWarranty();
        });
        
        // Text tabs
        this.frontTextTab.addEventListener('click', () => {
            this.frontTextTab.classList.add('active');
            this.backTextTab.classList.remove('active');
            this.detailText.textContent = this.currentWarranty.frontText || 'No text extracted';
        });
        
        this.backTextTab.addEventListener('click', () => {
            this.backTextTab.classList.add('active');
            this.frontTextTab.classList.remove('active');
            this.detailText.textContent = this.currentWarranty.backText || 'No text extracted';
        });
    }
    
    checkUserAuth() {
        // First check sessionStorage
        const storedUserEmail = sessionStorage.getItem('userEmail');
        
        if (storedUserEmail) {
            this.userEmail = storedUserEmail;
            this.loadWarranties();
            return;
        }
        
        
        // For localStorage-only mode, use default local user
        // If Firebase is not properly configured, skip auth and use local storage
        if (!auth || firebaseConfig.apiKey === "YOUR_API_KEY") {
            console.log('ðŸ“¦ Running in localStorage-only mode');
            this.userEmail = 'local-user';
            sessionStorage.setItem('userEmail', this.userEmail);
            this.loadWarranties();
            return;
        }
        // Check Firebase auth state
        onAuthStateChanged(auth, (user) => {
            if (user) {
                this.userEmail = user.email || user.phoneNumber;
                sessionStorage.setItem('userEmail', this.userEmail);
                this.loadWarranties();
            } else {
                console.log('âš ï¸ No user found, using localStorage-only mode');
                this.userEmail = 'local-user';
                sessionStorage.setItem('userEmail', this.userEmail);
                this.loadWarranties();
            }
        });
    }
    
    async loadWarranties() {
        try {
            console.log('ðŸ“¥ Loading warranties...');
            
            // Show loading state
            this.loadingState.style.display = 'block';
            this.emptyState.style.display = 'none';
            this.warrantiesGrid.style.display = 'none';
            
            // Load from Firebase
            const q = query(
                collection(db, 'warranties'),
                where('userEmail', '==', this.userEmail)
            );
            
            const querySnapshot = await getDocs(q);
            this.warranties = [];
            
            querySnapshot.forEach((doc) => {
                this.warranties.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            console.log(`âœ… Loaded ${this.warranties.length} warranties from Firebase`);
            
            // Hide loading state
            this.loadingState.style.display = 'none';
            
            // Display warranties
            this.displayWarranties();
            
        } catch (error) {
            console.error('âŒ Error loading warranties:', error);
            
            // Fallback to localStorage
            console.log('ðŸ“¦ Loading from localStorage...');
            const localWarranties = JSON.parse(localStorage.getItem('warranties') || '[]');
            this.warranties = localWarranties.map((w, index) => ({
                id: `local-${index}`,
                ...w
            }));
            
            this.loadingState.style.display = 'none';
            this.displayWarranties();
        }
    }
    
    displayWarranties() {
        // Filter warranties
        const filtered = this.filterWarranties(this.warranties, this.currentFilter);
        
        // Update count
        const count = filtered.length;
        this.warrantyCount.textContent = count === 0 ? 'No warranties found' : 
            count === 1 ? '1 warranty' : `${count} warranties`;
        
        // Show empty state or grid
        if (filtered.length === 0) {
            this.emptyState.style.display = 'block';
            this.warrantiesGrid.style.display = 'none';
            return;
        }
        
        this.emptyState.style.display = 'none';
        this.warrantiesGrid.style.display = 'grid';
        
        // Render warranty cards
        this.warrantiesGrid.innerHTML = '';
        filtered.forEach(warranty => {
            const card = this.createWarrantyCard(warranty);
            this.warrantiesGrid.appendChild(card);
        });
    }
    
    filterWarranties(warranties, filter) {
        const now = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);
        
        return warranties.filter(warranty => {
            const expDate = new Date(warranty.expirationDate);
            const status = this.getWarrantyStatus(warranty);
            
            switch (filter) {
                case 'active':
                    return status === 'active';
                case 'expiring':
                    return status === 'expiring';
                case 'expired':
                    return status === 'expired';
                case 'all':
                default:
                    return true;
            }
        });
    }
    
    getWarrantyStatus(warranty) {
        const now = new Date();
        const expDate = new Date(warranty.expirationDate);
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(now.getDate() + 30);
        
        if (expDate < now) {
            return 'expired';
        } else if (expDate <= thirtyDaysFromNow) {
            return 'expiring';
        } else {
            return 'active';
        }
    }
    
    createWarrantyCard(warranty) {
        const card = document.createElement('div');
        const status = this.getWarrantyStatus(warranty);
        card.className = `warranty-card ${status}`;
        card.dataset.warrantyId = warranty.id;
        
        const statusText = status.charAt(0).toUpperCase() + status.slice(1);
        const statusEmoji = status === 'active' ? 'âœ“' : status === 'expiring' ? 'âš ï¸' : 'âœ•';
        
        const expDate = new Date(warranty.expirationDate);
        const createdDate = new Date(warranty.createdAt);
        
        card.innerHTML = `
            <span class="warranty-status-badge ${status}">${statusEmoji} ${statusText}</span>
            <img src="${warranty.frontImage}" alt="${warranty.name}" class="warranty-image">
            <h3 class="warranty-name">${warranty.name}</h3>
            <p class="warranty-expiration">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                Expires: ${expDate.toLocaleDateString()}
            </p>
            <p class="warranty-created">Created: ${createdDate.toLocaleDateString()}</p>
        `;
        
        card.addEventListener('click', () => {
            this.showWarrantyDetail(warranty);
        });
        
        return card;
    }
    
    showWarrantyDetail(warranty) {
        this.currentWarranty = warranty;
        const status = this.getWarrantyStatus(warranty);
        const statusText = status.charAt(0).toUpperCase() + status.slice(1);
        
        // Set basic info
        this.detailName.textContent = warranty.name;
        this.detailExpiration.textContent = new Date(warranty.expirationDate).toLocaleDateString();
        this.detailStatus.textContent = statusText;
        this.detailStatus.className = `info-value status ${status}`;
        this.detailCreated.textContent = new Date(warranty.createdAt).toLocaleDateString();
        
        // Set images
        this.detailFrontImage.src = warranty.frontImage;
        
        if (warranty.backImage) {
            this.detailBackImage.src = warranty.backImage;
            this.detailBackImageContainer.style.display = 'block';
            this.backTextTab.style.display = 'block';
        } else {
            this.detailBackImageContainer.style.display = 'none';
            this.backTextTab.style.display = 'none';
        }
        
        // Set text (default to front)
        this.frontTextTab.classList.add('active');
        this.backTextTab.classList.remove('active');
        this.detailText.textContent = warranty.frontText || 'No text extracted';
        
        // Set notes
        if (warranty.notes) {
            this.detailNotes.textContent = warranty.notes;
            this.notesSection.style.display = 'block';
        } else {
            this.notesSection.style.display = 'none';
        }
        
        // Show modal
        this.warrantyDetailModal.style.display = 'flex';
    }
    
    exportToExcel() {
        try {
            console.log('ðŸ“Š Exporting warranties to Excel...');
            
            // Check if there are any warranties
            if (this.warranties.length === 0) {
                alert('No warranties to export. Please scan some warranties first.');
                return;
            }
            
            // Prepare data for Excel
            const excelData = this.warranties.map(warranty => {
                const status = this.getWarrantyStatus(warranty);
                const statusText = status.charAt(0).toUpperCase() + status.slice(1);
                
                return {
                    'Warranty Name': warranty.name || '',
                    'Expiration Date': warranty.expirationDate ? new Date(warranty.expirationDate).toLocaleDateString() : '',
                    'Status': statusText,
                    'Created Date': warranty.createdAt ? new Date(warranty.createdAt).toLocaleDateString() : '',
                    'Front Text': warranty.frontText || '',
                    'Back Text': warranty.backText || '',
                    'Notes': warranty.notes || ''
                };
            });
            
            // Create workbook and worksheet
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(excelData);
            
            // Set column widths
            const colWidths = [
                { wch: 25 }, // Warranty Name
                { wch: 15 }, // Expiration Date
                { wch: 12 }, // Status
                { wch: 15 }, // Created Date
                { wch: 40 }, // Front Text
                { wch: 40 }, // Back Text
                { wch: 30 }  // Notes
            ];
            ws['!cols'] = colWidths;
            
            // Add worksheet to workbook
            XLSX.utils.book_append_sheet(wb, ws, 'Warranties');
            
            // Generate filename with current date
            const currentDate = new Date().toISOString().split('T')[0];
            const filename = `Warranties_${currentDate}.xlsx`;
            
            // Write and download file
            XLSX.writeFile(wb, filename);
            
            console.log('âœ… Excel file exported successfully:', filename);
            
            // Show success toast
            this.showToast('âœ… Warranties exported successfully!');
            
        } catch (error) {
            console.error('âŒ Error exporting to Excel:', error);
            alert('Failed to export warranties. Please try again.');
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
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
    
    async deleteWarranty() {
        if (!this.currentWarranty) return;
        
        const confirmed = confirm(`Are you sure you want to delete "${this.currentWarranty.name}"?`);
        if (!confirmed) return;
        
        try {
            console.log('ðŸ—‘ï¸ Deleting warranty:', this.currentWarranty.id);
            
            // Delete from Firebase if it's not a local-only warranty
            if (!this.currentWarranty.id.startsWith('local-')) {
                await deleteDoc(doc(db, 'warranties', this.currentWarranty.id));
                console.log('âœ… Warranty deleted from Firebase');
            }
            
            // Delete from localStorage
            const localWarranties = JSON.parse(localStorage.getItem('warranties') || '[]');
            const updatedWarranties = localWarranties.filter(w => w.createdAt !== this.currentWarranty.createdAt);
            localStorage.setItem('warranties', JSON.stringify(updatedWarranties));
            
            // Close modal and reload
            this.warrantyDetailModal.style.display = 'none';
            this.loadWarranties();
            
        } catch (error) {
            console.error('âŒ Error deleting warranty:', error);
            alert('Failed to delete warranty. Please try again.');
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('ðŸ“‹ Warranties page loaded');
    new WarrantiesManager();
});