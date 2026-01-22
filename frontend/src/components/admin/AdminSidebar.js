import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    navigate('/admin/login');
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/admin/products', icon: '🛍️', label: 'Products' },
    { path: '/admin/orders', icon: '📦', label: 'Orders' },
    { path: '/admin/reviews', icon: '⭐', label: 'Reviews' },
    { path: '/admin/users', icon: '👥', label: 'Users' },
    { path: '/admin/analytics', icon: '📈', label: 'Analytics' },
    { path: '/admin/chat', icon: '💬', label: 'Support Chat' },
    { path: '/admin/settings', icon: '⚙️', label: 'Settings' }
  ];

  return (
    <div className="admin-sidebar">
      <div className="admin-sidebar-header">
        <h2>🐾 Admin Panel</h2>
      </div>
      <nav className="admin-sidebar-nav">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`admin-sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
          >
            <span className="admin-sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <button onClick={handleLogout} className="btn-logout">
          🚪 Logout
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;

