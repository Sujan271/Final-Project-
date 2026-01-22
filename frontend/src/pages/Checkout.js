import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CryptoJS from 'crypto-js';
import api from '../services/api';
import { toast } from 'react-toastify';


const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpStep, setOtpStep] = useState('form'); // 'form', 'otp', 'verified'
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    paymentMethod: 'cash_on_delivery', // cash_on_delivery or esewa
    notes: ''
  });

  const [storeSettings, setStoreSettings] = useState({
    taxRate: 13,
    shippingFee: 100
  });

  useEffect(() => {
    // Load store settings (tax, shipping) from localStorage
    const savedSettings = JSON.parse(localStorage.getItem('storeSettings') || 'null');
    if (savedSettings) {
      setStoreSettings({
        taxRate: parseFloat(savedSettings.taxRate) || 13,
        shippingFee: parseFloat(savedSettings.shippingFee) || 100
      });
    }
  }, []);

  useEffect(() => {
    const initCheckout = async () => {
      // 1. Load current user from localStorage
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      setCurrentUser(user);

      let effectiveCart = [];

      // 2. Load cart from database if logged in
      if (user && user.id) {
        try {
          const response = await api.getCart(user.id);
          effectiveCart = response.data.map(item => ({
            ...item.product,
            quantity: item.quantity
          }));
          setCartItems(effectiveCart);
        } catch (err) {
          console.error('Failed to load cart from database in checkout:', err);
          // Fallback to localStorage if API fails
          effectiveCart = JSON.parse(localStorage.getItem('cart') || '[]');
          setCartItems(effectiveCart);
        }
      } else {
        // 3. Fallback to localStorage for guest
        effectiveCart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(effectiveCart);
      }

      // 4. Pre-fill form with user data
      if (user) {
        setFormData(prev => ({
          ...prev,
          fullName: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          address: user.address || ''
        }));
      }

      // 5. Redirect if cart is empty AFTER loading
      if (effectiveCart.length === 0) {
        navigate('/cart');
      }
    };

    initCheckout();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * (storeSettings.taxRate / 100);
  };

  const calculateShipping = () => {
    return storeSettings.shippingFee;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() + calculateShipping();
  };


  const prepareOrderData = () => {
    const shippingAddress = formData.address;

    return {
      userId: currentUser?.id || null,
      orderItems: cartItems.map(item => ({
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.price * item.quantity
      })),
      subtotal: calculateSubtotal(),
      taxAmount: calculateTax(),
      shippingFee: calculateShipping(),
      totalAmount: calculateTotal(),
      paymentMethod: formData.paymentMethod,
      shippingAddress: shippingAddress,
      billingAddress: shippingAddress,
      notes: formData.notes,
      status: 'pending',
      paymentStatus: formData.paymentMethod === 'cash_on_delivery' ? 'pending' : 'pending'
    };
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.fullName || !formData.email || !formData.phone || !formData.address) {
      toast.warning('Please fill in all required fields');
      setError('Please fill in all required fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.warning('Please enter a valid email address');
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Send OTP to user's email for order verification
      await api.requestOrderOtp(formData.email, formData.fullName);
      setOtpSent(true);
      setOtpStep('otp');
      toast.info('Verification code sent to ' + formData.email);
      // Scroll to top to show "Next Page" feel
      window.scrollTo(0, 0);
    } catch (err) {
      console.error('OTP send error:', err);
      const msg = err.response?.data?.error || 'Failed to send OTP. Please try again.';
      toast.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
      toast.warning('Please enter a valid 6-digit OTP');
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Verify OTP
      await api.verifyOtp(formData.email, otp);
      setOtpStep('verified');

      // Now proceed with order creation
      try {
        await createOrderAfterVerification();
      } catch (orderErr) {
        console.error('Order creation error:', orderErr);
        setError(orderErr.response?.data?.error || 'OTP verified, but failed to create order. Please try again.');
      }
    } catch (err) {
      console.error('OTP verification error:', err);
      const msg = err.response?.data?.error || 'Invalid or expired OTP. Please try again.';
      toast.error(msg);
      setError(msg);
    }
    finally {
      setLoading(false);
    }
  };

  const createOrderAfterVerification = async () => {
    try {
      const orderData = prepareOrderData();

      if (formData.paymentMethod === 'esewa') {
        // Handle eSewa payment
        await handleEsewaPaymentAfterVerification(orderData);
      } else {
        // Handle Cash on Delivery
        const response = await api.createOrder(orderData);

        // Clear cart
        localStorage.setItem('cart', '[]');
        if (currentUser && currentUser.id) {
          try {
            await api.clearCart(currentUser.id);
          } catch (clearErr) {
            console.error('Failed to clear database cart after order:', clearErr);
          }
        }

        // Redirect to success page
        navigate('/checkout/success', {
          state: {
            order: response.data.order,
            paymentMethod: 'cash_on_delivery'
          }
        });
        toast.success('Order placed successfully! 🛒');
      }
    } catch (err) {
      console.error('Order creation error:', err);
      setError(err.response?.data?.error || 'Failed to create order. Please try again.');
      throw err;
    }
  };

  const handleEsewaPaymentAfterVerification = async (orderData) => {
    try {
      setLoading(true);
      const orderResponse = await api.createOrder(orderData);
      const order = orderResponse.data.order;

      // 2. Prepare eSewa v2 parameters with exact precision
      const subtotalStr = calculateSubtotal().toFixed(2);
      const taxStr = calculateTax().toFixed(2);
      const deliveryStr = calculateShipping().toFixed(2);
      const serviceStr = "0.00";

      // Calculate Total Amount from the strings to ensure perfect sum
      const totalAmountStr = (parseFloat(subtotalStr) + parseFloat(taxStr) + parseFloat(deliveryStr) + parseFloat(serviceStr)).toFixed(2);

      // Use a robust Alphanumeric UUID derived from the Order Number
      // eSewa Sandbox can be picky about ID length and format
      const transactionUuid = order.orderNumber.replace(/[^a-zA-Z0-9]/g, '') + Date.now().toString().slice(-4);

      const productCode = 'EPAYTEST';
      const secretKey = '8gBm/:&EnhH.1/q';

      // Generate Signature
      const signatureString = `total_amount=${totalAmountStr},transaction_uuid=${transactionUuid},product_code=${productCode}`;
      console.log("📝 Signature String:", signatureString);

      const hash = CryptoJS.HmacSHA256(signatureString, secretKey);
      const signature = CryptoJS.enc.Base64.stringify(hash);

      const esewaParams = {
        amount: subtotalStr,
        tax_amount: taxStr,
        total_amount: totalAmountStr,
        transaction_uuid: transactionUuid,
        product_code: productCode,
        product_service_charge: "0",
        product_delivery_charge: deliveryStr,
        success_url: `${window.location.origin}/checkout/success`,
        failure_url: `${window.location.origin}/checkout/failure`,
        signed_field_names: 'total_amount,transaction_uuid,product_code',
        signature: signature
      };

      console.log("🚀 eSewa Final Payload:", esewaParams);

      // 3. Clear cart BEFORE form submission (using localStorage for simplicity)
      localStorage.setItem('cart', '[]');
      if (currentUser && currentUser.id) {
        api.clearCart(currentUser.id).catch(err => console.error('Silent cart clear failed:', err));
      }

      // 4. Build and submit form
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';

      Object.keys(esewaParams).forEach(key => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = esewaParams[key];
        form.appendChild(input);
      });

      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      console.error('eSewa preparation error:', err);
      toast.error('Failed to initialize eSewa payment.');
      setError('Failed to initialize eSewa payment. Please try again.');
      setLoading(false);
    }
  };


  const handleSubmit = (e) => {
    e.preventDefault();

    if (otpStep === 'form') {
      // 1. Validation
      if (!formData.fullName || !formData.email || !formData.phone || !formData.address) {
        setError('Please fill in all required fields');
        return;
      }

      if (formData.paymentMethod === 'cash_on_delivery') {
        // COD: Place order immediately
        createOrderAfterVerification();
      } else {
        // eSewa: Send OTP first
        handleSendOtp(e);
      }
    } else if (otpStep === 'otp') {
      // Second step: Verify OTP
      handleVerifyOtp(e);
    }
  };

  const resendOtp = async () => {
    setLoading(true);
    setError('');
    try {
      await api.requestOrderOtp(formData.email, formData.fullName);
      toast.info('OTP resent to your email!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
        <h1>Checkout</h1>
        <p>Your cart is empty. <a href="/cart">Go to cart</a></p>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#2c3e50' }}>Checkout</h1>

      {error && (
        <div className="error-message" style={{
          padding: '1rem',
          background: '#fee',
          color: '#c33',
          borderRadius: '4px',
          marginBottom: '2rem'
        }}>
          {error}
        </div>
      )}

      {otpStep === 'otp' ? (
        /* "Next Page" - Dedicated OTP Verification View */
        <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
            <h2 style={{ fontSize: '2rem', color: '#2c3e50', marginBottom: '1rem' }}>Verify Your Email</h2>
            <p style={{ color: '#666', lineHeight: '1.6' }}>
              For security, we've sent a 6-digit verification code to<br />
              <strong style={{ color: '#2c3e50' }}>{formData.email}</strong>
            </p>
          </div>

          <form onSubmit={handleVerifyOtp}>
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '600', color: '#666', textAlign: 'center' }}>
                Enter verification code
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setOtp(value);
                  setError('');
                }}
                placeholder="0 0 0 0 0 0"
                maxLength="6"
                style={{
                  width: '100%',
                  padding: '1rem',
                  border: '2px solid #3498db',
                  borderRadius: '12px',
                  fontSize: '2rem',
                  letterSpacing: '1rem',
                  textAlign: 'center',
                  fontWeight: 'bold',
                  boxShadow: '0 2px 10px rgba(52, 152, 219, 0.1)'
                }}
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="btn"
              style={{
                width: '100%',
                padding: '1.2rem',
                fontSize: '1.2rem',
                borderRadius: '12px',
                background: '#3498db',
                color: 'white',
                border: 'none',
                cursor: (loading || otp.length !== 6) ? 'not-allowed' : 'pointer',
                opacity: (loading || otp.length !== 6) ? 0.7 : 1,
                fontWeight: '600'
              }}
            >
              {loading ? 'Verifying...' : 'Verify & Complete Order'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <p style={{ color: '#666', fontSize: '0.95rem' }}>
                Didn't receive the code?{' '}
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={loading}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#3498db',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    fontWeight: '600',
                    padding: 0
                  }}
                >
                  Resend OTP
                </button>
              </p>
              <button
                type="button"
                onClick={() => setOtpStep('form')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#95a5a6',
                  cursor: 'pointer',
                  marginTop: '1rem',
                  fontSize: '0.9rem'
                }}
              >
                ← Back to shipping details
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* Main Checkout View */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Left Column - Order Form */}
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>Shipping Information</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #ccc', borderRadius: '8px', outline: 'none', transition: 'border-color 0.2s' }}
                  onFocus={(e) => e.target.style.borderColor = '#fd7e14'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #ccc', borderRadius: '8px', outline: 'none', transition: 'border-color 0.2s' }}
                  onFocus={(e) => e.target.style.borderColor = '#fd7e14'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="3"
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #ccc', borderRadius: '8px', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'inherit' }}
                  onFocus={(e) => e.target.style.borderColor = '#fd7e14'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>


              <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Payment Method</h3>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '2px solid #3498db', borderRadius: '8px', marginBottom: '1rem', cursor: 'pointer', background: formData.paymentMethod === 'cash_on_delivery' ? '#e8f4f8' : 'white' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash_on_delivery"
                    checked={formData.paymentMethod === 'cash_on_delivery'}
                    onChange={handleChange}
                    style={{ marginRight: '1rem', width: '20px', height: '20px' }}
                  />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>💰 Cash on Delivery</div>
                    <div style={{ color: '#666', fontSize: '0.9rem' }}>Pay when you receive your order</div>
                  </div>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', padding: '1rem', border: '2px solid #3498db', borderRadius: '8px', cursor: 'pointer', background: formData.paymentMethod === 'esewa' ? '#e8f4f8' : 'white' }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="esewa"
                    checked={formData.paymentMethod === 'esewa'}
                    onChange={handleChange}
                    style={{ marginRight: '1rem', width: '20px', height: '20px' }}
                  />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>💳 eSewa</div>
                    <div style={{ color: '#666', fontSize: '0.9rem' }}>Pay securely with eSewa</div>
                  </div>
                </label>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                  Order Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Any special instructions for delivery..."
                  style={{ width: '100%', padding: '0.75rem', border: '2px solid #ccc', borderRadius: '8px', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'inherit' }}
                  onFocus={(e) => e.target.style.borderColor = '#fd7e14'}
                  onBlur={(e) => e.target.style.borderColor = '#ccc'}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn"
                style={{
                  width: '100%',
                  padding: '1.2rem',
                  fontSize: '1.2rem',
                  opacity: loading ? 0.6 : 1,
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Processing...' : 'Place Orders'}
              </button>
            </form>
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50' }}>Order Summary</h2>
            <div style={{ background: '#f8f9fa', padding: '1.5rem', borderRadius: '8px' }}>
              {cartItems.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #ddd' }}>
                  <div>
                    <div style={{ fontWeight: '600' }}>{item.name}</div>
                    <div style={{ color: '#666', fontSize: '0.9rem' }}>Qty: {item.quantity} × Rs. {item.price.toFixed(2)}</div>
                  </div>
                  <div style={{ fontWeight: '600' }}>Rs. {(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}

              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid #ddd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Subtotal:</span>
                  <span>Rs. {calculateSubtotal().toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Tax ({storeSettings.taxRate}%):</span>
                  <span>Rs. {calculateTax().toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span>Shipping:</span>
                  <span>Rs. {calculateShipping().toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: '700', color: '#e74c3c', paddingTop: '1rem', borderTop: '2px solid #ddd' }}>
                  <span>Total:</span>
                  <span>Rs. {calculateTotal().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
