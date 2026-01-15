import React, { useState } from 'react';

const AboutUs = () => {
  const [feedback, setFeedback] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFeedbackChange = (e) => {
    setFeedback({
      ...feedback,
      [e.target.name]: e.target.value
    });
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Store feedback in localStorage (for demo)
    const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
    feedbacks.push({
      ...feedback,
      id: Date.now(),
      date: new Date().toISOString()
    });
    localStorage.setItem('feedbacks', JSON.stringify(feedbacks));

    setFeedbackSubmitted(true);
    setIsSubmitting(false);
    setFeedback({
      name: '',
      email: '',
      subject: '',
      message: ''
    });

    setTimeout(() => {
      setFeedbackSubmitted(false);
    }, 5000);
  };

  const carePoints = [
    {
      icon: '🏥',
      title: 'Veterinary Approved Products',
      description: 'All our products are carefully vetted by licensed veterinarians to ensure they meet the highest standards of safety and quality for your beloved pets.'
    },
    {
      icon: '🌱',
      title: 'Natural & Organic Options',
      description: 'We prioritize natural and organic products that promote your pet\'s health and wellbeing without harmful chemicals or artificial additives.'
    },
    {
      icon: '💚',
      title: 'Ethical Sourcing',
      description: 'We work only with suppliers who share our commitment to animal welfare and ethical practices. Every product tells a story of care and responsibility.'
    },
    {
      icon: '📚',
      title: 'Educational Resources',
      description: 'We provide comprehensive guides and resources to help pet owners make informed decisions about their pet\'s health, nutrition, and care.'
    },
    {
      icon: '🤝',
      title: 'Community Support',
      description: 'We support local animal shelters and rescue organizations, donating a portion of our profits to help animals in need find loving homes.'
    },
    {
      icon: '🔬',
      title: 'Continuous Research',
      description: 'We stay updated with the latest pet care research and continuously improve our product selection based on scientific evidence and customer feedback.'
    }
  ];

  const commitments = [
    {
      title: 'Quality Assurance',
      description: 'Every product undergoes rigorous quality checks to ensure it meets our high standards before reaching your pet.'
    },
    {
      title: 'Customer Support',
      description: 'Our dedicated support team is always ready to help you find the perfect products for your pet\'s unique needs.'
    },
    {
      title: 'Fast & Safe Delivery',
      description: 'We ensure your pet supplies arrive quickly and safely, with special care taken for perishable items.'
    },
    {
      title: 'Satisfaction Guarantee',
      description: 'We stand behind every product we sell. If you\'re not satisfied, we\'ll make it right.'
    }
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="hero" style={{ padding: '4rem 2rem' }}>
        <div className="hero-content">
          <h1>About Pet Store</h1>
          <p className="hero-subtitle">
            Your Trusted Partner in Pet Care
          </p>
          <p className="hero-description">
            We're more than just a store – we're passionate about providing the best care for your furry, feathered, and finned friends.
          </p>
        </div>
      </div>

      {/* Mission Section */}
      <div className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
            <h2 className="section-title">Our Mission</h2>
            <p style={{ fontSize: '1.2rem', color: '#666', lineHeight: '1.8', marginBottom: '2rem' }}>
              At Pet Store, our mission is simple yet profound: to provide pet owners with access to the highest quality products 
              and resources that help their pets live happy, healthy, and fulfilling lives. We believe that every pet deserves the best care, 
              and we're committed to making that possible for pet families everywhere.
            </p>
            <p style={{ fontSize: '1.2rem', color: '#666', lineHeight: '1.8' }}>
              Founded with a deep love for animals, we understand that pets are not just animals – they're family members who bring 
              joy, companionship, and unconditional love into our lives. That's why we go above and beyond to ensure every product 
              we offer meets the highest standards of quality, safety, and care.
            </p>
          </div>
        </div>
      </div>

      {/* How We Care Section */}
      <div className="features-section">
        <div className="container">
          <h2 className="section-title">How We Care for Animals</h2>
          <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#666', marginBottom: '3rem', maxWidth: '800px', margin: '0 auto 3rem' }}>
            Our commitment to animal welfare goes beyond just selling products. Here's how we ensure the wellbeing of animals:
          </p>
          <div className="features-grid">
            {carePoints.map((point, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{point.icon}</div>
                <h3>{point.title}</h3>
                <p>{point.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Our Commitment Section */}
      <div className="section" style={{ background: 'white' }}>
        <div className="container">
          <h2 className="section-title">Our Commitment to You</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            {commitments.map((commitment, index) => (
              <div key={index} style={{ 
                padding: '2rem', 
                background: '#f8f9fa', 
                borderRadius: '12px',
                textAlign: 'center'
              }}>
                <h3 style={{ color: '#2c3e50', marginBottom: '1rem', fontSize: '1.3rem' }}>{commitment.title}</h3>
                <p style={{ color: '#666', lineHeight: '1.6' }}>{commitment.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Feedback Section */}
      <div className="section" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
        <div className="container">
          <h2 className="section-title">We'd Love to Hear From You</h2>
          <p style={{ textAlign: 'center', fontSize: '1.1rem', color: '#666', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
            Your feedback helps us improve and serve you better. Share your thoughts, suggestions, or experiences with us!
          </p>
          
          <div style={{ maxWidth: '700px', margin: '0 auto' }}>
            <div className="login-card" style={{ maxWidth: '100%' }}>
              {feedbackSubmitted && (
                <div style={{ 
                  background: '#d4edda', 
                  color: '#155724', 
                  padding: '1rem', 
                  borderRadius: '8px', 
                  marginBottom: '1.5rem',
                  textAlign: 'center',
                  border: '1px solid #c3e6cb'
                }}>
                  ✓ Thank you for your feedback! We appreciate your input.
                </div>
              )}

              <form onSubmit={handleFeedbackSubmit} className="login-form">
                <div className="form-group">
                  <label htmlFor="feedback-name">Your Name</label>
                  <input
                    type="text"
                    id="feedback-name"
                    name="name"
                    value={feedback.name}
                    onChange={handleFeedbackChange}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="feedback-email">Your Email</label>
                  <input
                    type="email"
                    id="feedback-email"
                    name="email"
                    value={feedback.email}
                    onChange={handleFeedbackChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="feedback-subject">Subject</label>
                  <input
                    type="text"
                    id="feedback-subject"
                    name="subject"
                    value={feedback.subject}
                    onChange={handleFeedbackChange}
                    placeholder="What is your feedback about?"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="feedback-message">Your Message</label>
                  <textarea
                    id="feedback-message"
                    name="message"
                    value={feedback.message}
                    onChange={handleFeedbackChange}
                    placeholder="Share your thoughts, suggestions, or experiences..."
                    required
                    rows="6"
                    style={{
                      width: '100%',
                      padding: '0.875rem 1rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      fontFamily: 'inherit',
                      resize: 'vertical',
                      transition: 'all 0.3s',
                      background: '#fafafa'
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.background = 'white';
                      e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      e.target.style.background = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-login"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Info Section */}
      <div className="section" style={{ background: 'white' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
            <h2 className="section-title">Get in Touch</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📧</div>
                <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>Email</h3>
                <p style={{ color: '#666' }}>support@petstore.com</p>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📞</div>
                <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>Phone</h3>
                <p style={{ color: '#666' }}>1-800-PET-STORE</p>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📍</div>
                <h3 style={{ color: '#2c3e50', marginBottom: '0.5rem' }}>Address</h3>
                <p style={{ color: '#666' }}>123 Pet Care Ave<br />Pet City, PC 12345</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;

