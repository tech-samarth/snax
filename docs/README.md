# 🍟 SNAXIFY - Quick Snacks Delivery Platform

A modern, mobile-first food delivery platform built with HTML5, CSS3, JavaScript, and Node.js. Designed for quick snack delivery with beautiful UI, interactive features, and secure payment integration.

## ✨ Features

### Customer Features
- **Beautiful Mobile-First UI** - Optimized for all devices
- **Interactive Product Catalog** - Browse products by category
- **Smart Search** - Real-time product search and filtering
- **Shopping Cart** - Add/remove items, manage quantities
- **Coupon System** - Multiple discount types (percentage, product-specific)
- **Secure Checkout** - Room number and phone verification
- **Razorpay Integration** - Safe online payments
- **WhatsApp Notifications** - Invoice delivery via WhatsApp using Baileys
- **Order Tracking** - View order status and history

### Admin Dashboard
- **Order Management** - View, filter, and manage all orders
- **Product Management** - Add, edit, delete products with inventory control
- **Coupon Management** - Create and manage discount coupons
- **Customer Analytics** - Track customer data and spending
- **Sales Reports** - View revenue and order statistics
- **Admin Authentication** - Secure admin access

## 📁 Project Structure

```
snaxify/
├── index.html                 # Main homepage
├── admin.html                 # Admin dashboard
├── server.js                  # Express.js backend server
├── package.json               # Node.js dependencies
├── .env.example               # Environment configuration template
│
├── css/
│   ├── main.css              # Main styles & variables
│   ├── home.css              # Homepage specific styles
│   └── admin.css             # Admin dashboard styles
│
├── js/
│   ├── main.js               # Main app logic
│   ├── ui.js                 # UI management & modals
│   ├── cart.js               # Shopping cart logic
│   ├── admin.js              # Admin dashboard logic
│   │
│   ├── data/
│   │   ├── products.js       # Product database & functions
│   │   └── coupons.js        # Coupon database & functions
│   │
│   └── utils/
│       ├── storage.js        # Data persistence & localStorage
│       └── payment.js        # Razorpay integration
│
├── data/                      # Server-side data storage (JSON files)
│   ├── orders.json           # All customer orders
│   ├── customers.json        # Customer data
│   └── payments.json         # Payment records
│
└── docs/
    ├── API.md                # API documentation
    ├── SETUP.md              # Detailed setup guide
    └── DEPLOYMENT.md         # Deployment instructions
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- A Razorpay account for payments
- Baileys API access for WhatsApp notifications

### Installation

1. **Clone/Extract the project**
```bash
cd snaxify
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` file with your credentials:
```
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
BAILEYS_API_KEY=your_baileys_key
DOMAIN=snaxify.me
DOMAIN_IP=68.183.86.37
```

4. **Start the server**
```bash
npm start
```

Server will run on `http://localhost:3000`

5. **Access the application**
- Customer Site: `http://localhost:3000`
- Admin Panel: `http://localhost:3000/admin.html`

## 🔐 Admin Access

**Default Admin Password**: `admin123` (Change in production!)

To access admin panel:
1. Click the user icon (👤) in the top-right corner
2. Enter the admin password
3. You'll be redirected to the admin dashboard

## 💳 Payment Integration

### Razorpay Setup

1. **Create Razorpay Account**
   - Sign up at https://razorpay.com
   - Get your API Key ID and Secret

2. **Add to .env**
```
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```

3. **How it Works**
   - Customer enters room number and phone
   - Cart total is calculated
   - Razorpay payment page opens
   - After successful payment, WhatsApp invoice is sent

## 📱 WhatsApp Notifications

### Baileys Configuration

Baileys allows sending messages via WhatsApp without official API:

1. **Set up Baileys API**
   - Deploy Baileys API service
   - Get API key and endpoint

2. **Configure in .env**
```
BAILEYS_API_URL=https://your-baileys-server.com
BAILEYS_API_KEY=your_api_key
```

3. **What Customers Receive**
   - Order confirmation with Order ID
   - Invoice with itemized breakdown
   - Delivery address and ETA
   - Special instructions confirmation

## 🎯 Coupon System

### Types of Coupons

1. **Percentage Discount**
   - Discount as percentage of cart value
   - Can have max discount cap
   - Requires minimum order value

2. **Product Specific**
   - Discount on specific products
   - Minimum quantity requirement
   - Fixed discount amount

### Example Coupons (Pre-loaded)
- `WELCOME50` - 50% off first order (Max ₹500)
- `FREESHIP` - Free delivery above ₹200
- `SWEET20` - ₹20 off on sweets
- `BULK200` - 20% off on orders above ₹500

## 📊 Admin Features

### Dashboard
- View total orders, revenue, products, and customers
- See recent orders at a glance
- Quick access to add products and coupons

