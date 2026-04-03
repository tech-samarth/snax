// ==========================================
// UI MANAGEMENT
// ==========================================

const UI = {
    // Get all modal and overlay elements
    modals: {
        quickAdd: null,
        checkout: null,
        success: null
    },
    
    overlays: {
        main: null
    },

    // Initialize UI
    init() {
        this.modals.quickAdd = document.getElementById('quickAddModal');
        this.modals.checkout = document.getElementById('checkoutModal');
        this.modals.success = document.getElementById('successModal');
        this.overlays.main = document.getElementById('overlay');

        this.attachEventListeners();
    },

    // Show modal
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            this.showOverlay();
        }
    },

    // Hide modal
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            // Hide overlay only if no other modal is open
            if (!this.isAnyModalOpen()) {
                this.hideOverlay();
            }
        }
    },

    // Hide all modals
    hideAllModals() {
        Object.keys(this.modals).forEach(key => {
            if (this.modals[key]) {
                this.modals[key].classList.remove('active');
            }
        });
        this.hideOverlay();
    },

    // Check if any modal is open
    isAnyModalOpen() {
        return Object.values(this.modals).some(modal => modal && modal.classList.contains('active'));
    },

    // Show overlay
    showOverlay() {
        if (this.overlays.main) {
            this.overlays.main.classList.add('active');
        }
    },

    // Hide overlay
    hideOverlay() {
        if (this.overlays.main) {
            this.overlays.main.classList.remove('active');
        }
    },

    // Show product quick view modal
    showProductModal(productId) {
        const product = getProductById(productId);
        if (!product) return;

        // Populate modal with product data
        document.getElementById('modalProductImage').src = product.image;
        document.getElementById('modalProductImage').onerror = function() {
            this.src = 'https://via.placeholder.com/400';
        };
        document.getElementById('modalProductName').textContent = product.name;
        document.getElementById('modalProductDescription').textContent = product.description;
        
        const priceEl = document.getElementById('modalProductPrice');
        const discountEl = document.getElementById('modalProductDiscount');
        
        priceEl.textContent = `₹${product.price}`;
        
        if (product.originalPrice > product.price) {
            discountEl.textContent = `Save ₹${product.originalPrice - product.price}`;
            discountEl.style.display = 'inline-block';
        } else {
            discountEl.style.display = 'none';
        }

        // Availability badge
        const availabilityBadge = document.getElementById('availabilityBadge');
        if (product.available && product.quantity > 0) {
            availabilityBadge.className = 'availability-badge available';
            availabilityBadge.textContent = '✓ In Stock';
        } else {
            availabilityBadge.className = 'availability-badge unavailable';
            availabilityBadge.textContent = '✗ Out of Stock';
        }

        // Reset quantity to 1
        document.querySelector('#quickAddModal .qty-input').value = 1;

        // Update add to cart button
        const addBtn = document.getElementById('addToCartModalBtn');
        if (product.available && product.quantity > 0) {
            addBtn.disabled = false;
            addBtn.textContent = 'Add to Cart';
            addBtn.dataset.productId = productId;
        } else {
            addBtn.disabled = true;
            addBtn.textContent = 'Out of Stock';
        }

        this.showModal('quickAddModal');
    },

    // Show cart sidebar
    showCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) {
            cartSidebar.classList.add('active');
            this.showOverlay();
        }
    },

    // Hide cart sidebar
    hideCart() {
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) {
            cartSidebar.classList.remove('active');
            if (!this.isAnyModalOpen()) {
                this.hideOverlay();
            }
        }
    },

    // Show checkout form
    showCheckout() {
        // Validate cart first
        if (!Cart.validateCheckout()) {
            return;
        }

        // Hide cart sidebar
        this.hideCart();

        // Show checkout modal
        this.showModal('checkoutModal');
    },

    // Show success modal
    showSuccess(orderId) {
        document.getElementById('orderIdDisplay').textContent = orderId;
        this.hideAllModals();
        this.showModal('successModal');
    },

    // Attach event listeners
    attachEventListeners() {
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // Overlay click to close
        if (this.overlays.main) {
            this.overlays.main.addEventListener('click', () => {
                this.hideAllModals();
            });
        }

        // Cart button
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => {
                this.showCart();
            });
        }

        // Close cart button
        const closeCartBtn = document.querySelector('.close-cart');
        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', () => {
                this.hideCart();
            });
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.showCheckout();
            });
        }

        // Continue shopping button
        const continueShoppingBtn = document.getElementById('continueShoppingBtn');
        if (continueShoppingBtn) {
            continueShoppingBtn.addEventListener('click', () => {
                this.hideAllModals();
                Cart.clear();
                window.location.href = '/';
            });
        }

        // Add to cart from modal
        const addToCartBtn = document.getElementById('addToCartModalBtn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => {
                const productId = addToCartBtn.dataset.productId;
                const quantity = parseInt(document.querySelector('#quickAddModal .qty-input').value);
                
                if (Cart.addItem(productId, quantity)) {
                    setTimeout(() => {
                        this.hideModal('quickAddModal');
                    }, 500);
                }
            });
        }

        // Quantity controls in modal
        const qtyInput = document.querySelector('#quickAddModal .qty-input');
        if (qtyInput) {
            const minusBtn = document.querySelector('#quickAddModal .qty-btn.minus');
            const plusBtn = document.querySelector('#quickAddModal .qty-btn.plus');

            minusBtn.addEventListener('click', () => {
                const currentValue = parseInt(qtyInput.value);
                if (currentValue > 1) {
                    qtyInput.value = currentValue - 1;
                }
            });

            plusBtn.addEventListener('click', () => {
                const currentValue = parseInt(qtyInput.value);
                qtyInput.value = currentValue + 1;
            });
        }

        // Apply coupon button
        const applyCouponBtn = document.getElementById('applyCouponBtn');
        if (applyCouponBtn) {
            applyCouponBtn.addEventListener('click', () => {
                const couponInput = document.getElementById('couponInput');
                const couponCode = couponInput.value.trim();
                
                if (couponCode) {
                    Cart.applyCoupon(couponCode);
                    couponInput.value = '';
                } else {
                    showToast('Please enter a coupon code', 'error');
                }
            });
        }

        // Coupon input - apply on Enter
        const couponInput = document.getElementById('couponInput');
        if (couponInput) {
            couponInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    document.getElementById('applyCouponBtn').click();
                }
            });
        }

        // Location button
        const locationDisplay = document.querySelector('.location-display');
        if (locationDisplay) {
            locationDisplay.addEventListener('click', () => {
                const location = prompt('Enter your location:');
                if (location) {
                    document.getElementById('locationText').textContent = location;
                    localStorage.setItem('userLocation', location);
                    showToast(`Location set to: ${location}`, 'success');
                }
            });
        }

        // Admin login button
        const adminLoginBtn = document.getElementById('adminLoginBtn');
        if (adminLoginBtn) {
            adminLoginBtn.addEventListener('click', () => {
                const password = prompt('Enter admin password:');
                if (password) {
                    // In production, this should be verified on the server
                    // For now, using a simple check
                    if (password === 'admin123') {
                        StorageManager.setAdminAuth('valid-token');
                        window.location.href = '/admin.html';
                    } else {
                        showToast('Invalid password', 'error');
                    }
                }
            });
        }
    }
};

// Toast notification function
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize UI when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        UI.init();
    });
} else {
    UI.init();
}
