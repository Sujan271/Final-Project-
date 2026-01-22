import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

const Navbar = () => {
  const [cartCount, setCartCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const [storeName, setStoreName] = useState('Paws&TailsHaven');
  const navigate = useNavigate();
  const location = useLocation();

  const isDeliveryPage = location.pathname.includes('/delivery');

  useEffect(() => {
    // ... (keep existing useEffect logic)
    const updateCartCount = async () => {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      if (user && user.id) {
        try {
          const response = await api.getCart(user.id);
          const count = response.data.reduce((sum, item) => sum + item.quantity, 0);
          setCartCount(count);
        } catch (err) {
          console.error('Failed to fetch cart count:', err);
        }
      } else {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(count);
      }
    };

    const updateUser = () => {
      const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
      setCurrentUser(user);
    };

    const updateStoreName = () => {
      const settings = JSON.parse(localStorage.getItem('storeSettings') || 'null');
      if (settings && settings.storeName) {
        setStoreName(settings.storeName);
      }
    };

    updateCartCount();
    updateUser();
    updateStoreName();
    const interval = setInterval(() => {
      updateCartCount();
      updateUser();
      updateStoreName();
    }, 2000); // 2 seconds to reduce API load
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/" className="navbar-brand">
          🐾 {storeName}
        </Link>
        <ul className="navbar-links">
          {!isDeliveryPage && (
            <>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li className="dropdown">
                <span className="dropdown-trigger">How To</span>
                <div className="dropdown-content">
                  <Link to="/how-to/dog">🐶 Dog Care</Link>
                  <Link to="/how-to/cat">🐱 Cat Care</Link>
                  <Link to="/how-to/bird">🦜 Bird Care</Link>
                  <Link to="/how-to/fish">🐠 Fish Care</Link>
                </div>
              </li>
              <li><Link to="/about">About Us</Link></li>
              <li>
                <Link to="/cart" className="cart-icon">
                  Cart
                  {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>
              </li>
            </>
          )}
          {currentUser?.role === 'delivery' && (
            <li><Link to="/delivery/dashboard" style={{ color: '#4facfe', fontWeight: 'bold' }}>🚚 Delivery Dashboard</Link></li>
          )}
          {currentUser ? (
            <>
              {!isDeliveryPage && <li><Link to="/profile/orders">📦 My Orders</Link></li>}
              <li className="user-menu">
                <Link to="/settings" className="user-name" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ fontWeight: '600' }}>👤 {currentUser.name}</span>
                </Link>
                <button onClick={handleLogout} className="btn-navbar">
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link
                  to="/login"
                  state={{ signup: false }}
                  className="btn-navbar btn-navbar-outline"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  state={{ signup: true }}
                  className="btn-navbar"
                >
                  Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
