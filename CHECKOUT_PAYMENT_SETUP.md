# Checkout & Payment Integration Guide

## ✅ What's Been Implemented

### Backend Components

1. **Order Model** (`Order.java`)
   - Stores order information
   - Tracks payment status and order status
   - Links to user and order items

2. **OrderItem Model** (`OrderItem.java`)
   - Stores individual items in an order
   - Links to products

3. **OrderService**
   - Creates orders
   - Updates order/payment status
   - Manages stock updates
   - Calculates totals

4. **OrderController**
   - `POST /api/orders` - Create new order
   - `GET /api/orders` - Get all orders (or filter by userId)
   - `GET /api/orders/{id}` - Get order by ID
   - `PUT /api/orders/{id}/status` - Update order status
   - `PUT /api/orders/{id}/payment-status` - Update payment status

### Frontend Components

1. **Checkout Page** (`Checkout.js`)
   - Shipping information form
   - Payment method selection (Cash on Delivery / eSewa)
   - Order summary
   - eSewa sandbox integration

2. **Checkout Success Page** (`CheckoutSuccess.js`)
   - Displays order confirmation
   - Shows order details

3. **Checkout Failure Page** (`CheckoutFailure.js`)
   - Displays payment failure message

4. **Updated Cart Page**
   - "Proceed to Checkout" button now navigates to checkout

## 💳 Payment Methods

### 1. Cash on Delivery (COD)
- **Status**: ✅ Fully Implemented
- User selects "Cash on Delivery"
- Order is created with `payment_status: pending`
- Payment collected upon delivery
- Admin can update payment status later

### 2. eSewa Sandbox
- **Status**: ✅ Implemented (Sandbox Mode)
- Uses eSewa UAT (User Acceptance Testing) environment
- Merchant Code: `EPAYTEST` (Sandbox)
- Sandbox URL: `https://uat.esewa.com.np/epay/main`

## 🔧 eSewa Sandbox Configuration

### Current Setup (Sandbox/Testing)
```javascript
// In Checkout.js
scd: 'EPAYTEST',  // eSewa Sandbox Merchant Code
action: 'https://uat.esewa.com.np/epay/main'  // Sandbox URL
```

### For Production (When Ready)
1. Register at: https://merchant.esewa.com.np/
2. Get your Merchant Code
3. Update in `Checkout.js`:
   ```javascript
   scd: 'YOUR_MERCHANT_CODE',
   action: 'https://esewa.com.np/epay/main'
   ```

### eSewa Sandbox Test Credentials
- **Phone**: 9800000001, 9800000002, etc.
- **Password**: Nepal@123
- **OTP**: 123456

## 📋 How It Works

### Cash on Delivery Flow:
1. User adds items to cart
2. Clicks "Proceed to Checkout"
3. Fills shipping information
4. Selects "Cash on Delivery"
5. Clicks "Place Order"
6. Order created in database
7. Cart cleared
8. Redirected to success page

### eSewa Flow:
1. User adds items to cart
2. Clicks "Proceed to Checkout"
3. Fills shipping information
4. Selects "eSewa"
5. Clicks "Pay with eSewa"
6. Order created in database
7. Redirected to eSewa payment page
8. User completes payment on eSewa
9. eSewa redirects back to success/failure page
10. Payment status updated

## 🗄️ Database

The following tables are used (already in schema):
- `orders` - Main order table
- `order_items` - Individual items in orders

## 🚀 Testing

### Test Cash on Delivery:
1. Add products to cart
2. Go to checkout
3. Fill form
4. Select "Cash on Delivery"
5. Place order
6. Check database for order

### Test eSewa Sandbox:
1. Add products to cart
2. Go to checkout
3. Fill form
4. Select "eSewa"
5. Click "Pay with eSewa"
6. Use test credentials:
   - Phone: 9800000001
   - Password: Nepal@123
   - OTP: 123456
7. Complete payment
8. Should redirect to success page

## 📝 Order Status Values

- **Order Status**: `pending`, `processing`, `shipped`, `delivered`, `cancelled`
- **Payment Status**: `pending`, `paid`, `failed`

## 🔄 Next Steps

1. **Restart Backend** - New endpoints need to be loaded
2. **Test Checkout Flow** - Try both payment methods
3. **Configure eSewa Production** - When ready for live payments
4. **Add Order Management** - Admin panel to view/manage orders

## ⚠️ Important Notes

- eSewa is currently in **Sandbox Mode** for testing
- Cash on Delivery orders have `payment_status: pending` until delivery
- Stock is automatically updated when order is created
- Orders are linked to users (if logged in) or can be guest orders

