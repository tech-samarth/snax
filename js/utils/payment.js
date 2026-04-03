// ==========================================
// PAYMENT UTILITY - Razorpay Integration
// ==========================================

const PaymentManager = {
    // Razorpay configuration
    razorpayKeyId: 'rzp_live_SYMuDN0wBgKxDV', // Replace with your actual key
    razorpayURL: 'https://checkout.razorpay.com/v1/checkout.js',

    // Initialize Razorpay
    async initializeRazorpay() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = this.razorpayURL;
            script.onload = () => resolve(true);
            script.onerror = () => reject(new Error('Failed to load Razorpay'));
            document.body.appendChild(script);
        });
    },

    // Create payment order on server
    async createPaymentOrder(amount, orderId, customerDetails) {
        try {
            const response = await fetch('http://localhost:3001/api/payment/create-order', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: amount,
                    orderId: orderId,
                    customerDetails: customerDetails
                })
            });

            if (!response.ok) throw new Error('Failed to create payment order');
            return await response.json();
        } catch (error) {
            console.error('Error creating payment order:', error);
            throw error;
        }
    },

    // Process payment with Razorpay
    async processPayment(options) {
        return new Promise((resolve, reject) => {
            // Ensure Razorpay is available
            if (typeof Razorpay === 'undefined') {
                reject(new Error('Razorpay not loaded'));
                return;
            }

            const razorpayOptions = {
                key: this.razorpayKeyId,
                amount: options.amount, // Amount in paise (₹1 = 100 paise)
                currency: 'INR',
                name: 'Snaxify',
                description: `Order #${options.orderId}`,
                order_id: options.razorpayOrderId,
                customer_id: options.customerId,
                
                prefill: {
                    name: options.customerName,
                    email: options.email || '',
                    contact: options.phoneNumber
                },

                notes: {
                    orderId: options.orderId,
                    roomNumber: options.roomNumber,
                    specialInstructions: options.specialInstructions || ''
                },

                theme: {
                    color: '#FF6B35'
                },

                handler: async function(response) {
                    try {
                        // Verify payment on server
                        const verification = await PaymentManager.verifyPayment(
                            response.razorpay_payment_id,
                            response.razorpay_order_id,
                            response.razorpay_signature,
                            options.orderId
                        );

                        if (verification.success) {
                            resolve({
                                success: true,
                                paymentId: response.razorpay_payment_id,
                                orderId: options.orderId
                            });
                        } else {
                            reject(new Error('Payment verification failed'));
                        }
                    } catch (error) {
                        reject(error);
                    }
                },

                modal: {
                    ondismiss: function() {
                        reject(new Error('Payment cancelled by user'));
                    }
                }
            };

            const razorpayInstance = new Razorpay(razorpayOptions);
            razorpayInstance.open();
        });
    },

    // Verify payment on server
    async verifyPayment(paymentId, orderId, signature, snaxifyOrderId) {
        try {
            const response = await fetch('/api/payment/verify', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    razorpay_payment_id: paymentId,
                    razorpay_order_id: orderId,
                    razorpay_signature: signature,
                    orderId: snaxifyOrderId
                })
            });

            if (!response.ok) throw new Error('Payment verification failed');
            return await response.json();
        } catch (error) {
            console.error('Error verifying payment:', error);
            throw error;
        }
    },

    // Send invoice via WhatsApp
    async sendWhatsAppInvoice(phoneNumber, orderData, invoiceDetails) {
        try {
            const response = await fetch('/api/whatsapp/send-invoice', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    phoneNumber: phoneNumber,
                    orderData: orderData,
                    invoiceDetails: invoiceDetails
                })
            });

            if (!response.ok) throw new Error('Failed to send WhatsApp invoice');
            return await response.json();
        } catch (error) {
            console.error('Error sending WhatsApp invoice:', error);
            // This is non-critical, so don't throw
            return { success: false, error: error.message };
        }
    },

    // Calculate payment amount including all fees
    calculatePaymentAmount(cartValue, deliveryCharge, discountAmount) {
        const subtotal = cartValue;
        const total = subtotal + deliveryCharge - discountAmount;
        return Math.max(0, total); // In rupees
    },

    // Convert rupees to paise for Razorpay
    convertToPaise(rupees) {
        return Math.round(rupees * 100); // Convert to paise
    },

    // Format currency for display
    formatCurrency(amount) {
        return `₹${amount.toLocaleString('en-IN', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        })}`;
    },

    // Generate transaction reference
    generateTransactionRef() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9).toUpperCase();
        return `TXN${timestamp}${random}`;
    },

    // Handle payment timeout
    async handlePaymentTimeout(orderId) {
        try {
            const response = await fetch('/api/payment/timeout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    orderId: orderId,
                    timestamp: new Date().toISOString()
                })
            });

            if (!response.ok) throw new Error('Failed to handle payment timeout');
            return await response.json();
        } catch (error) {
            console.error('Error handling payment timeout:', error);
            return { success: false, error: error.message };
        }
    },

    // Retry payment for failed transaction
    async retryPayment(orderId, previousPaymentId) {
        try {
            const response = await fetch('/api/payment/retry', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    orderId: orderId,
                    previousPaymentId: previousPaymentId
                })
            });

            if (!response.ok) throw new Error('Failed to retry payment');
            return await response.json();
        } catch (error) {
            console.error('Error retrying payment:', error);
            throw error;
        }
    }
};

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PaymentManager;
}
