// ==========================================
// COUPONS DATABASE
// ==========================================

const COUPONS = [
    {
        id: 'COUP001',
        code: 'WELCOME50',
        type: 'percentage', // 'percentage' or 'product'
        value: 50, // percentage discount or fixed amount
        maxDiscount: 500, // maximum discount in rupees
        minOrderValue: 200, // minimum order value to apply coupon
        description: '50% off on first order (Max ₹500 discount)',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 1000, // total times coupon can be used
        usagePerUser: 1, // times a single user can use this coupon
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP002',
        code: 'FREESHIP',
        type: 'percentage',
        value: 100, // Free delivery = 100% discount on delivery
        maxDiscount: 60, // max delivery discount
        minOrderValue: 200,
        description: 'Free delivery on orders above ₹200',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 500,
        usagePerUser: 3,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP003',
        code: 'SWEET20',
        type: 'product',
        appliesTo: 'PROD004,PROD008,PROD012,PROD016,PROD020,PROD024', // product IDs
        value: 20, // fixed discount amount in rupees
        minQuantity: 1, // minimum quantity of applicable products
        description: '₹20 off on all sweets purchases',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 1000,
        usagePerUser: 5,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP004',
        code: 'SNACK30',
        type: 'percentage',
        value: 30,
        maxDiscount: 200,
        minOrderValue: 150,
        description: '30% off on all snacks',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 800,
        usagePerUser: 2,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP005',
        code: 'DRINK15',
        type: 'percentage',
        value: 15,
        maxDiscount: 100,
        minOrderValue: 100,
        description: '15% off on all beverages',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 1500,
        usagePerUser: 4,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP006',
        code: 'MEAL100',
        type: 'percentage',
        value: 25,
        maxDiscount: 150,
        minOrderValue: 250,
        description: '25% off on meal orders (Min ₹250)',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 600,
        usagePerUser: 2,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP007',
        code: 'MONDAY50',
        type: 'percentage',
        value: 50,
        maxDiscount: 300,
        minOrderValue: 300,
        description: 'Monday Special: 50% off (Max ₹300)',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 400,
        usagePerUser: 1,
        active: true,
        usedCount: 0,
        applicableDays: [1] // 1 = Monday
    },
    {
        id: 'COUP008',
        code: 'ALMONDS25',
        type: 'product',
        appliesTo: 'PROD013,PROD017', // Almonds and Mixed Nuts
        value: 25, // fixed discount
        minQuantity: 1,
        description: '₹25 off on dry fruits and nuts',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 700,
        usagePerUser: 3,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP009',
        code: 'BULK200',
        type: 'percentage',
        value: 20,
        maxDiscount: 500,
        minOrderValue: 500,
        description: 'Bulk Order Discount: 20% off on orders above ₹500',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 300,
        usagePerUser: 1,
        active: true,
        usedCount: 0
    },
    {
        id: 'COUP010',
        code: 'FIRST100',
        type: 'percentage',
        value: 100,
        maxDiscount: 100,
        minOrderValue: 200,
        description: 'Flat ₹100 off on minimum ₹200 order',
        validFrom: '2024-01-01',
        validTill: '2024-12-31',
        usageLimit: 250,
        usagePerUser: 1,
        active: true,
        usedCount: 0
    }
];

// Function to validate coupon code
function validateCoupon(couponCode, cartValue, cartItems = []) {
    const coupon = COUPONS.find(c => c.code.toUpperCase() === couponCode.toUpperCase());
    
    if (!coupon) {
        return { valid: false, error: 'Invalid coupon code' };
    }
    
    if (!coupon.active) {
        return { valid: false, error: 'This coupon has been deactivated' };
    }
    
    // Check if usage limit exceeded
    if (coupon.usedCount >= coupon.usageLimit) {
        return { valid: false, error: 'This coupon has reached its usage limit' };
    }
    
    // Check minimum order value
    if (cartValue < coupon.minOrderValue) {
        return { valid: false, error: `Minimum order value of ₹${coupon.minOrderValue} required` };
    }
    
    // Check validity dates
    const today = new Date().toISOString().split('T')[0];
    if (today < coupon.validFrom || today > coupon.validTill) {
        return { valid: false, error: 'This coupon is not valid for today' };
    }
    
    // Check if applicable to day of week (if specified)
    if (coupon.applicableDays) {
        const today = new Date();
        const dayOfWeek = today.getDay();
        if (!coupon.applicableDays.includes(dayOfWeek)) {
            return { valid: false, error: 'This coupon is not applicable on this day' };
        }
    }
    
    return { valid: true, coupon: coupon };
}

// Function to calculate discount amount
function calculateDiscount(coupon, cartValue, cartItems = []) {
    if (coupon.type === 'percentage') {
        const discount = (cartValue * coupon.value) / 100;
        return Math.min(discount, coupon.maxDiscount);
    } else if (coupon.type === 'product') {
        // Calculate discount for applicable products
        const applicableProducts = coupon.appliesTo.split(',');
        let discountAmount = 0;
        
        cartItems.forEach(item => {
            if (applicableProducts.includes(item.productId)) {
                discountAmount += coupon.value * item.quantity;
            }
        });
        
        return discountAmount;
    }
    
    return 0;
}

// Function to get all active coupons
function getActiveCoupons() {
    return COUPONS.filter(coupon => coupon.active);
}

// Function to get coupon details by code
function getCouponByCode(code) {
    return COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
}

// Function to increment coupon usage
function incrementCouponUsage(couponCode) {
    const coupon = COUPONS.find(c => c.code.toUpperCase() === couponCode.toUpperCase());
    if (coupon) {
        coupon.usedCount++;
        return true;
    }
    return false;
}

// Function to add new coupon (admin only)
function addCoupon(couponData) {
    const newCoupon = {
        id: `COUP${String(COUPONS.length + 1).padStart(3, '0')}`,
        active: true,
        usedCount: 0,
        ...couponData
    };
    COUPONS.push(newCoupon);
    return newCoupon;
}

// Function to update coupon (admin only)
function updateCoupon(couponId, updatedData) {
    const index = COUPONS.findIndex(c => c.id === couponId);
    if (index !== -1) {
        COUPONS[index] = { ...COUPONS[index], ...updatedData };
        return COUPONS[index];
    }
    return null;
}

// Function to deactivate coupon (admin only)
function deactivateCoupon(couponCode) {
    const coupon = COUPONS.find(c => c.code.toUpperCase() === couponCode.toUpperCase());
    if (coupon) {
        coupon.active = false;
        return true;
    }
    return false;
}

// Function to delete coupon (admin only)
function deleteCoupon(couponId) {
    const index = COUPONS.findIndex(c => c.id === couponId);
    if (index !== -1) {
        COUPONS.splice(index, 1);
        return true;
    }
    return false;
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        COUPONS,
        validateCoupon,
        calculateDiscount,
        getActiveCoupons,
        getCouponByCode,
        incrementCouponUsage,
        addCoupon,
        updateCoupon,
        deactivateCoupon,
        deleteCoupon
    };
}
