// ==========================================
// ADMIN DASHBOARD LOGIC
// ==========================================

const AdminDashboard = {
    currentSection: 'dashboard',
    orders: [], // Will be loaded from server
    customers: [],

    init() {
        // Check admin auth
        if (!StorageManager.isAdminLoggedIn()) {
            window.location.href = '/';
            return;
        }

        this.attachNavigationListeners();
        this.attachModalListeners();
        this.loadData();
        this.renderDashboard();
    },

    // Attach navigation listeners
    attachNavigationListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.switchSection(section);
            });
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                StorageManager.clearAdminAuth();
                window.location.href = '/';
            }
        });
    },

    // Switch between sections
    switchSection(section) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });

        // Remove active from nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Show selected section
        const sectionEl = document.getElementById(`${section}Section`);
        if (sectionEl) {
            sectionEl.classList.add('active');
        }

        // Add active to nav link
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Update page title
        const titleMap = {
            dashboard: 'Dashboard',
            orders: 'All Orders',
            products: 'Manage Products',
            coupons: 'Manage Coupons',
            customers: 'Customers',
            analytics: 'Analytics & Reports'
        };

        document.getElementById('pageTitle').textContent = titleMap[section];
        this.currentSection = section;

        // Render section-specific data
        if (section === 'orders') {
            this.renderOrders();
        } else if (section === 'products') {
            this.renderProducts();
        } else if (section === 'coupons') {
            this.renderCoupons();
        } else if (section === 'customers') {
            this.renderCustomers();
        }
    },

    // Load data from server/storage
    async loadData() {
        try {
            // In production, these would fetch from the server
            // For now, we'll simulate with localStorage data
            
            const ordersData = localStorage.getItem('orders');
            this.orders = ordersData ? JSON.parse(ordersData) : [];

            // Extract unique customers from orders
            this.customers = this.extractCustomersFromOrders(this.orders);

            console.log('Data loaded:', {
                ordersCount: this.orders.length,
                customersCount: this.customers.length
            });
        } catch (error) {
            console.error('Error loading data:', error);
            this.orders = [];
            this.customers = [];
        }
    },

    // Extract customers from orders
    extractCustomersFromOrders(orders) {
        const customersMap = {};

        orders.forEach(order => {
            const phone = order.customerDetails.phone;
            if (!customersMap[phone]) {
                customersMap[phone] = {
                    phone: phone,
                    name: order.customerDetails.name,
                    orders: 0,
                    totalSpent: 0,
                    lastOrder: null
                };
            }
            customersMap[phone].orders += 1;
            customersMap[phone].totalSpent += order.total;
            customersMap[phone].lastOrder = new Date(order.createdAt);
        });

        return Object.values(customersMap).sort((a, b) => new Date(b.lastOrder) - new Date(a.lastOrder));
    },

    // ==========================================
    // DASHBOARD RENDERING
    // ==========================================

    renderDashboard() {
        // Calculate stats
        const stats = this.calculateStats();

        // Update stat cards
        document.getElementById('totalOrders').textContent = stats.totalOrders;
        document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue.toLocaleString('en-IN')}`;
        document.getElementById('totalProducts').textContent = getAllProducts().length;
        document.getElementById('totalCustomers').textContent = this.customers.length;

        // Render recent orders
        this.renderRecentOrders();

        // Attach quick action listeners
        this.attachQuickActionListeners();
    },

    calculateStats() {
        const today = new Date().toDateString();
        const thisMonth = new Date().getMonth();

        let totalOrders = 0;
        let todayOrders = 0;
        let totalRevenue = 0;

        this.orders.forEach(order => {
            totalOrders += 1;
            totalRevenue += order.total;

            const orderDate = new Date(order.createdAt).toDateString();
            if (orderDate === today) {
                todayOrders += 1;
            }
        });

        return {
            totalOrders,
            todayOrders,
            totalRevenue,
            monthOrders: this.orders.filter(o => new Date(o.createdAt).getMonth() === thisMonth).length
        };
    },

    renderRecentOrders() {
        const recentOrdersList = document.getElementById('recentOrdersList');
        if (!recentOrdersList) return;

        recentOrdersList.innerHTML = '';

        const recentOrders = this.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

        if (recentOrders.length === 0) {
            recentOrdersList.innerHTML = '<p style="color: var(--text-secondary);">No orders yet</p>';
            return;
        }

        recentOrders.forEach(order => {
            const orderEl = document.createElement('div');
            orderEl.className = 'order-item';
            orderEl.innerHTML = `
                <div class="order-item-header">
                    <span class="order-item-id">${order.orderId}</span>
                    <span class="order-item-status">${this.formatStatus(order.status)}</span>
                </div>
                <div style="font-size: 0.85rem; color: var(--text-secondary);">
                    ${order.customerDetails.name} • ${order.customerDetails.phone}
                </div>
                <div style="margin-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                    <span class="order-item-amount">₹${order.total.toLocaleString('en-IN')}</span>
                    <span style="font-size: 0.8rem; color: var(--text-tertiary);">${new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
            `;
            recentOrdersList.appendChild(orderEl);
        });
    },

    // ==========================================
    // ORDERS RENDERING
    // ==========================================

    renderOrders() {
        const ordersTableBody = document.getElementById('ordersTableBody');
        if (!ordersTableBody) return;

        ordersTableBody.innerHTML = '';

        if (this.orders.length === 0) {
            ordersTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">No orders found</td></tr>';
            return;
        }

        this.orders.forEach(order => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <span style="color: var(--primary); font-weight: 700;">${order.orderId}</span>
                </td>
                <td>
                    <div>${order.customerDetails.name}</div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary);">${order.customerDetails.phone}</div>
                </td>
                <td>${order.items.length} items</td>
                <td style="font-weight: 700;">₹${order.total.toLocaleString('en-IN')}</td>
                <td>
                    <span class="status-badge status-${this.getStatusClass(order.status)}">
                        ${this.formatStatus(order.status)}
                    </span>
                </td>
                <td>${new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                <td>
                    <div class="action-cell">
                        <button class="view-btn" data-order-id="${order.orderId}">View</button>
                        <button class="delete-btn" data-order-id="${order.orderId}">Delete</button>
                    </div>
                </td>
            `;
            ordersTableBody.appendChild(row);
        });

        // Attach event listeners
        document.querySelectorAll('[data-order-id]').forEach(btn => {
            if (btn.classList.contains('view-btn')) {
                btn.addEventListener('click', () => {
                    this.showOrderDetails(btn.dataset.orderId);
                });
            } else if (btn.classList.contains('delete-btn')) {
                btn.addEventListener('click', () => {
                    if (confirm('Are you sure you want to delete this order?')) {
                        this.deleteOrder(btn.dataset.orderId);
                    }
                });
            }
        });
    },

    showOrderDetails(orderId) {
        const order = this.orders.find(o => o.orderId === orderId);
        if (!order) return;

        const orderDetailsContent = document.getElementById('orderDetailsContent');
        let itemsHTML = order.items.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span>${item.name} x ${item.quantity}</span>
                <span>₹${(item.price * item.quantity).toLocaleString('en-IN')}</span>
            </div>
        `).join('');

        orderDetailsContent.innerHTML = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                <div>
                    <h4 style="margin-bottom: 12px;">Order Information</h4>
                    <p><strong>Order ID:</strong> ${order.orderId}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-${this.getStatusClass(order.status)}">${this.formatStatus(order.status)}</span></p>
                    <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString('en-IN')}</p>
                </div>
                <div>
                    <h4 style="margin-bottom: 12px;">Customer Information</h4>
                    <p><strong>Name:</strong> ${order.customerDetails.name}</p>
                    <p><strong>Phone:</strong> ${order.customerDetails.phone}</p>
                    <p><strong>Room:</strong> ${order.customerDetails.roomNumber}</p>
                    <p><strong>Location:</strong> ${order.customerDetails.location}</p>
                </div>
            </div>

            <h4 style="margin-bottom: 12px;">Order Items</h4>
            <div style="background-color: var(--background); padding: 12px; border-radius: 8px; margin-bottom: 20px;">
                ${itemsHTML}
            </div>

            <div style="background-color: var(--background); padding: 12px; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Subtotal</span>
                    <span>₹${order.subtotal.toLocaleString('en-IN')}</span>
                </div>
                ${order.discount > 0 ? `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--success);">
                        <span>Discount</span>
                        <span>-₹${order.discount.toLocaleString('en-IN')}</span>
                    </div>
                ` : ''}
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Delivery</span>
                    <span>₹${order.deliveryCharge.toLocaleString('en-IN')}</span>
                </div>
                <div style="display: flex; justify-content: space-between; border-top: 2px solid var(--border); padding-top: 8px; font-weight: 700;">
                    <span>Total</span>
                    <span>₹${order.total.toLocaleString('en-IN')}</span>
                </div>
            </div>

            ${order.customerDetails.specialInstructions ? `
                <div style="margin-top: 20px; background-color: #FFF3CD; padding: 12px; border-radius: 8px;">
                    <p><strong>Special Instructions:</strong></p>
                    <p>${order.customerDetails.specialInstructions}</p>
                </div>
            ` : ''}
        `;

        this.showModal('orderModal');
    },

    deleteOrder(orderId) {
        this.orders = this.orders.filter(o => o.orderId !== orderId);
        // In production, this would save to server
        localStorage.setItem('orders', JSON.stringify(this.orders));
        this.renderOrders();
        alert('Order deleted successfully');
    },

    // ==========================================
    // PRODUCTS RENDERING
    // ==========================================

    renderProducts() {
        const productsTableBody = document.getElementById('productsTableBody');
        if (!productsTableBody) return;

        productsTableBody.innerHTML = '';

        const products = getAllProducts();

        if (products.length === 0) {
            productsTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No products found</td></tr>';
            return;
        }

        products.forEach(product => {
            const row = document.createElement('tr');
            const statusClass = product.available && product.quantity > 0 ? 'status-confirmed' : 'status-cancelled';
            const statusText = product.available && product.quantity > 0 ? 'In Stock' : 'Out of Stock';

            row.innerHTML = `
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${this.capitalizeText(product.category)}</td>
                <td>₹${product.price}</td>
                <td>${product.quantity}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="action-cell">
                        <button class="edit-btn" data-product-id="${product.id}">Edit</button>
                        <button class="delete-btn" data-product-id="${product.id}">Delete</button>
                    </div>
                </td>
            `;
            productsTableBody.appendChild(row);
        });

        // Attach event listeners
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.editProduct(btn.dataset.productId);
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this product?')) {
                    deleteProduct(btn.dataset.productId);
                    this.renderProducts();
                }
            });
        });
    },

    editProduct(productId) {
        const product = getProductById(productId);
        if (!product) return;

        // Populate form with product data
        document.getElementById('productName').value = product.name;
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productOriginalPrice').value = product.originalPrice;
        document.getElementById('productQuantity').value = product.quantity;
        document.getElementById('productDescription').value = product.description;
        document.getElementById('productImage').value = product.image;
        document.getElementById('productAvailable').checked = product.available;

        document.getElementById('productModalTitle').textContent = 'Edit Product';
        document.getElementById('productForm').onsubmit = (e) => {
            e.preventDefault();
            this.saveProduct(productId);
        };

        this.showModal('productModal');
    },

    saveProduct(productId = null) {
        const name = document.getElementById('productName').value;
        const category = document.getElementById('productCategory').value;
        const price = parseFloat(document.getElementById('productPrice').value);
        const originalPrice = parseFloat(document.getElementById('productOriginalPrice').value) || price;
        const quantity = parseInt(document.getElementById('productQuantity').value);
        const description = document.getElementById('productDescription').value;
        const image = document.getElementById('productImage').value;
        const available = document.getElementById('productAvailable').checked;

        if (productId) {
            // Update existing product
            const product = getProductById(productId);
            if (product) {
                product.name = name;
                product.category = category;
                product.price = price;
                product.originalPrice = originalPrice;
                product.quantity = quantity;
                product.description = description;
                product.image = image;
                product.available = available;
            }
        } else {
            // Add new product
            addProduct({
                name,
                category,
                price,
                originalPrice,
                quantity,
                description,
                image,
                available
            });
        }

        this.hideModal('productModal');
        this.renderProducts();
        alert('Product saved successfully');
    },

    // ==========================================
    // COUPONS RENDERING
    // ==========================================

    renderCoupons() {
        const couponsTableBody = document.getElementById('couponsTableBody');
        if (!couponsTableBody) return;

        couponsTableBody.innerHTML = '';

        const coupons = getActiveCoupons();

        if (coupons.length === 0) {
            couponsTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No coupons found</td></tr>';
            return;
        }

        coupons.forEach(coupon => {
            const row = document.createElement('tr');
            const value = coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`;
            const statusClass = coupon.active ? 'status-confirmed' : 'status-cancelled';
            const statusText = coupon.active ? 'Active' : 'Inactive';

            row.innerHTML = `
                <td style="font-weight: 700; color: var(--primary);">${coupon.code}</td>
                <td>${this.capitalizeText(coupon.type)}</td>
                <td>${value}</td>
                <td>${coupon.usedCount}/${coupon.usageLimit}</td>
                <td>${coupon.validTill}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="action-cell">
                        <button class="edit-btn" data-coupon-id="${coupon.id}">Edit</button>
                        <button class="delete-btn" data-coupon-id="${coupon.id}">Delete</button>
                    </div>
                </td>
            `;
            couponsTableBody.appendChild(row);
        });

        // Attach event listeners
        document.querySelectorAll('[data-coupon-id]').forEach(btn => {
            if (btn.classList.contains('edit-btn')) {
                btn.addEventListener('click', () => {
                    this.editCoupon(btn.dataset.couponId);
                });
            } else if (btn.classList.contains('delete-btn')) {
                btn.addEventListener('click', () => {
                    if (confirm('Are you sure you want to delete this coupon?')) {
                        deleteCoupon(btn.dataset.couponId);
                        this.renderCoupons();
                    }
                });
            }
        });
    },

    editCoupon(couponId) {
        // Implementation for editing coupons
        alert('Edit functionality coming soon');
    },

    saveCoupon() {
        const code = document.getElementById('couponCode').value.toUpperCase();
        const type = document.getElementById('couponType').value;
        const value = parseFloat(document.getElementById('couponValue').value);
        const minOrder = parseFloat(document.getElementById('couponMinOrder').value);
        const maxDiscount = parseFloat(document.getElementById('couponMaxDiscount').value) || Infinity;
        const validTill = document.getElementById('couponValidTill').value;
        const usageLimit = parseInt(document.getElementById('couponUsageLimit').value) || 1000;
        const description = document.getElementById('couponDescription').value;

        addCoupon({
            code,
            type,
            value,
            minOrderValue: minOrder,
            maxDiscount,
            validTill,
            usageLimit,
            description
        });

        this.hideModal('couponModal');
        this.renderCoupons();
        alert('Coupon created successfully');
    },

    // ==========================================
    // CUSTOMERS RENDERING
    // ========================================== 

    renderCustomers() {
        const customersTableBody = document.getElementById('customersTableBody');
        if (!customersTableBody) return;

        customersTableBody.innerHTML = '';

        if (this.customers.length === 0) {
            customersTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">No customers found</td></tr>';
            return;
        }

        this.customers.forEach(customer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="font-weight: 700;">${customer.phone}</td>
                <td>${customer.name}</td>
                <td>${customer.orders}</td>
                <td>₹${customer.totalSpent.toLocaleString('en-IN')}</td>
                <td>${customer.lastOrder ? new Date(customer.lastOrder).toLocaleDateString('en-IN') : 'N/A'}</td>
                <td>
                    <button class="view-btn" style="padding: 6px 12px;">View Orders</button>
                </td>
            `;
            customersTableBody.appendChild(row);
        });
    },

    // ==========================================
    // UTILITY FUNCTIONS
    // ==========================================

    capitalizeText(text) {
        return text.charAt(0).toUpperCase() + text.slice(1);
    },

    formatStatus(status) {
        const statusMap = {
            'pending_payment': 'Pending Payment',
            'payment_confirmed': 'Confirmed',
            'preparing': 'Preparing',
            'out_for_delivery': 'Out for Delivery',
            'delivered': 'Delivered',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    },

    getStatusClass(status) {
        const classMap = {
            'pending_payment': 'pending',
            'payment_confirmed': 'confirmed',
            'preparing': 'confirmed',
            'out_for_delivery': 'delivering',
            'delivered': 'delivered',
            'cancelled': 'cancelled'
        };
        return classMap[status] || 'pending';
    },

    // ==========================================
    // MODAL FUNCTIONS
    // ==========================================

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('adminOverlay');
        if (modal) {
            modal.classList.add('active');
            overlay.classList.add('active');
        }
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('adminOverlay');
        if (modal) {
            modal.classList.remove('active');
            overlay.classList.remove('active');
        }
    },

    attachModalListeners() {
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal');
                if (modal) {
                    this.hideModal(modal.id);
                }
            });
        });

        // Overlay click
        const overlay = document.getElementById('adminOverlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    this.hideModal(modal.id);
                });
            });
        }

        // Product form
        const productForm = document.getElementById('productForm');
        if (productForm) {
            productForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProduct();
            });
        }

        // Coupon form
        const couponForm = document.getElementById('couponForm');
        if (couponForm) {
            couponForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveCoupon();
            });
        }

        // Add product button
        const addNewProductBtn = document.getElementById('addNewProductBtn');
        if (addNewProductBtn) {
            addNewProductBtn.addEventListener('click', () => {
                document.getElementById('productForm').reset();
                document.getElementById('productModalTitle').textContent = 'Add Product';
                document.getElementById('productForm').onsubmit = (e) => {
                    e.preventDefault();
                    this.saveProduct();
                };
                this.showModal('productModal');
            });
        }

        // Add coupon button
        const addNewCouponBtn = document.getElementById('addNewCouponBtn');
        if (addNewCouponBtn) {
            addNewCouponBtn.addEventListener('click', () => {
                document.getElementById('couponForm').reset();
                document.getElementById('couponModalTitle').textContent = 'Add Coupon';
                this.showModal('couponModal');
            });
        }
    }
};

// Initialize admin dashboard
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        AdminDashboard.init();
    });
} else {
    AdminDashboard.init();
}

// Global function to update coupon fields
function updateCouponFields() {
    const type = document.getElementById('couponType').value;
    // You can add logic here to show/hide specific fields based on coupon type
}
