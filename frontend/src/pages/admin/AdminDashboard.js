import React, { useState, useEffect } from 'react';
import api, { productService } from '../../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStockProducts: 0,
    recentOrders: [],
    totalFeedbacks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [productsRes, usersRes, ordersRes] = await Promise.all([
        productService.getAllProducts(true),
        api.getAllUsers(),
        api.getOrders()
      ]);

      const products = productsRes.data;
      const users = usersRes.data;
      const orders = ordersRes.data;

      const lowStock = products.filter(p => p.stock < 10).length;
      const revenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

      setStats({
        totalProducts: products.length,
        totalUsers: users.length,
        totalOrders: orders.length,
        totalRevenue: revenue,
        lowStockProducts: lowStock,
        recentOrders: orders.slice(-5).reverse(),
        totalFeedbacks: 0 // Placeholder until feedback API is ready
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Products', value: stats.totalProducts, icon: '🛍️', color: '#667eea' },
    { title: 'Total Users', value: stats.totalUsers, icon: '👥', color: '#f5576c' },
    { title: 'Total Orders', value: stats.totalOrders, icon: '📦', color: '#4facfe' },
    { title: 'Total Revenue', value: `Rs. ${stats.totalRevenue.toFixed(2)}`, icon: '💰', color: '#43e97b' },
    { title: 'Low Stock Items', value: stats.lowStockProducts, icon: '⚠️', color: '#f093fb' },
    { title: 'Feedbacks', value: stats.totalFeedbacks || 0, icon: '💬', color: '#764ba2' }
  ];

  if (loading) return <div className="admin-page"><p>Loading dashboard...</p></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening with your store.</p>
      </div>

      <div className="admin-stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="admin-stat-card" style={{ borderTop: `4px solid ${stat.color}` }}>
            <div className="admin-stat-icon" style={{ color: stat.color }}>
              {stat.icon}
            </div>
            <div className="admin-stat-content">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-dashboard-grid">
        <div className="admin-card">
          <h2>Recent Orders</h2>
          {stats.recentOrders.length > 0 ? (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order Number</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order, index) => (
                    <tr key={index}>
                      <td>{order.orderNumber}</td>
                      <td>
                        <span className={`badge badge-${order.status === 'completed' ? 'success' : 'warning'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>Rs. {(order.totalAmount || 0).toFixed(2)}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#999', padding: '2rem' }}>No orders yet</p>
          )}
        </div>

        <div className="admin-card">
          <h2>Quick Actions</h2>
          <div className="admin-quick-actions">
            <button className="admin-action-btn" onClick={() => window.location.href = '/admin/products'}>
              ➕ Add New Product
            </button>
            <button className="admin-action-btn" onClick={() => window.location.href = '/admin/orders'}>
              📦 View All Orders
            </button>
            <button className="admin-action-btn" onClick={() => window.location.href = '/admin/users'}>
              👥 Manage Users
            </button>
            <button className="admin-action-btn" onClick={() => window.location.href = '/admin/analytics'}>
              📈 View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

