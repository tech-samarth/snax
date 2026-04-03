require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
const Razorpay = require('razorpay');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use(express.static(__dirname));



// Configuration
const PORT = process.env.PORT || 3000;
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_xxxxx';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'xxxxx';
const BAILEYS_API_KEY = process.env.BAILEYS_API_KEY || 'api_key_here';
const BAILEYS_API_URL = process.env.BAILEYS_API_URL || 'https://api.baileys.io';


const razorpay = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET
});


// Data directories
const DATA_DIR = path.join(__dirname, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const CUSTOMERS_FILE = path.join(DATA_DIR, 'customers.json');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Read JSON file
function readJsonFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        }
        return [];
    } catch (error) {
        console.error(`Error reading ${filePath}:`, error);
        return [];
    }
}

// Write JSON file
function writeJsonFile(filePath, data) {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        return true;
    } catch (error) {
        console.error(`Error writing to ${filePath}:`, error);
        return false;
    }
}

// Verify Razorpay payment signature
function verifyRazorpaySignature(orderId, paymentId, signature) {
    const data = `${orderId}|${paymentId}`;
    const calculatedSignature = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(data)
        .digest('hex');
    
    return calculatedSignature === signature;
}

// Send WhatsApp message via Baileys

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});



// Format invoice for WhatsApp
function formatInvoiceMessage(orderData, invoiceDetails) {
    let message = `📦 *Order Confirmation*\n\n`;
    message += `Order ID: ${orderData.orderId}\n`;
    message += `Status: ${orderData.status}\n\n`;
    
    message += `*Items:*\n`;
    orderData.items.forEach(item => {
        message += `• ${item.name} x${item.quantity} = ₹${(item.price * item.quantity).toLocaleString('en-IN')}\n`;
    });
    
    message += `\n*Payment Summary:*\n`;
    message += `Subtotal: ₹${invoiceDetails.subtotal.toLocaleString('en-IN')}\n`;
    
    if (invoiceDetails.discount > 0) {
        message += `Discount: -₹${invoiceDetails.discount.toLocaleString('en-IN')}\n`;
    }
    
    message += `Delivery: ₹${invoiceDetails.delivery.toLocaleString('en-IN')}\n`;
    message += `*Total: ₹${invoiceDetails.total.toLocaleString('en-IN')}*\n\n`;
    
    message += `📍 Delivery to: ${orderData.customerDetails.roomNumber}, ${orderData.customerDetails.location}\n`;
    message += `📞 Phone: ${orderData.customerDetails.phone}\n\n`;
    
    message += `Thank you for ordering with Snaxify! Your order will be delivered soon. 🚚`;
    
    return message;
}

// ==========================================
// PAYMENT ROUTES
// ==========================================

// Create Razorpay order
app.post('/api/payment/create-order', async (req, res) => {
    try {
        const { amount } = req.body;

        const order = await razorpay.orders.create({
            amount: amount, // amount in paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`
        });

        res.json(order);

    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        res.status(500).json({ error: 'Failed to create order' });
    }
});

// Verify payment
app.post('/api/payment/verify', async (req, res) => {
    try {
        const { razorpay_payment_id, razorpay_order_id, razorpay_signature, orderId } = req.body;
        
        // Verify signature
        const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        
        if (isValid) {
            // Save payment record
            const payments = readJsonFile(PAYMENTS_FILE);
            payments.push({
                paymentId: razorpay_payment_id,
                orderId: orderId,
                razorpayOrderId: razorpay_order_id,
                status: 'completed',
                createdAt: new Date().toISOString()
            });
            writeJsonFile(PAYMENTS_FILE, payments);
            
            res.json({ success: true, message: 'Payment verified successfully' });
        } else {
            res.status(400).json({ success: false, error: 'Invalid signature' });
        }
    } catch (error) {
        console.error('Error verifying payment:', error);
        res.status(500).json({ success: false, error: 'Payment verification failed' });
    }
});

// ==========================================
// ORDER ROUTES
// ==========================================

