# 🚀 SNAXIFY - QUICK START GUIDE

## Step 1: Initial Setup (5 minutes)

```bash
# Navigate to project directory
cd snaxify

# Install all dependencies
npm install

# Copy environment template
cp .env.example .env
```

## Step 2: Configure .env File (2 minutes)

Edit `.env` file with your information:

```
# Razorpay (Get from https://razorpay.com)
RAZORPAY_KEY_ID=rzp_test_1234567890abcd
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx

# Baileys WhatsApp API (Get from Baileys provider)
BAILEYS_API_KEY=your_baileys_api_key
BAILEYS_API_URL=https://baileys-api.yourserver.com

# Your Domain
DOMAIN=snaxify.me
DOMAIN_IP=68.183.86.37

# Admin Password (Change this!)
ADMIN_PASSWORD=your_secure_password
```

## Step 3: Start Development Server (1 minute)

```bash
# Start the server
npm start

# Server will be available at:
# Customer: http://localhost:3000
# Admin: http://localhost:3000/admin.html
```

## Step 4: Test the Application

### Customer Journey
1. Open http://localhost:3000
2. Browse products by category
3. Search for items
4. Add to cart
5. Enter room number and phone
6. Complete payment (test with Razorpay test cards)
7. View success page

### Admin Access
1. Click 👤 icon in top-right
2. Enter password: `admin123` (default)
3. View dashboard with orders, products, coupons

## 📊 Pre-loaded Data

### Sample Products (20 items)
- Snacks: Chips, Spring Rolls, Bread, Nuts
- Meals: Momos, Biryani, Noodles, Samosa
- Drinks: Coffee, Juice, Lassi, Smoothies
- Sweets: Brownies, Gulab Jamun, Rasgulla, Kheer

### Sample Coupons
- `WELCOME50` - 50% off first order
- `FREESHIP` - Free delivery
- `SWEET20` - ₹20 off sweets
- `SNACK30` - 30% off snacks

## 🔑 Important Credentials

**Admin Login**
- Username: admin (implicit)
- Password: `admin123`

**Test Razorpay Cards**
- Card: 4111111111111111
- Expiry: 12/25
- CVV: 123

## 📱 Testing Checklist

- [ ] Browse products on mobile
- [ ] Add items to cart
- [ ] Apply coupons
- [ ] Complete checkout form
- [ ] Make payment (use test cards)
- [ ] Receive WhatsApp notification
- [ ] View order in admin panel
- [ ] Verify order data is saved

## 🐛 Debugging

### View Server Logs
```bash
npm start
# Logs will show in terminal
```

### Check Network Requests
1. Open browser DevTools (F12)
2. Go to Network tab
3. Watch API calls in Console tab

### Common Issues

**Port 3000 already in use**
```bash
# Change port in server.js or:
lsof -i :3000
kill -9 <PID>
```

**Module not found**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

**WhatsApp not sending**
- Check Baileys API key
- Verify API server is running
- Check phone number format

## 📂 File Structure Quick Reference

```
Directories:
- css/        → All styling
- js/         → All JavaScript
- js/data/    → Products & Coupons database
- js/utils/   → Payment & Storage functions
- data/       → Server-side JSON files (created at runtime)

Key Files:
- index.html       → Customer website
- admin.html       → Admin dashboard
- server.js        → Backend server
- package.json     → Dependencies
```

## 🚀 Production Deployment

### Before Going Live

1. **Change admin password**
   ```
   ADMIN_PASSWORD=your_super_secure_password_123!@#
   ```

2. **Update Razorpay keys**
   ```
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxx (production key)
   ```

3. **Setup Baileys API**
   - Deploy Baileys API server
   - Get production API key
   - Update BAILEYS_API_KEY

4. **Setup SSL Certificate**
   - Get certificate from Let's Encrypt
   - Configure in Nginx

### Deploy to VM (68.183.86.37)

```bash
# SSH to server
ssh root@68.183.86.37

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs nginx

# Clone project
git clone <your-repo> /var/www/snaxify
cd /var/www/snaxify

# Setup
npm install --production
cp .env.example .env
# Edit .env with production values

# Run with PM2
sudo npm install -g pm2
pm2 start server.js --name snaxify
pm2 startup
pm2 save

# Setup Nginx
sudo nano /etc/nginx/sites-available/snaxify
# Add reverse proxy config
sudo ln -s /etc/nginx/sites-available/snaxify /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Get SSL Certificate
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d snaxify.me
```

## 📊 Database Files (Auto-created)

After first order, these files are created:
- `data/orders.json` - All orders
- `data/customers.json` - Customer data
- `data/payments.json` - Payment records

⚠️ Keep these backed up regularly!

## 💡 Pro Tips

1. **Development Mode with auto-reload**
   ```bash
   npm install -g nodemon
   nodemon server.js
   ```

2. **View Orders in Admin**
   - Go to admin panel → Orders section
   - All orders stored in `data/orders.json`

3. **Edit Products**
   - Go to admin panel → Products
   - Add, edit, or delete products in real-time

4. **Monitor Server**
   ```bash
   pm2 monit
   pm2 logs snaxify
   ```

## 🎨 Customization

### Change Colors
Edit `css/main.css` CSS variables:
```css
:root {
    --primary: #FF6B35;      /* Orange */
    --secondary: #00A86B;    /* Green */
    --accent: #FFD60A;       /* Yellow */
}
```

### Add Products
Edit `js/data/products.js` PRODUCTS array

### Add Coupons
Edit `js/data/coupons.js` COUPONS array

### Change Admin Password
Edit `server.js` or use .env:
```
ADMIN_PASSWORD=your_new_password
```

## 📞 Quick Support

**Q: How do I change admin password?**
A: Edit .env file: `ADMIN_PASSWORD=new_password`

**Q: How do I add new products?**
A: Use admin panel → Products → Add Product

**Q: Where are orders stored?**
A: `data/orders.json` (created automatically)

**Q: Can I change the design?**
A: Yes! Edit CSS files in `css/` folder

**Q: How do I get paid?**
A: All payments go to your Razorpay account

## 🎯 Next Steps

1. ✅ Install and run locally
2. ✅ Test all features thoroughly
3. ✅ Get Razorpay production keys
4. ✅ Setup Baileys WhatsApp API
5. ✅ Configure SSL certificate
6. ✅ Deploy to production VM
7. ✅ Monitor and maintain

## 📈 Growth Tips

- Add more products gradually
- Create targeted coupons for promotions
- Monitor analytics for insights
- Get customer feedback
- Optimize delivery times
- Run marketing campaigns

---

**Ready to launch?** Follow the steps above and you'll be live in 30 minutes! 🚀

For detailed documentation, see README.md
