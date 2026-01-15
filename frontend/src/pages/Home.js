import React from 'react';
import { Link } from 'react-router-dom';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';

const Home = () => {
  const features = [
    {
      icon: '🔬',
      title: 'Science-Backed Products',
      description: 'Every product is carefully selected based on scientific research and veterinary recommendations to ensure the best for your pets.'
    },
    {
      icon: '👨‍⚕️',
      title: 'Expert Approved',
      description: 'Our products are designed and approved by veterinarians, nutritionists, and pet care experts who understand what pets need.'
    },
    {
      icon: '⭐',
      title: 'Premium Quality',
      description: 'We never compromise on quality. From premium ingredients to trusted brands, your pet deserves only the best.'
    },
    {
      icon: '🌿',
      title: 'Natural Ingredients',
      description: 'We prioritize natural, high-quality ingredients with no artificial colors or harmful additives. Your pet\'s health is our priority.'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="hero">
        <div className="hero-content">
          <h1>Premium Pet Care, Delivered with Love</h1>
          <p className="hero-subtitle">
            Guided by science, led by love, and tail-thumpingly tasty
          </p>
          <p className="hero-description">
            Each product in our store is packed with care and quality ingredients to give your pet an extra daily dose of the good stuff. Because every pet is different, and they all deserve the best.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn">
              Shop Now
            </Link>
            <Link to="/products" className="btn btn-secondary">
              Explore Products
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="container">
          <h2 className="section-title">What We Do</h2>
          <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#666', marginBottom: '3rem', maxWidth: '800px', margin: '0 auto 3rem' }}>
            At Pet Store, our fresh approach to pet care is based on four non-negotiables:
          </p>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Why It Works Section */}
      <div className="section" style={{ background: 'white' }}>
        <div className="container">
          <h2 className="section-title">We Join the Dots</h2>
          <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            <p style={{ fontSize: '1.2rem', color: '#666', lineHeight: '1.8', marginBottom: '2rem' }}>
              Premium pet foods lay a great foundation for your pet's health and wellbeing. But when you need something to help with specific needs—whether it's joint support, allergy relief, or just keeping your pet happy and healthy—you need tailored, quality-tested products.
            </p>
            <p style={{ fontSize: '1.2rem', color: '#666', lineHeight: '1.8' }}>
              That's where we come in. We carefully curate products that work together to support your pet's overall wellness, because your pet deserves the best care possible.
            </p>
            <Link to="/products" className="btn" style={{ marginTop: '2rem' }}>
              Learn More About Our Products
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Categories */}
      <div className="section" style={{ background: '#f8f9fa' }}>
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div className="products-grid">
            <Link to="/products?category=Dog" style={{ textDecoration: 'none' }}>
              <div className="product-card">
                <div style={{ 
                  height: '280px', 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '5rem'
                }}>
                  🐕
                </div>
                <div className="product-info">
                  <div className="product-name">Dog Products</div>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>
                    Food, toys, supplements, and accessories for your furry friend
                  </p>
                </div>
              </div>
            </Link>
            
            <Link to="/products?category=Cat" style={{ textDecoration: 'none' }}>
              <div className="product-card">
                <div style={{ 
                  height: '280px', 
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '5rem'
                }}>
                  🐱
                </div>
                <div className="product-info">
                  <div className="product-name">Cat Products</div>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>
                    Everything your cat needs to stay happy and healthy
                  </p>
                </div>
              </div>
            </Link>
            
            <Link to="/products?category=Bird" style={{ textDecoration: 'none' }}>
              <div className="product-card">
                <div style={{ 
                  height: '280px', 
                  background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '5rem'
                }}>
                  🐦
                </div>
                <div className="product-info">
                  <div className="product-name">Bird Products</div>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>
                    Food, cages, toys, and care items for your feathered friends
                  </p>
                </div>
              </div>
            </Link>
            
            <Link to="/products?category=Fish" style={{ textDecoration: 'none' }}>
              <div className="product-card">
                <div style={{ 
                  height: '280px', 
                  background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '5rem'
                }}>
                  🐠
                </div>
                <div className="product-info">
                  <div className="product-name">Fish Products</div>
                  <p style={{ color: '#666', marginTop: '0.5rem' }}>
                    Tanks, filters, food, and accessories for your aquatic pets
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <FAQ />
    </div>
  );
};

export default Home;
