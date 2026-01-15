import React, { useState } from 'react';

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      question: "What products do you offer?",
      answer: "We offer a wide range of pet products including food, toys, accessories, supplements, and care items for dogs, cats, birds, fish, and other pets. All our products are carefully selected to ensure the highest quality for your beloved pets."
    },
    {
      question: "Do you ship internationally?",
      answer: "Currently, we ship within the country. We're working on expanding our shipping options to serve customers worldwide. Please check our shipping policy for more details."
    },
    {
      question: "What is your return policy?",
      answer: "We offer a 30-day return policy on unopened items. If you're not satisfied with your purchase, you can return it within 30 days of delivery for a full refund. Items must be in their original packaging."
    },
    {
      question: "How do I track my order?",
      answer: "Once your order is shipped, you'll receive a tracking number via email. You can use this number to track your package on our website or the carrier's website."
    },
    {
      question: "Are your products safe for all pets?",
      answer: "Yes, all our products are tested and certified safe. However, we recommend consulting with your veterinarian before introducing new products, especially for pets with specific health conditions or dietary restrictions."
    },
    {
      question: "Do you offer discounts for bulk orders?",
      answer: "Yes! We offer special pricing for bulk orders. Please contact our customer service team for more information about bulk pricing and special deals."
    }
  ];

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="faq-section" id="faq">
      <div className="container">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <div className="faq-container">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`faq-item ${activeIndex === index ? 'active' : ''}`}
            >
              <div
                className="faq-question"
                onClick={() => toggleFAQ(index)}
              >
                <span>{faq.question}</span>
                <span className="faq-toggle">▼</span>
              </div>
              <div className="faq-answer">
                {faq.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;

