import React from 'react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
  return (
    <div style={{ background: '#fff' }}>
      {/* Hero Section */}
      <div style={{
        position: 'relative',
        height: '500px',
        backgroundImage: 'url(/images/about_us_hero.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        color: 'white'
      }}>
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)'
        }}></div>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <h1 style={{
            fontSize: '4rem',
            fontWeight: '800',
            marginBottom: '1rem',
            textShadow: '0 2px 10px rgba(0,0,0,0.3)'
          }}>
            Driven by Science,<br />Led by Love
          </h1>
          <p style={{
            fontSize: '1.5rem',
            maxWidth: '700px',
            margin: '0 auto',
            textShadow: '0 2px 10px rgba(0,0,0,0.3)'
          }}>
            Building a better world for pets and the people who love them.
          </p>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="section" style={{ padding: '6rem 0' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4rem',
            alignItems: 'center'
          }}>
            <div className="about-content">
              <h2 style={{
                fontSize: '2.5rem',
                color: '#fd7e14',
                marginBottom: '1.5rem',
                fontWeight: '700'
              }}>
                Our Story
              </h2>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#555', marginBottom: '1.5rem' }}>
                It started with a simple observation: pets bring us so much joy, yet finding products that truly support their health and happiness can be a challenge. We wanted to change that.
              </p>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#555', marginBottom: '1.5rem' }}>
                Paws&TailsHaven was born from a desire to bridge the gap between scientific nutrition and the unconditional love we have for our furry friends. We believe that every pet deserves the best—premium ingredients, proven formulas, and a whole lot of fun.
              </p>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#555' }}>
                From our humble beginnings to serving thousands of happy tails, our mission remains the same: to help your pets live their zestiest lives!
              </p>
            </div>
            <div className="about-image">
              <img
                src="/images/about_us_story.png"
                alt="Puppy and Kitten Sleeping"
                style={{
                  width: '100%',
                  borderRadius: '20px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Core Values "The Paws&Tails Way" */}
      <div style={{ background: '#fff4e6', padding: '6rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', color: '#2c3e50', marginBottom: '1rem' }}>
              The Paws&Tails Way
            </h2>
            <p style={{ fontSize: '1.2rem', color: '#666' }}>
              What we stand for, and what your pet can count on.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem'
          }}>
            {[
              { icon: '💎', title: 'Premium Quality', desc: 'We source only the best ingredients globally.' },
              { icon: '🔬', title: 'Innovation', desc: 'Constantly researching better ways to care.' },
              { icon: '🧡', title: 'Obsessed with Pets', desc: 'We treat every pet like our own family.' }
            ].map((value, index) => (
              <div key={index} style={{
                background: 'white',
                padding: '3rem 2rem',
                borderRadius: '16px',
                textAlign: 'center',
                boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                transition: 'transform 0.3s'
              }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-10px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div style={{
                  width: '80px',
                  height: '80px',
                  background: '#ffe8cc',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  margin: '0 auto 1.5rem auto'
                }}>
                  {value.icon}
                </div>
                <h3 style={{ fontSize: '1.5rem', color: '#fd7e14', marginBottom: '1rem' }}>{value.title}</h3>
                <p style={{ color: '#666', lineHeight: '1.6' }}>{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Culture / Join Us */}
      <div style={{ padding: '6rem 0', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <h2 style={{ fontSize: '2.5rem', color: '#2c3e50', marginBottom: '1.5rem' }}>
            Join Our Journey
          </h2>
          <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: '#555', marginBottom: '3rem' }}>
            We are more than just a pet store. We are a community of pet lovers dedicated to making a difference.
            Whether you're shopping for your furry friend or looking for advice, we're here for you.
          </p>
          <Link to="/products" className="btn" style={{ padding: '1rem 3rem', fontSize: '1.2rem' }}>
            Shop Our Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
