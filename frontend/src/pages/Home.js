import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: '/images/home_banner_dog.png',
      title: 'Keep Your Dog Happy & Healthy',
      subtitle: 'Premium supplements and treats for your best friend',
      link: '/products?category=Dog',
      color: '#fd7e14' // Orange
    },
    {
      id: 2,
      image: '/images/home_banner_cat.png',
      title: 'Purr-fect Care for Felines',
      subtitle: 'Everything your cat needs to thrive',
      link: '/products?category=Cat',
      color: '#e8590c' // Darker Orange
    },
    {
      id: 3,
      image: '/images/home_banner_turtle_parrot.png',
      title: 'For All Your Exotic Friends',
      subtitle: 'Specialized care for birds, reptiles, and more',
      link: '/products',
      color: '#fd7e14'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="hero-carousel" style={{ position: 'relative', overflow: 'hidden', height: '600px', background: '#f8f9fa' }}>
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: currentSlide === index ? 1 : 0,
            transition: 'opacity 1s ease-in-out',
            display: 'flex',
            alignItems: 'flex-end',
            paddingBottom: '5rem',
            backgroundImage: `url(${slide.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="container" style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'flex-start' }}>
            <div style={{ maxWidth: '600px', background: 'rgba(255, 255, 255, 0.9)', padding: '3rem', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
              <h1 style={{ fontSize: '3rem', color: '#2c3e50', marginBottom: '1rem', lineHeight: 1.2 }}>
                {slide.title}
              </h1>
              <p style={{ fontSize: '1.5rem', color: '#666', marginBottom: '2rem' }}>
                {slide.subtitle}
              </p>
              <Link to={slide.link} className="btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }}>
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Carousel Indicators */}
      <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '10px', zIndex: 10 }}>
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              border: 'none',
              background: currentSlide === index ? '#fd7e14' : 'rgba(0,0,0,0.2)',
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
          />
        ))}
      </div>
    </div>
  );
};

const Home = () => {
  const features = [
    { icon: '🔬', title: 'Science-Backed', description: 'Formulated by experts.' },
    { icon: '🌿', title: 'Natural Ingredients', description: 'No artificial additives.' },
    { icon: '⭐', title: 'Top Rated', description: 'Loved by thousands of pets.' },
    { icon: '🚚', title: 'Fast Delivery', description: 'Free shipping over 50NPR.' }
  ];

  return (
    <div>
      <HeroCarousel />

      {/* Features Bar */}
      <div style={{ background: '#fff4e6', padding: '2rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '2rem' }}>
          {features.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>{f.icon}</span>
              <div>
                <h4 style={{ margin: 0, color: '#fd7e14' }}>{f.title}</h4>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shop by Category - Circular */}
      <div className="section" style={{ background: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 className="section-title">Shop by Category</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap', marginTop: '3rem' }}>
            {[
              { name: 'Dog', icon: '🐕', color: '#ffe8cc' },
              { name: 'Cat', icon: '🐱', color: '#ffd8a8' },
              { name: 'Bird', icon: '🐦', color: '#dbe4ff' },
              { name: 'Fish', icon: '🐠', color: '#c3fae8' },
              { name: 'Small Pet', icon: '🐰', color: '#fcc2d7' }
            ].map((cat, i) => (
              <Link to={`/products?category=${cat.name}`} key={i} style={{ textDecoration: 'none' }}>
                <div style={{
                  width: '150px',
                  height: '150px',
                  borderRadius: '50%',
                  background: cat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '4rem',
                  marginBottom: '1rem',
                  transition: 'transform 0.3s',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
                }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {cat.icon}
                </div>
                <h3 style={{ color: '#2c3e50', fontSize: '1.2rem' }}>{cat.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Best Sellers Grid */}
      <div className="section" style={{ background: '#f8f9fa' }}>
        <div className="container">
          <h2 className="section-title">Fan Favorites</h2>
          <div className="products-grid">
            {/* Placeholder Products - Ideally strictly fetched from API, but hardcoded here for layout demo if API is slow or empty */}
            <div className="product-card">
              <div style={{ height: '250px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🦴</div>
              <div className="product-info">
                <div className="product-name">Premium Dog Chews</div>
                <div className="product-price">499NPR</div>
                <button className="btn" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>Add to Cart</button>
              </div>
            </div>
            <div className="product-card">
              <div style={{ height: '250px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🐟</div>
              <div className="product-info">
                <div className="product-name">Salmon Cat Treats</div>
                <div className="product-price">999NPR</div>
                <button className="btn" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>Add to Cart</button>
              </div>
            </div>
            <div className="product-card">
              <div style={{ height: '250px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🦜</div>
              <div className="product-info">
                <div className="product-name">Bird Vitamin Drops</div>
                <div className="product-price">1250NPR</div>
                <button className="btn" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>Add to Cart</button>
              </div>
            </div>
            <div className="product-card">
              <div style={{ height: '250px', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🥬</div>
              <div className="product-info">
                <div className="product-name">Organic Rabbit Food</div>
                <div className="product-price">800NPR</div>
                <button className="btn" style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>Add to Cart</button>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/products" className="btn btn-outline" style={{ padding: '1rem 3rem' }}>View All Best Sellers</Link>
          </div>
        </div>
      </div>

      {/* Newsletter */}
      <div style={{ background: '#fd7e14', padding: '5rem 2rem', textAlign: 'center', color: 'white' }}>
        <div className="container" style={{ maxWidth: '600px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Join the Pack!</h2>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem', opacity: 0.9 }}>
            Sign up for tailored tips, exclusive offers, and a surprise treat on your pet's birthday!
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <input
              type="email"
              placeholder="Enter your email address"
              style={{ flex: 1, padding: '1rem', borderRadius: '50px', border: 'none', fontSize: '1rem' }}
            />
            <button style={{
              background: '#2c3e50',
              color: 'white',
              padding: '1rem 2rem',
              borderRadius: '50px',
              border: 'none',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}>
              Sign Up
            </button>
          </div>
        </div>
      </div>

      <Testimonials />
      <FAQ />
    </div>
  );
};

export default Home;
