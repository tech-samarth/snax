// ==========================================
// MAIN APPLICATION LOGIC
// ==========================================

const App = {
    currentCategory: 'all',
    currentSearchQuery: '',
    displayedProducts: [],

    // Initialize application
    init() {
        this.renderProducts();
        this.attachEventListeners();
        this.loadUserLocation();
        StorageManager.logActivity('PAGE_LOAD', { page: 'home' });
    },

    // Render products to the grid
    renderProducts(products = null) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        // Get products to display
        if (!products) {
            if (this.currentSearchQuery) {
                products = searchProducts(this.currentSearchQuery);
            } else {
                products = getProductsByCategory(this.currentCategory);
            }
        }

        this.displayedProducts = products;
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                    <p style="font-size: 1.2rem; margin-bottom: 10px;">😕 No products found</p>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            return;
        }

        products.forEach((product, index) => {
            const productCard = this.createProductCard(product);
            productsGrid.appendChild(productCard);
            
            // Stagger animation
            productCard.style.animationDelay = `${index * 0.05}s`;
        });
    },

    // Create individual product card
    createProductCard(product) {
        const card = document.createElement('div');
        card.className = 'product-card';

        const availabilityClass = product.available && product.quantity > 0 ? 'available' : '';
        const availabilityText = product.available && product.quantity > 0 ? '✓ In Stock' : '✗ Out of Stock';
        const discountPercentage = product.originalPrice > product.price
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;

        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/200'">
                <div class="badge-stock ${availabilityClass}">${availabilityText}</div>
                ${discountPercentage > 0 ? `<div style="position: absolute; top: 8px; left: 8px; background-color: var(--danger); color: white; padding: 4px 10px; border-radius: var(--radius-sm); font-size: 12px; font-weight: 600;">-${discountPercentage}%</div>` : ''}
            </div>
            <div class="product-body">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-category">${this.capitalizeText(product.category)}</p>
                <div class="product-price">
                    <span>₹${product.price}</span>
                    ${product.originalPrice > product.price ? `<span class="original">₹${product.originalPrice}</span>` : ''}
                </div>
                <div class="product-footer">
                    <button class="view-details-btn" data-product-id="${product.id}">View Details</button>
                    <button class="add-to-cart-btn" data-product-id="${product.id}" ${!product.available || product.quantity === 0 ? 'disabled' : ''}>
                        Add to Cart
                    </button>
                </div>
            </div>
        `;

        // Add event listeners to buttons
        card.querySelector('.view-details-btn').addEventListener('click', () => {
            UI.showProductModal(product.id);
            StorageManager.logActivity('VIEW_PRODUCT', { productId: product.id });
        });

        const addBtn = card.querySelector('.add-to-cart-btn');
        if (!addBtn.disabled) {
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                Cart.addItem(product.id, 1);
            });
        }

        return card;
    },

    // Capitalize category text
    capitalizeText(text) {
        return text.charAt(0).toUpperCase() + text.slice(1);
    },

    // Attach event listeners
    attachEventListeners() {
        // Category filter chips
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', (e) => {
                // Remove active class from all chips
                document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                // Add active class to clicked chip
                e.target.classList.add('active');
                
                this.currentCategory = e.target.dataset.category;
                this.currentSearchQuery = '';
                
                // Clear search input
                const searchInput = document.getElementById('searchInput');
                if (searchInput) {
                    searchInput.value = '';
                }
                
                this.renderProducts();
                StorageManager.logActivity('FILTER_CATEGORY', { category: this.currentCategory });
            });
        });

        // Search functionality
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let searchTimeout;
            
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                
                searchTimeout = setTimeout(() => {
                    this.currentSearchQuery = e.target.value.trim();
                    
                    if (this.currentSearchQuery) {
                        // Remove active filter when searching
                        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                        document.querySelector('[data-category="all"]').classList.add('active');
                        this.currentCategory = 'all';
                    }
                    
                    this.renderProducts();
                    
                    if (this.currentSearchQuery) {
                        StorageManager.logActivity('SEARCH', { query: this.currentSearchQuery, resultCount: this.displayedProducts.length });
                    }
                }, 300);
            });

            // Search on Enter key
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    clearTimeout(searchTimeout);
                    this.currentSearchQuery = e.target.value.trim();
                    this.renderProducts();
                }
            });
        }

        // Search button
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const searchInput = document.getElementById('searchInput');
                if (searchInput) {
                    this.currentSearchQuery = searchInput.value.trim();
                    this.renderProducts();
                }
            });
        }
    },

    // Load user location from storage
    loadUserLocation() {
        const savedLocation = localStorage.getItem('userLocation');
        if (savedLocation) {
            document.getElementById('locationText').textContent = savedLocation;
        }
    }
};

// ==========================================
// CHECKOUT FORM HANDLING
// ==========================================

const CheckoutForm = {
    init() {
        const checkoutForm = document.getElementById('checkoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCheckout();
            });
        }

        // Phone number validation
        const phoneInput = document.getElementById('phoneNumber');
        if (phoneInput) {
            phoneInput.addEventListener('input', (e) => {
                // Allow only digits
                e.target.value = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
            });
        }

        // Room number validation
        const roomInput = document.getElementById('roomNumber');
        if (roomInput) {
            roomInput.addEventListener('input', (e) => {
                // Allow alphanumeric
                e.target.value = e.target.value.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 20);
            });
        }
    },

    // Handle checkout submission
    async handleCheckout() {
        // Get form data
        const roomNumber = document.getElementById('roomNumber').value.trim();
        const phoneNumber = document.getElementById('phoneNumber').value.trim();
        const customerName = document.getElementById('customerName').value.trim();
        const specialInstructions = document.getElementById('specialInstructions').value.trim();

        // Validate required fields
        if (!roomNumber || !phoneNumber) {
            showToast('Room number and phone number are required', 'error');
            return;
        }

        if (phoneNumber.length !== 10) {
            showToast('Phone number must be 10 digits', 'error');
            return;
        }

        // Validate cart
        if (!Cart.validateCheckout()) {
            return;
        }

        // Create order object
        const orderId = StorageManager.generateOrderId();
        const orderData = {
            orderId: orderId,
            items: Cart.getItems(),
            subtotal: Cart.getSubtotal(),
            deliveryCharge: Cart.getDeliveryCharge(),
            discount: Cart.getDiscountAmount(),
            total: Cart.getTotal(),
            appliedCoupon: Cart.appliedCoupon,
            customerDetails: {
                name: customerName || 'Guest',
                phone: phoneNumber,
                roomNumber: roomNumber,
                location: document.getElementById('locationText').textContent,
                specialInstructions: specialInstructions
            },
            status: 'pending_payment',
            createdAt: new Date().toISOString()
        };

        // Save customer details temporarily
        StorageManager.saveTempCustomerDetails(orderData.customerDetails);

        try {
            // Initialize Razorpay if not already initialized
            if (typeof Razorpay === 'undefined') {
                await PaymentManager.initializeRazorpay();
            }

            // Create payment order on server
            const paymentOrder = await PaymentManager.createPaymentOrder(
                PaymentManager.convertToPaise(orderData.total),
                orderId,
                orderData.customerDetails
            );

            // Process payment
            const paymentResult = await PaymentManager.processPayment({
                amount: PaymentManager.convertToPaise(orderData.total),
                orderId: orderId,
                razorpayOrderId: paymentOrder.id,
                customerId: phoneNumber,
                customerName: customerName || 'Guest',
                phoneNumber: phoneNumber,
                roomNumber: roomNumber,
                specialInstructions: specialInstructions,
                email: 'customer@snaxify.me'
            });

            if (paymentResult.success) {
                // Update order status
                orderData.status = 'payment_confirmed';
                orderData.paymentId = paymentResult.paymentId;

                // Save order to database
                await StorageManager.saveOrder(orderData);

                // Send WhatsApp invoice
                await PaymentManager.sendWhatsAppInvoice(phoneNumber, orderData, {
                    invoiceNumber: orderId,
                    date: new Date().toLocaleDateString('en-IN'),
                    items: Cart.getItems(),
                    subtotal: Cart.getSubtotal(),
                    discount: Cart.getDiscountAmount(),
                    delivery: Cart.getDeliveryCharge(),
                    total: Cart.getTotal()
                });

                // Increment coupon usage
                if (Cart.appliedCoupon) {
                    incrementCouponUsage(Cart.appliedCoupon.code);
                }

                // Log activity
                StorageManager.logActivity('PAYMENT_SUCCESS', { orderId, amount: orderData.total });

                // Show success modal
                UI.showSuccess(orderId);
            }
        } catch (error) {
            console.error('Checkout error:', error);
            showToast(`Error: ${error.message}`, 'error');
            StorageManager.logActivity('PAYMENT_FAILED', { orderId, error: error.message });
        }
    }
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        App.init();
        CheckoutForm.init();
    });
} else {
    App.init();
    CheckoutForm.init();
}
