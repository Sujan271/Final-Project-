import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../services/api';

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get order from location state or URL params
    const orderFromState = location.state?.order;
    const urlParams = new URLSearchParams(window.location.search);
    const orderIdFromUrl = urlParams.get('orderId');
    const esewaData = urlParams.get('data');

    if (orderFromState) {
      setOrder(orderFromState);
      setLoading(false);
    } else if (orderIdFromUrl) {
      // Legacy support for manual orderId
      loadOrder(orderIdFromUrl);
    } else if (esewaData) {
      // eSewa v2 callback data
      try {
        const decodedData = JSON.parse(atob(esewaData));
        console.log("✅ eSewa Callback Data:", decodedData);

        // Extract order ID from transaction_uuid (Format: ORD[id][RANDOM])
        const txnId = decodedData.transaction_uuid;
        const match = txnId.match(/ORD(\d+)/);
        if (match && match[1]) {
          loadOrder(match[1]);
        } else {
          console.error("Could not parse order ID from transaction_uuid:", txnId);
          setLoading(false);
        }
      } catch (err) {
        console.error("Error decoding eSewa data:", err);
        setLoading(false);
      }
    } else {
      setTimeout(() => navigate('/'), 3000); // Wait a bit before redirecting for better UX
    }
  }, [location, navigate]);

  const loadOrder = async (orderId) => {
    try {
      const response = await api.getOrderById(orderId);
      setOrder(response.data);

      // Update payment status if from eSewa
      if (location.pathname.includes('success') && orderId) {
        try {
          const response = await fetch(`http://localhost:8080/api/orders/${orderId}/payment-status`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ paymentStatus: 'paid' })
          });
          if (response.ok) {
            const updatedOrder = await response.json();
            setOrder(updatedOrder.order);
          }
        } catch (err) {
          console.error('Error updating payment status:', err);
        }
      }
    } catch (err) {
      console.error('Error loading order:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem', textAlign: 'center' }}>
        <div>Loading...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem', textAlign: 'center' }}>
        <h1>Order Not Found</h1>
        <Link to="/" className="btn">Go Home</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#27ae60' }}>Order Placed Successfully!</h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem', color: '#666' }}>
          Thank you for your purchase. Your order has been received and is being processed.
        </p>

        <div style={{ background: '#f8f9fa', padding: '2rem', borderRadius: '8px', marginBottom: '2rem', textAlign: 'left' }}>
          <h2 style={{ marginBottom: '1rem', color: '#2c3e50' }}>Order Details</h2>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Order Number:</strong> {order.orderNumber}
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Total Amount:</strong> Rs. {order.totalAmount?.toFixed(2)}
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Payment Method:</strong> {
              order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' :
                order.paymentMethod === 'esewa' ? 'eSewa' :
                  order.paymentMethod
            }
          </div>
          <div style={{ marginBottom: '0.5rem' }}>
            <strong>Status:</strong> {order.status}
          </div>
          {order.paymentMethod === 'cash_on_delivery' && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff3cd', borderRadius: '4px', color: '#856404' }}>
              <strong>Note:</strong> Please keep cash ready for delivery. Our delivery person will collect the payment upon delivery.
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/profile/orders" className="btn" style={{
            background: '#fd7e14', color: 'white', padding: '1rem 2rem', borderRadius: '50px',
            fontWeight: '700', textDecoration: 'none', boxShadow: '0 4px 15px rgba(253, 126, 20, 0.2)'
          }}>
            📍 Track Your Order
          </Link>
          <Link to="/products" className="btn btn-outline" style={{ padding: '1rem 2rem', borderRadius: '50px', textDecoration: 'none', border: '1px solid #ddd', color: '#666' }}>
            Continue Shopping
          </Link>
          <Link to="/" className="btn" style={{ padding: '1rem 2rem', borderRadius: '50px', textDecoration: 'none', border: '1px solid #ddd', color: '#666', background: '#f8f9fa' }}>
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;

