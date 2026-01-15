import React, { useState } from 'react';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (email) {
      alert('Thank you for subscribing to our newsletter!');
      setEmail('');
    }
  };

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Pet Store</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', lineHeight: '1.6' }}>
            Your trusted partner in pet care. We provide premium products for your beloved pets with love and care.
          </p>
        </div>
        
        <div className="footer-section">
          <h3>Products</h3>
          <ul className="footer-links">
            <li><a href="/products">Shop All</a></li>
            <li><a href="/products?category=Dog">Dog Products</a></li>
            <li><a href="/products?category=Cat">Cat Products</a></li>
            <li><a href="/products?category=Bird">Bird Products</a></li>
            <li><a href="/products?category=Fish">Fish Products</a></li>
            <li><a href="/products?category=Accessories">Accessories</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>About Us</h3>
          <ul className="footer-links">
            <li><a href="#about">Our Story</a></li>
            <li><a href="#contact">Contact Us</a></li>
            <li><a href="#faq">FAQs</a></li>
            <li><a href="#shipping">Shipping & Returns</a></li>
          </ul>
        </div>
        
        <div className="footer-section">
          <h3>Newsletter</h3>
          <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '1rem' }}>
            Subscribe to get updates on new products and special offers.
          </p>
          <form className="newsletter" onSubmit={handleNewsletterSubmit}>
            <div className="newsletter-input">
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button type="submit">Sign Up</button>
            </div>
          </form>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2025 Pet Store. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

