// ==========================================
// CART MANAGEMENT
// ==========================================

const Cart = {
    items: [],
    appliedCoupon: null,
    
    // Initialize cart from storage
    init() {
        this.items = StorageManager.getCart();
        this.appliedCoupon = StorageManager.getAppliedCoupon();
        this.updateCartUI();
    },

    // Add item to cart
    addItem(productId, quantity = 1) {
        const product = getProductById(productId);
        
        if (!product) {
            showToast('Product not found', 'error');
            return false;
        }

        if (!product.available || product.quantity <= 0) {
            showToast('Product is not available', 'error');
            return false;
        }

        // Check if product already in cart
        const existingItem = this.items.find(item => item.productId === productId);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.items.push({
                productId: productId,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity
            });
        }

        this.save();
        this.updateCartUI();
        StorageManager.logActivity('ADD_TO_CART', { productId, quantity });
        showToast(`${product.name} added to cart`, 'success');
        
        return true;
    },

    // Remove item from cart
    removeItem(productId) {
        const index = this.items.findIndex(item => item.productId === productId);
        if (index !== -1) {
            const item = this.items[index];
            this.items.splice(index, 1);
            this.save();
            this.updateCartUI();
            StorageManager.logActivity('REMOVE_FROM_CART', { productId });
            showToast(`${item.name} removed from cart`, 'success');
            return true;
        }
        return false;
    },

    // Update item quantity
    updateQuantity(productId, quantity) {
        const item = this.items.find(i => i.productId === productId);
        
        if (!item) {
            return false;
        }

        if (quantity <= 0) {
            return this.removeItem(productId);
        }

        const product = getProductById(productId);
        if (quantity > product.quantity) {
            showToast(`Only ${product.quantity} items available`, 'warning');
            return false;
        }

        item.quantity = quantity;
        this.save();
        this.updateCartUI();
        StorageManager.logActivity('UPDATE_QUANTITY', { productId, quantity });
        
        return true;
    },

    // Get cart subtotal
    getSubtotal() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    },

    // Get delivery charge
    getDeliveryCharge() {
        const subtotal = this.getSubtotal();
        
        // Free delivery above ₹500, otherwise ₹60
        if (subtotal >= 500) {
            return 0;
        } else if (subtotal >= 200) {
            return 30;
        }
        
        return 60;
    },

    // Apply coupon code
    applyCoupon(couponCode) {
        // Clear previous coupon
        this.appliedCoupon = null;

        const validation = validateCoupon(
            couponCode,
            this.getSubtotal(),
            this.items
        );

        if (!validation.valid) {
            showToast(validation.error, 'error');
            return false;
        }

        const coupon = validation.coupon;
        const discount = calculateDiscount(coupon, this.getSubtotal(), this.items);

        this.appliedCoupon = {
            code: coupon.code,
            id: coupon.id,
            discountAmount: discount,
            type: coupon.type,
            description: coupon.description
        };

        StorageManager.saveCoupon(this.appliedCoupon);
        this.updateCartUI();
        StorageManager.logActivity('APPLY_COUPON', { couponCode, discount });
        showToast(`Coupon applied! You save ₹${discount}`, 'success');
        
        return true;
    },

    // Remove applied coupon
    removeCoupon() {
        this.appliedCoupon = null;
        StorageManager.clearCoupon();
        this.updateCartUI();
        showToast('Coupon removed', 'info');
        return true;
    },

    // Get discount amount
    getDiscountAmount() {
        if (!this.appliedCoupon) {
            return 0;
        }
        return this.appliedCoupon.discountAmount;
    },

    // Get total cart value
    getTotal() {
        const subtotal = this.getSubtotal();
        const delivery = this.getDeliveryCharge();
        const discount = this.getDiscountAmount();
        return Math.max(0, subtotal + delivery - discount);
    },

    // Get cart item count
    getItemCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    },

    // Get cart items
    getItems() {
        return this.items;
    },

    // Clear cart
    clear() {
        this.items = [];
        this.appliedCoupon = null;
        this.save();
        StorageManager.clearCoupon();
        this.updateCartUI();
        StorageManager.logActivity('CLEAR_CART', {});
        return true;
    },

    // Check if cart is empty
    isEmpty() {
        return this.items.length === 0;
    },

    // Save cart to storage
    save() {
        StorageManager.saveCart(this.items);
    },

    // Update cart UI elements
    updateCartUI() {
        // Update cart count in navbar
        const cartCount = document.getElementById('cartCount');
        const itemCount = this.getItemCount();
        if (cartCount) {
            cartCount.textContent = itemCount > 0 ? itemCount : '0';
        }

        // Update cart items display
        const cartItemsContainer = document.getElementById('cartItems');
        const cartEmpty = document.getElementById('cartEmpty');
        
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = '';

        if (this.isEmpty()) {
            if (cartEmpty) cartEmpty.style.display = 'block';
            return;
        }

        if (cartEmpty) cartEmpty.style.display = 'none';

        this.items.forEach(item => {
            const cartItemEl = document.createElement('div');
            cartItemEl.className = 'cart-item';
            cartItemEl.innerHTML = `
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/60'">
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
                    <div class="cart-item-controls">
                        <button class="qty-btn minus" data-product-id="${item.productId}">−</button>
                        <input type="number" class="qty-input" value="${item.quantity}" data-product-id="${item.productId}" readonly>
                        <button class="qty-btn plus" data-product-id="${item.productId}">+</button>
                        <button class="cart-item-remove" data-product-id="${item.productId}">🗑️</button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(cartItemEl);
        });

        // Update cart summary
        this.updateCartSummary();

        // Add event listeners
        this.attachCartEventListeners();
    },

    // Update cart summary (totals)
    updateCartSummary() {
        const subtotal = this.getSubtotal();
        const delivery = this.getDeliveryCharge();
        const discount = this.getDiscountAmount();
        const total = this.getTotal();

        // Update sidebar cart summary
        const updateElement = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = `₹${value.toLocaleString('en-IN')}`;
        };

        updateElement('subtotal', subtotal);
        updateElement('deliveryCharge', delivery);
        updateElement('totalAmount', total);

        // Update checkout summary
        updateElement('checkoutSubtotal', subtotal);
        updateElement('checkoutDeliveryCharge', delivery);
        updateElement('checkoutTotalAmount', total);

        // Show/hide discount row
        const discountRow = document.getElementById('discountRow');
        const checkoutDiscountRow = document.getElementById('checkoutDiscountRow');
        
        if (discount > 0) {
            if (discountRow) {
                discountRow.style.display = 'flex';
                const discountAmountEl = document.getElementById('discountAmount');
                if (discountAmountEl) {
                    discountAmountEl.textContent = `-₹${discount.toLocaleString('en-IN')}`;
                }
            }
            if (checkoutDiscountRow) {
                checkoutDiscountRow.style.display = 'flex';
                const checkoutDiscountEl = document.getElementById('checkoutDiscountAmount');
                if (checkoutDiscountEl) {
                    checkoutDiscountEl.textContent = `-₹${discount.toLocaleString('en-IN')}`;
                }
            }
        } else {
            if (discountRow) discountRow.style.display = 'none';
            if (checkoutDiscountRow) checkoutDiscountRow.style.display = 'none';
        }
    },

    // Attach event listeners to cart controls
    attachCartEventListeners() {
        // Quantity increment/decrement buttons
        document.querySelectorAll('.cart-item-controls .qty-btn').forEach(btn => {
            btn.removeEventListener('click', this.handleQtyClick);
            btn.addEventListener('click', (e) => {
                const productId = e.target.dataset.productId;
                const item = this.items.find(i => i.productId === productId);
                
                if (!item) return;

                if (e.target.classList.contains('plus')) {
                    this.updateQuantity(productId, item.quantity + 1);
                } else if (e.target.classList.contains('minus')) {
                    this.updateQuantity(productId, item.quantity - 1);
                }
            });
        });

        // Remove buttons
        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.removeEventListener('click', this.handleRemoveClick);
            btn.addEventListener('click', (e) => {
                const productId = e.target.dataset.productId;
                this.removeItem(productId);
            });
        });
    },

    // Validate cart before checkout
    validateCheckout() {
        if (this.isEmpty()) {
            showToast('Your cart is empty', 'error');
            return false;
        }

        // Verify all items are still available
        for (const item of this.items) {
            const product = getProductById(item.productId);
            if (!product || !product.available || product.quantity < item.quantity) {
                showToast(`${item.name} is no longer available in required quantity`, 'error');
                return false;
            }
        }

        return true;
    }
};

// Initialize cart when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        Cart.init();
    });
} else {
    Cart.init();
}
