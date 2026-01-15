import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const Navbar = () => {
  const [cartCount, setCartCount] = useState(0);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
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

    updateCartCount();
    updateUser();
    const interval = setInterval(() => {
      updateCartCount();
      updateUser();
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
          🐾 Pet Store
        </Link>
        <ul className="navbar-links">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/products">Products</Link></li>
          <li><Link to="/about">About Us</Link></li>
          <li>
            <Link to="/cart" className="cart-icon">
              Cart
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          </li>
          {currentUser ? (
            <>
              <li className="user-menu">
                <span className="user-name">👤 {currentUser.name}</span>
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
