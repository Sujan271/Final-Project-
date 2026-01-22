import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';


const Cart = () => {
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    loadCart();
    const interval = setInterval(loadCart, 1000);
    return () => clearInterval(interval);
  }, []);

  const loadCart = async () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

    if (currentUser && currentUser.id) {
      try {
        const response = await api.getCart(currentUser.id);
        const dbCart = response.data.map(item => ({
          ...item.product,
          quantity: item.quantity
        }));
        setCartItems(dbCart);
      } catch (err) {
        console.error('Failed to load cart from database:', err);
        // Fallback to localStorage if API fails
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        setCartItems(cart);
      }
    } else {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartItems(cart);
    }
  };

  const updateQuantity = async (id, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(id);
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser && currentUser.id) {
      try {
        await api.updateCartQuantity(currentUser.id, id, newQuantity);
        loadCart(); // Reload from DB
      } catch (err) {
        console.error('Failed to update quantity in database:', err);
      }
    } else {
      const updatedCart = cartItems.map(item =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      );
      setCartItems(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      toast.success('Quantity updated');
    }
  };

  const removeItem = async (id) => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser && currentUser.id) {
      try {
        await api.removeFromCart(currentUser.id, id);
        loadCart(); // Reload from DB
        toast.info('Item removed from cart');
      } catch (err) {
        console.error('Failed to remove item from database:', err);
        toast.error('Failed to remove item');
      }
    } else {
      const updatedCart = cartItems.filter(item => item.id !== id);
      setCartItems(updatedCart);
      localStorage.setItem('cart', JSON.stringify(updatedCart));
      toast.info('Item removed from cart');
    }
  };

  const clearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
      if (currentUser && currentUser.id) {
        try {
          await api.clearCart(currentUser.id);
          setCartItems([]);
          localStorage.setItem('cart', '[]');
        } catch (err) {
          console.error('Failed to clear cart in database:', err);
        }
      } else {
        setCartItems([]);
        localStorage.setItem('cart', '[]');
      }
      toast.success('Cart cleared successfully');
    }
  };

  const getTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#2c3e50' }}>Shopping Cart</h1>
        <div className="cart-empty">
          <h2>Your cart is empty</h2>
          <p style={{ marginTop: '1rem', fontSize: '1.1rem' }}>Start shopping to add items to your cart!</p>
          <Link to="/products" className="btn" style={{ marginTop: '2rem' }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#2c3e50' }}>Shopping Cart</h1>
        <button onClick={clearCart} className="btn btn-outline">
          Clear Cart
        </button>
      </div>

      {cartItems.map(item => (
        <div key={item.id} className="cart-item">
          <img
            src={item.imageUrl || item.image_url || 'https://via.placeholder.com/200x200?text=Product'}
            alt={item.name}
            className="cart-item-image"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/200x200?text=Product';
            }}
          />
          <div className="cart-item-info">
            <div className="cart-item-name">{item.name}</div>
            <div className="cart-item-category">{item.category}</div>
            <div className="cart-item-price">Rs. {item.price.toFixed(2)} each</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50' }}>
                Quantity:
              </label>
              <input
                type="number"
                min="1"
                max={item.stock}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                className="quantity-input"
              />
            </div>
            <div style={{ minWidth: '120px', textAlign: 'right' }}>
              <div style={{ fontWeight: '600', color: '#2c3e50', marginBottom: '0.5rem' }}>Subtotal:</div>
              <div style={{ fontSize: '1.5rem', color: '#e74c3c', fontWeight: '700' }}>
                Rs. {(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
            <button
              onClick={() => removeItem(item.id)}
              className="btn btn-outline"
              style={{ padding: '0.75rem 1.5rem' }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <div className="cart-summary">
        <div className="cart-total">
          <h2>Total:</h2>
          <div className="cart-total-price">Rs. {getTotal().toFixed(2)}</div>
        </div>
        <Link
          to="/checkout"
          className="btn"
          style={{
            width: '100%',
            padding: '1.2rem',
            fontSize: '1.2rem',
            textAlign: 'center',
            display: 'block',
            textDecoration: 'none'
          }}
        >
          Proceed to Checkout
        </Link>
        <Link to="/products" className="btn btn-outline" style={{
          width: '100%',
          padding: '1rem',
          fontSize: '1.1rem',
          marginTop: '1rem',
          textAlign: 'center',
          display: 'block'
        }}>
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default Cart;
