import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

const Login = () => {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [signupStep, setSignupStep] = useState(1); // 1: Email/Name, 2: OTP, 3: Password
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    otp: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.signup !== undefined) {
      setIsLogin(!location.state.signup);
    } else {
      setIsLogin(true);
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.email) {
      setError('Please enter your name and email');
      setLoading(false);
      return;
    }

    try {
      const response = await api.requestOtp(formData.email, formData.name);
      setOtpSent(true);
      setSignupStep(2);
      alert('OTP sent to your email! Please check your inbox (and spam folder).');
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to send OTP. Please try again.';
      setError(errorMessage);
      console.error('OTP Error:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.otp || formData.otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      setLoading(false);
      return;
    }

    try {
      const response = await api.verifyOtp(formData.email, formData.otp);
      setOtpVerified(true);
      setSignupStep(3);
      alert('OTP verified successfully! Please set your password.');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.password || !formData.confirmPassword) {
      setError('Please enter and confirm your password');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const response = await api.setPassword(formData.email, formData.name, formData.password);
      alert('Account created successfully! You can now login.');
      // Reset form and go to login
      setIsLogin(true);
      setSignupStep(1);
      setFormData({
        name: '',
        email: '',
        otp: '',
        password: '',
        confirmPassword: ''
      });
      setOtpSent(false);
      setOtpVerified(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.email || !formData.password) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await api.login(formData.email, formData.password);
      // Store user data
      localStorage.setItem('currentUser', JSON.stringify(response.data.user));
      alert('Login successful!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setSignupStep(1);
    setFormData({
      name: '',
      email: '',
      otp: '',
      password: '',
      confirmPassword: ''
    });
    setError('');
    setOtpSent(false);
    setOtpVerified(false);
  };

  const resendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      await api.requestOtp(formData.email, formData.name);
      alert('OTP resent to your email!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>
            {isLogin 
              ? 'Welcome Back' 
              : signupStep === 1 
                ? 'Create Account' 
                : signupStep === 2 
                  ? 'Verify Email' 
                  : 'Set Password'}
          </h1>
          <p>
            {isLogin 
              ? 'Sign in to continue shopping' 
              : signupStep === 1 
                ? 'Enter your details to get started' 
                : signupStep === 2 
                  ? 'Enter the OTP sent to your email' 
                  : 'Create a secure password for your account'}
          </p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {isLogin ? (
          // LOGIN FORM
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-password">Forgot password?</a>
            </div>

            <button 
              type="submit" 
              className="btn btn-login"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          // SIGNUP FORMS (Multi-step)
          <>
            {signupStep === 1 && (
              <form onSubmit={handleSendOtp} className="login-form">
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-login"
                  disabled={loading}
                >
                  {loading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            )}

            {signupStep === 2 && (
              <form onSubmit={handleVerifyOtp} className="login-form">
                <div className="form-group">
                  <label htmlFor="otp">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    pattern="[0-9]{6}"
                    required
                  />
                  <small style={{ color: '#666', fontSize: '0.85rem', display: 'block', marginTop: '5px' }}>
                    OTP sent to: {formData.email}
                  </small>
                </div>

                <button 
                  type="submit" 
                  className="btn btn-login"
                  disabled={loading}
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>

                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                  <button 
                    type="button" 
                    onClick={resendOtp}
                    className="link-button"
                    disabled={loading}
                    style={{ fontSize: '0.9rem' }}
                  >
                    Resend OTP
                  </button>
                </div>
              </form>
            )}

            {signupStep === 3 && (
              <form onSubmit={handleSetPassword} className="login-form">
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password (min 6 characters)"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-login"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}
          </>
        )}

        <div className="login-divider">
          <span>or</span>
        </div>

        <div className="social-login">
          <button className="btn-social">
            <span>🔵</span> Continue with Google
          </button>
          <button className="btn-social">
            <span>⚫</span> Continue with Facebook
          </button>
        </div>

        <div className="login-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={toggleMode} className="link-button">
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
