import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.login(credentials.email, credentials.password);
      const user = response.data.user;

      if (user.role === 'admin') {
        // Store admin session
        localStorage.setItem('adminUser', JSON.stringify({
          id: user.id,
          username: user.name,
          email: user.email,
          role: 'admin',
          loginTime: new Date().toISOString()
        }));

        setTimeout(() => {
          navigate('/admin/dashboard');
        }, 500);
      } else {
        setError('Access denied: Unauthorized role');
        setLoading(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid admin credentials');
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Admin Login</h1>
          <p>Access the admin panel</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Admin Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              placeholder="Enter admin email"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-login"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login to Admin Panel'}
          </button>
        </form>

        <div className="login-footer" style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#999' }}>
          <p>Login with your admin account credentials</p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