// Save order
app.post('/api/orders/save', async (req, res) => {
    try {
        const orderData = req.body;
        
        // Read existing orders
        const orders = readJsonFile(ORDERS_FILE);
        
        // Add new order
        orders.push(orderData);
        
        // Write back to file
        writeJsonFile(ORDERS_FILE, orders);
        
        // Update customer data
        const customers = readJsonFile(CUSTOMERS_FILE);
        const existingCustomer = customers.find(c => c.phone === orderData.customerDetails.phone);
        
        if (existingCustomer) {
            existingCustomer.orders.push(orderData.orderId);
            existingCustomer.lastOrder = new Date().toISOString();
        } else {
            customers.push({
                phone: orderData.customerDetails.phone,
                name: orderData.customerDetails.name,
                orders: [orderData.orderId],
                firstOrder: new Date().toISOString(),
                lastOrder: new Date().toISOString()
            });
        }
        
        writeJsonFile(CUSTOMERS_FILE, customers);
        
        res.json({ success: true, orderId: orderData.orderId });
    } catch (error) {
        console.error('Error saving order:', error);
        res.status(500).json({ success: false, error: 'Failed to save order' });
    }
});

// Get all orders (admin only)
app.get('/api/orders/all', async (req, res) => {
    try {
        const orders = readJsonFile(ORDERS_FILE);
        res.json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Get order by ID
app.get('/api/orders/:orderId', async (req, res) => {
    try {
        const orders = readJsonFile(ORDERS_FILE);
        const order = orders.find(o => o.orderId === req.params.orderId);
        
        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (error) {
        console.error('Error fetching order:', error);
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Update order status (admin only)
app.put('/api/orders/:orderId/status', async (req, res) => {
    try {
        const { status } = req.body;
        const orders = readJsonFile(ORDERS_FILE);
        const order = orders.find(o => o.orderId === req.params.orderId);
        
        if (order) {
            order.status = status;
            order.updatedAt = new Date().toISOString();
            writeJsonFile(ORDERS_FILE, orders);
            
            res.json({ success: true, order });
        } else {
            res.status(404).json({ error: 'Order not found' });
        }
    } catch (error) {
        console.error('Error updating order:', error);
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// ==========================================
// WHATSAPP ROUTES
// ==========================================

// Send WhatsApp invoice
app.post('/api/whatsapp/send-invoice', async (req, res) => {
    try {
        const { phoneNumber, orderData, invoiceDetails } = req.body;
        
        // Format invoice message
        const message = formatInvoiceMessage(orderData, invoiceDetails);
        
        // Send via Baileys
        const result = await sendWhatsAppMessage(phoneNumber, message);
        
        if (result) {
            res.json({ success: true, messageId: result.messageId });
        } else {
            res.json({ success: false, error: 'Failed to send WhatsApp message' });
        }
    } catch (error) {
        console.error('Error sending WhatsApp invoice:', error);
        res.status(500).json({ success: false, error: 'Failed to send invoice' });
    }
});

// ==========================================
// CUSTOMER ROUTES
// ==========================================

// Get all customers (admin only)
app.get('/api/customers/all', async (req, res) => {
    try {
        const customers = readJsonFile(CUSTOMERS_FILE);
        res.json(customers);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// ==========================================
// ANALYTICS ROUTES
// ==========================================

// Get sales analytics
app.get('/api/analytics/sales', async (req, res) => {
    try {
        const orders = readJsonFile(ORDERS_FILE);
        
        // Calculate sales data
        let totalSales = 0;
        let totalOrders = 0;
        let dailySales = {};
        
        orders.forEach(order => {
            if (order.status === 'payment_confirmed' || order.status === 'delivered') {
                totalSales += order.total;
                totalOrders += 1;
                
                const date = new Date(order.createdAt).toDateString();
                dailySales[date] = (dailySales[date] || 0) + order.total;
            }
        });
        
        res.json({
            totalSales,
            totalOrders,
            dailySales
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        res.status(500).json({ error: 'Failed to fetch analytics' });
    }
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==========================================
// ERROR HANDLING
// ==========================================

app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log(`\n🍟 Snaxify Server is running on port ${PORT}`);
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🔐 Using Razorpay Key: ${RAZORPAY_KEY_ID.slice(0, 10)}...`);
    console.log(`📊 Data stored in: ${DATA_DIR}\n`);
});

module.exports = app;
