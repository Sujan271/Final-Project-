import React, { useState, useEffect } from 'react';
import { dummyProducts } from '../../data/dummyProducts';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    salesByCategory: {},
    topProducts: [],
    revenueTrend: []
  });

  useEffect(() => {
    calculateAnalytics();
  }, []);

  const calculateAnalytics = () => {
    const products = dummyProducts.filter(p => p.active);
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');

    // Sales by category
    const categorySales = {};
    products.forEach(product => {
      categorySales[product.category] = (categorySales[product.category] || 0) + 1;
    });

    // Top products (by stock sold - simulated)
    const topProducts = [...products]
      .sort((a, b) => (b.stock - a.stock))
      .slice(0, 5);

    setAnalytics({
      salesByCategory: categorySales,
      topProducts: topProducts,
      totalRevenue: orders.reduce((sum, o) => sum + (o.total || 0), 0),
      totalOrders: orders.length
    });
  };

  const categories = Object.keys(analytics.salesByCategory);

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Analytics & Reports</h1>
      </div>

      <div className="admin-stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="admin-stat-card" style={{ borderTop: '4px solid #667eea' }}>
          <div className="admin-stat-icon" style={{ color: '#667eea' }}>💰</div>
          <div className="admin-stat-content">
            <h3>${analytics.totalRevenue?.toFixed(2) || '0.00'}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="admin-stat-card" style={{ borderTop: '4px solid #f5576c' }}>
          <div className="admin-stat-icon" style={{ color: '#f5576c' }}>📦</div>
          <div className="admin-stat-content">
            <h3>{analytics.totalOrders || 0}</h3>
            <p>Total Orders</p>
          </div>
        </div>
      </div>

      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <h2>Sales by Category</h2>
          <div className="analytics-chart">
            {categories.map((category, index) => {
              const count = analytics.salesByCategory[category];
              const percentage = (count / dummyProducts.length) * 100;
              return (
                <div key={category} className="analytics-bar-item">
                  <div className="analytics-bar-label">
                    <span>{category}</span>
                    <span>{count} products</span>
                  </div>
                  <div className="analytics-bar">
                    <div 
                      className="analytics-bar-fill" 
                      style={{ 
                        width: `${percentage}%`,
                        background: `linear-gradient(90deg, #667eea ${index * 20}%, #764ba2)`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="admin-card">
          <h2>Top Products</h2>
          <div className="top-products-list">
            {analytics.topProducts.map((product, index) => (
              <div key={product.id} className="top-product-item">
                <div className="top-product-rank">#{index + 1}</div>
                <div className="top-product-info">
                  <strong>{product.name}</strong>
                  <span>{product.category}</span>
                </div>
                <div className="top-product-stats">
                  <div>${product.price.toFixed(2)}</div>
                  <div>Stock: {product.stock}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;