### Orders Management
- Filter by status (Pending, Confirmed, Delivered, etc.)
- View detailed order information
- See customer details and items ordered
- Export order data

### Products Management
- Add new products with image URLs
- Edit product details (price, stock, availability)
- Delete products
- Track inventory levels

### Coupons Management
- Create new coupons with flexible rules
- Set validity period and usage limits
- View usage statistics
- Deactivate or delete coupons

### Customers
- View all customers and their order history
- Track total spending per customer
- See customer contact information

### Analytics
- Sales trends and daily revenue
- Top performing products
- Payment method breakdown
- Hourly order distribution

## 📦 Data Storage

All data is stored in JSON files on the server:

- **orders.json** - Contains all customer orders (admin only)
- **customers.json** - Customer information and order history
- **payments.json** - Payment transaction records

⚠️ **Important**: These files are NOT public and can only be accessed by:
- The server (for reading/writing)
- Admin panel with authentication
- Never exposed via URL

## 🛡️ Security Features

- ✅ Admin authentication required for admin panel
- ✅ Payment verification with Razorpay signatures
- ✅ Phone number validation (10 digits only)
- ✅ Room number validation
- ✅ CORS protection
- ✅ No sensitive data in localStorage
- ✅ Server-side data validation

## 🎨 Design Features

### Colors & Branding
- **Primary**: #FF6B35 (Orange - Energy & Excitement)
- **Secondary**: #00A86B (Green - Fresh & Healthy)
- **Accent**: #FFD60A (Yellow - Happiness)

### Animations
- Smooth page transitions
- Card hover effects
- Loading states
- Toast notifications
- Modal slide-ups
- Badge pop animations

### Responsive Design
- Mobile-first approach
- Tablet optimized
- Desktop friendly
- Touch-friendly buttons
- Vertical scrolling on mobile

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚀 Deployment to VM

### Prerequisites
- Ubuntu 20.04 or higher
- IP: 68.183.86.37
- Domain: snaxify.me

### Deployment Steps

1. **SSH to your VM**
```bash
ssh root@68.183.86.37
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Clone/Upload project**
```bash
git clone <your-repo> /var/www/snaxify
cd /var/www/snaxify
```

4. **Install dependencies**
```bash
npm install --production
```

5. **Set environment variables**
```bash
nano .env
# Add your configuration
```

6. **Start with PM2**
```bash
npm install -g pm2
pm2 start server.js --name snaxify
pm2 startup
pm2 save
```

7. **Setup Nginx (Reverse Proxy)**
```bash
sudo apt-get install nginx
```

Create `/etc/nginx/sites-available/snaxify`:
```nginx
server {
    listen 80;
    server_name snaxify.me;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/snaxify /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

8. **Setup SSL with Let's Encrypt**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d snaxify.me
```

## 📋 API Endpoints

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment signature

### Orders
- `POST /api/orders/save` - Save new order
- `GET /api/orders/all` - Get all orders (admin)
- `GET /api/orders/:orderId` - Get order details
- `PUT /api/orders/:orderId/status` - Update order status (admin)

### WhatsApp
- `POST /api/whatsapp/send-invoice` - Send invoice via WhatsApp

### Customers
- `GET /api/customers/all` - Get all customers (admin)

### Analytics
- `GET /api/analytics/sales` - Get sales data

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

### WhatsApp Messages Not Sending
- Check Baileys API key in .env
- Verify Baileys API server is running
- Check phone number format (with country code)

### Payments Not Processing
- Verify Razorpay keys are correct
- Check payment status in Razorpay dashboard
- Ensure SSL certificate is valid

### Admin Login Not Working
- Clear browser cache and localStorage
- Check browser console for errors
- Verify admin password in .env

## 📞 Support & Maintenance

### Regular Tasks
- Monitor server logs
- Backup data/orders.json regularly
- Update products and coupons
- Review customer feedback
- Check payment transactions

### Logs
```bash
pm2 logs snaxify
pm2 save logs
```

## 📄 License

MIT License - Feel free to use and modify

## 👨‍💻 Development

### Adding New Features
1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit for review

### Code Style
- Use clear variable names
- Add comments for complex logic
- Follow existing code patterns
- Test on mobile devices

## 🎁 Future Enhancements

- [ ] Real-time order tracking with GPS
- [ ] Multiple language support
- [ ] Customer loyalty program
- [ ] AI-powered recommendations
- [ ] Subscription orders
- [ ] Rating and reviews system
- [ ] Social media integration
- [ ] Advanced analytics dashboard
- [ ] SMS notifications
- [ ] Push notifications

## 📞 Contact & Support

For issues, questions, or suggestions:
- Email: admin@snaxify.me
- Phone: +91-XXXXXXXXXX
- Website: https://snaxify.me

---

Built with ❤️ for fast, delicious food delivery
