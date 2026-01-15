import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CryptoJS from 'crypto-js';
import api from '../services/api';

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
    country: 'Nepal',
    paymentMethod: 'cash_on_delivery', // cash_on_delivery or esewa
    notes: ''
  });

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
    return calculateSubtotal() * 0.13; // 13% VAT (Nepal)
  };

  const calculateShipping = () => {
    return 100; // Fixed shipping fee (NPR 100)
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() + calculateShipping();
  };


  const prepareOrderData = () => {
    const shippingAddress = `${formData.address}, ${formData.country}`;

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
      setError('Please fill in all required fields');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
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
      alert(`OTP sent to ${formData.email}! Please check your inbox.`);
    } catch (err) {
      console.error('OTP send error:', err);
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp || otp.length !== 6) {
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
      setError(err.response?.data?.error || 'Invalid or expired OTP. Please try again.');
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
      setError('Failed to initialize eSewa payment. Please try again.');
      setLoading(false);
    }
  };

  const handleCashOnDelivery = async (e) => {
    e.preventDefault();
    await handleSendOtp(e);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (otpStep === 'form') {
      // First step: Send OTP
      handleSendOtp(e);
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
      alert('OTP resent to your email!');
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
                disabled={otpStep !== 'form'}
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
                disabled={otpStep !== 'form'}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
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
                disabled={otpStep !== 'form'}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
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
                disabled={otpStep !== 'form'}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                Country *
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
                disabled={otpStep !== 'form'}
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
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
                  disabled={otpStep !== 'form'}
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
                  disabled={otpStep !== 'form'}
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
                style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '4px' }}
                disabled={otpStep !== 'form'}
              />
            </div>

            {/* OTP Verification Section */}
            {otpStep === 'otp' && (
              <div style={{
                marginBottom: '1.5rem',
                padding: '1.5rem',
                background: '#f8f9fa',
                borderRadius: '8px',
                border: '2px solid #3498db'
              }}>
                <h3 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Verify Your Email</h3>
                <p style={{ marginBottom: '1rem', color: '#666' }}>
                  We've sent a 6-digit OTP to <strong>{formData.email}</strong>. Please check your inbox and enter the code below.
                </p>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600' }}>
                    Enter OTP *
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setOtp(value);
                      setError('');
                    }}
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    pattern="[0-9]{6}"
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontSize: '1.2rem',
                      letterSpacing: '0.5rem',
                      textAlign: 'center'
                    }}
                  />
                </div>
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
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
                      fontSize: '0.9rem'
                    }}
                  >
                    Resend OTP
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || (otpStep === 'otp' && otp.length !== 6)}
              className="btn"
              style={{
                width: '100%',
                padding: '1.2rem',
                fontSize: '1.2rem',
                opacity: (loading || (otpStep === 'otp' && otp.length !== 6)) ? 0.6 : 1,
                cursor: (loading || (otpStep === 'otp' && otp.length !== 6)) ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Processing...' :
                otpStep === 'otp' ? 'Verify OTP & Place Order' :
                  formData.paymentMethod === 'esewa' ? 'Send OTP & Pay with eSewa' :
                    'Send OTP & Place Order'}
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
                  <div style={{ color: '#666', fontSize: '0.9rem' }}>Qty: {item.quantity} × ${item.price.toFixed(2)}</div>
                </div>
                <div style={{ fontWeight: '600' }}>${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}

            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px solid #ddd' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Subtotal:</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Tax (13%):</span>
                <span>${calculateTax().toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Shipping:</span>
                <span>${calculateShipping().toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.5rem', fontWeight: '700', color: '#e74c3c', paddingTop: '1rem', borderTop: '2px solid #ddd' }}>
                <span>Total:</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;

