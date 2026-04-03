// ==========================================
// STORAGE UTILITY - For managing data persistence
// ==========================================

const StorageManager = {
    // API endpoint for server-side storage
    apiURL: '/api',

    // Save order to database
    async saveOrder(orderData) {
        try {
            const response = await fetch(`${this.apiURL}/orders/save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            
            if (!response.ok) throw new Error('Failed to save order');
            return await response.json();
        } catch (error) {
            console.error('Error saving order:', error);
            // Fallback to localStorage if server fails
            return this.saveOrderLocally(orderData);
        }
    },

    // Fallback: Save order locally
    saveOrderLocally(orderData) {
        try {
            const orders = JSON.parse(localStorage.getItem('orders')) || [];
            orders.push(orderData);
            localStorage.setItem('orders', JSON.stringify(orders));
            return { success: true, orderId: orderData.orderId };
        } catch (error) {
            console.error('Error saving order locally:', error);
            return { success: false, error: error.message };
        }
    },

    // Get cart from localStorage
    getCart() {
        try {
            const cart = localStorage.getItem('cart');
            return cart ? JSON.parse(cart) : [];
        } catch (error) {
            console.error('Error retrieving cart:', error);
            return [];
        }
    },

    // Save cart to localStorage
    saveCart(cartItems) {
        try {
            localStorage.setItem('cart', JSON.stringify(cartItems));
            return true;
        } catch (error) {
            console.error('Error saving cart:', error);
            return false;
        }
    },

    // Clear cart
    clearCart() {
        try {
            localStorage.removeItem('cart');
            return true;
        } catch (error) {
            console.error('Error clearing cart:', error);
            return false;
        }
    },

    // Save applied coupon
    saveCoupon(couponData) {
        try {
            localStorage.setItem('appliedCoupon', JSON.stringify(couponData));
            return true;
        } catch (error) {
            console.error('Error saving coupon:', error);
            return false;
        }
    },

    // Get applied coupon
    getAppliedCoupon() {
        try {
            const coupon = localStorage.getItem('appliedCoupon');
            return coupon ? JSON.parse(coupon) : null;
        } catch (error) {
            console.error('Error retrieving coupon:', error);
            return null;
        }
    },

    // Clear applied coupon
    clearCoupon() {
        try {
            localStorage.removeItem('appliedCoupon');
            return true;
        } catch (error) {
            console.error('Error clearing coupon:', error);
            return false;
        }
    },

    // Generate unique order ID
    generateOrderId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9).toUpperCase();
        return `SNX${timestamp}${random}`;
    },

    // Save customer details temporarily
    saveTempCustomerDetails(details) {
        try {
            localStorage.setItem('tempCustomer', JSON.stringify(details));
            return true;
        } catch (error) {
            console.error('Error saving customer details:', error);
            return false;
        }
    },

    // Get temporary customer details
    getTempCustomerDetails() {
        try {
            const details = localStorage.getItem('tempCustomer');
            return details ? JSON.parse(details) : null;
        } catch (error) {
            console.error('Error retrieving customer details:', error);
            return null;
        }
    },

    // Clear temporary customer details
    clearTempCustomerDetails() {
        try {
            localStorage.removeItem('tempCustomer');
            return true;
        } catch (error) {
            console.error('Error clearing customer details:', error);
            return false;
        }
    },

    // Log user activity (for analytics)
    logActivity(activityType, data = {}) {
        try {
            const activity = {
                type: activityType,
                timestamp: new Date().toISOString(),
                data: data
            };
            
            const activities = JSON.parse(localStorage.getItem('activities')) || [];
            activities.push(activity);
            
            // Keep only last 100 activities
            if (activities.length > 100) {
                activities.shift();
            }
            
            localStorage.setItem('activities', JSON.stringify(activities));
            return true;
        } catch (error) {
            console.error('Error logging activity:', error);
            return false;
        }
    },

    // Get admin login status
    isAdminLoggedIn() {
        try {
            const adminAuth = localStorage.getItem('adminAuth');
            if (!adminAuth) return false;
            
            const { token, expiresAt } = JSON.parse(adminAuth);
            const now = new Date().getTime();
            
            if (now > expiresAt) {
                localStorage.removeItem('adminAuth');
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('Error checking admin login:', error);
            return false;
        }
    },

    // Set admin login token
    setAdminAuth(token, durationMinutes = 480) {
        try {
            const expiresAt = new Date().getTime() + (durationMinutes * 60 * 1000);
            const adminAuth = {
                token: token,
                expiresAt: expiresAt
            };
            localStorage.setItem('adminAuth', JSON.stringify(adminAuth));
            return true;
        } catch (error) {
            console.error('Error setting admin auth:', error);
            return false;
        }
    },

    // Clear admin login
    clearAdminAuth() {
        try {
            localStorage.removeItem('adminAuth');
            return true;
        } catch (error) {
            console.error('Error clearing admin auth:', error);
            return false;
        }
    },

    // Get admin token
    getAdminToken() {
        try {
            const adminAuth = localStorage.getItem('adminAuth');
            if (adminAuth) {
                return JSON.parse(adminAuth).token;
            }
            return null;
        } catch (error) {
            console.error('Error getting admin token:', error);
            return null;
        }
    }
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageManager;
}
