import React from 'react';

const Testimonials = () => {
  const testimonials = [
    {
      text: "My dog absolutely loves the products from Pet Store! The quality is outstanding and my furry friend's health has improved significantly.",
      author: "Sarah Johnson",
      date: "January 2024"
    },
    {
      text: "I've been shopping here for over a year now. The customer service is excellent and they always have the best products for my cats.",
      author: "Michael Chen",
      date: "February 2024"
    },
    {
      text: "The delivery was fast and the products arrived in perfect condition. My bird is so much happier with the new toys and food!",
      author: "Emily Rodriguez",
      date: "March 2024"
    }
  ];

  return (
    <div className="testimonials-section">
      <div className="container">
        <h2 className="section-title">What Our Customers Are Saying</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <p className="testimonial-text">"{testimonial.text}"</p>
              <div>
                <div className="testimonial-author">{testimonial.author}</div>
                <div className="testimonial-date">{testimonial.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Testimonials;

