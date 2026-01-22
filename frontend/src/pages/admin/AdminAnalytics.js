import React, { useState, useEffect } from 'react';
import api, { productService } from '../../services/api';

const AdminAnalytics = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalUsers: 0,
    totalOrders: 0,
    topProducts: [],
    categoryData: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    calculateAnalytics();
  }, []);

  const calculateAnalytics = async () => {
    try {
      // Fetch all necessary data
      // Note: We need to handle potential failures if api.getAllUsers or productService.getAllProducts fails
      const [ordersRes, usersRes, productsRes] = await Promise.all([
        api.getOrders(),
        api.getAllUsers(),
        productService.getAllProducts(true) // Fetch all products
      ]);

      const orders = ordersRes.data;
      const users = usersRes.data;
      const products = productsRes.data;

      // 1. Total Revenue (excluding cancelled)
      const validOrders = orders.filter(o => o.status !== 'cancelled');
      const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

      // 2. Category Sales (Pie Chart Data)
      const categoryMap = {}; // { "Dog": 10, "Cat": 5 }
      const productMap = {}; // { id: productObj }
      products.forEach(p => productMap[p.id] = p);

      // 3. Top Products (Bar Chart Data)
      const productSales = {}; // { "Dog Food": 15 }

      validOrders.forEach(order => {
        if (order.orderItems) {
          order.orderItems.forEach(item => {
            const qty = item.quantity || 0;

            // Track for Top Products
            productSales[item.productName] = (productSales[item.productName] || 0) + qty;

            // Track for Category
            let cat = 'Uncategorized';
            if (item.product && item.product.category) {
              cat = item.product.category;
            } else if (item.productId && productMap[item.productId]) {
              cat = productMap[item.productId].category;
            }

            categoryMap[cat] = (categoryMap[cat] || 0) + qty;
          });
        }
      });

      // Format Category Data for Pie Chart
      const categoryData = Object.entries(categoryMap)
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value);

      // Calculate percentages for Pie Chart
      const totalUnitsSold = categoryData.reduce((sum, item) => sum + item.value, 0);
      let cumulativePercent = 0;

      // Assign colors and gradient stops
      const pieSegments = categoryData.map((item, index) => {
        const percent = totalUnitsSold > 0 ? (item.value / totalUnitsSold) * 100 : 0;
        const start = cumulativePercent;
        cumulativePercent += percent;
        return { ...item, percent, start, end: cumulativePercent, color: getColor(index) };
      });

      // Format Top Products for Bar Chart
      const topProducts = Object.entries(productSales)
        .map(([name, sold]) => ({ name, sold }))
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);

      setStats({
        totalRevenue,
        totalUsers: users.length,
        totalOrders: orders.length,
        topProducts,
        categoryData: pieSegments
      });
      setLoading(false);

    } catch (error) {
      console.error("Failed to load analytics data", error);
      setLoading(false);
    }
  };

  const getColor = (index) => {
    const colors = ['#fd7e14', '#28a745', '#007bff', '#6f42c1', '#e83e8c', '#17a2b8', '#ffc107', '#6c757d'];
    return colors[index % colors.length];
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading analytics...</div>;

  // Pie Chart Conic Gradient String
  const gradientString = stats.categoryData.map(seg =>
    `${seg.color} ${seg.start}% ${seg.end}%`
  ).join(', ');

  // Max sales for bar chart scaling
  const maxSales = stats.topProducts.length > 0 ? stats.topProducts[0].sold : 1;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Analytics & Reports</h1>
      </div>

      {/* KPI Cards */}
      <div className="admin-stats-grid" style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
        <div className="admin-stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #fd7e14' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: '#666', fontSize: '1rem' }}>Total Revenue</h3>
            <span style={{ fontSize: '1.5rem' }}>💰</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2c3e50' }}>Rs. {stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
        </div>
        <div className="admin-stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #28a745' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: '#666', fontSize: '1rem' }}>Total Users</h3>
            <span style={{ fontSize: '1.5rem' }}>👥</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2c3e50' }}>{stats.totalUsers}</div>
        </div>
        <div className="admin-stat-card" style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', borderTop: '4px solid #007bff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, color: '#666', fontSize: '1rem' }}>Total Orders</h3>
            <span style={{ fontSize: '1.5rem' }}>📦</span>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2c3e50' }}>{stats.totalOrders}</div>
        </div>
      </div>

      <div className="charts-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>

        {/* Pie Chart: Sales by Category */}
        <div className="admin-card" style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50', textAlign: 'center' }}>Sales by Category</h2>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{
              width: '200px',
              height: '200px',
              borderRadius: '50%',
              background: `conic-gradient(${gradientString || '#eee 0% 100%'})`,
              position: 'relative',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}></div>
            <div className="legend">
              {stats.categoryData.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', background: item.color, borderRadius: '50%', marginRight: '8px', display: 'inline-block' }}></span>
                  <span style={{ fontWeight: '500', marginRight: '8px' }}>{item.label}</span>
                  <span style={{ color: '#666', fontSize: '0.9rem' }}>({Math.round(item.percent)}%)</span>
                </div>
              ))}
              {stats.categoryData.length === 0 && <p style={{ color: '#999' }}>No sales data yet</p>}
            </div>
          </div>
        </div>

        {/* Vertical Bar Chart: Top Products */}
        <div className="admin-card" style={{ background: 'white', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <h2 style={{ marginBottom: '1.5rem', color: '#2c3e50', textAlign: 'center' }}>Top 5 Products</h2>
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            height: '250px',
            paddingTop: '2rem',
            borderBottom: '1px solid #eee'
          }}>
            {stats.topProducts.length === 0 ? <p style={{ width: '100%', textAlign: 'center', color: '#999' }}>No sales data yet</p> : stats.topProducts.map((p, index) => (
              <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '15%', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{
                  width: '40px',
                  height: `${(p.sold / maxSales) * 200}px`,
                  background: index === 0 ? '#fd7e14' : '#ffc107',
                  borderRadius: '8px 8px 0 0',
                  transition: 'height 1s ease',
                  position: 'relative',
                  minHeight: '10px'
                }}>
                  <span style={{
                    position: 'absolute',
                    top: '-25px',
                    width: '100%',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    color: '#333',
                    fontSize: '0.9rem'
                  }}>{p.sold}</span>
                </div>
                <span style={{
                  marginTop: '10px',
                  fontSize: '0.75rem',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: '100%',
                  fontWeight: '600',
                  color: '#555'
                }} title={p.name}>
                  {p.name}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminAnalytics;
