import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';


const Login = () => {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [signupStep, setSignupStep] = useState(1); // 1: Registration Form, 2: OTP Verification
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    otp: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    idImageUrl: ''
  });
  const [idFile, setIdFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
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

  const handleFileChange = (e) => {
    setIdFile(e.target.files[0]);
    setError('');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.email || !formData.password || !formData.phone || !formData.address) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (formData.role === 'delivery' && !idFile) {
      toast.error('Please upload a photo of your ID/License');
      setLoading(false);
      return;
    }

    try {
      let idImageUrl = '';
      if (formData.role === 'delivery' && idFile) {
        setUploadProgress(10);
        const uploadRes = await api.uploadImage(idFile);
        idImageUrl = uploadRes.data.url;
        setUploadProgress(50);
      }

      await api.register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        password: formData.password,
        role: formData.role,
        idImageUrl: idImageUrl
      });
      setUploadProgress(100);
      setOtpSent(true);
      setSignupStep(2);
      toast.success('Registration successful! Please verify your email.');
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed. Please try again.';
      toast.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
      setUploadProgress(0);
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
      await api.verifyOtp(formData.email, formData.otp);
      toast.success('Email verified successfully! You can now login.');
      setIsLogin(true);
      setSignupStep(1);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        otp: '',
        password: '',
        confirmPassword: '',
        role: 'customer'
      });
      setOtpSent(false);
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid or expired OTP. Please try again.';
      toast.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };


  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.requestPasswordReset(formData.email);
      toast.info('Password reset OTP sent to ' + formData.email);
      setForgotStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.verifyResetOtp(formData.email, formData.otp);
      setForgotStep(3);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await api.resetPassword(formData.email, formData.otp, formData.password);
      toast.success('Password reset successful! You can now login.');
      setForgotPasswordMode(false);
      setForgotStep(1);
      setIsLogin(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        otp: '',
        password: '',
        confirmPassword: '',
        role: 'customer'
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reset password.');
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
      const user = response.data.user;
      localStorage.setItem('currentUser', JSON.stringify(user));

      // Also store as adminUser if admin for consistency with AdminDashboard.js
      if (user.role === 'admin') {
        localStorage.setItem('adminUser', JSON.stringify({
          username: user.name,
          email: user.email,
          role: 'admin',
          loginTime: new Date().toISOString()
        }));
      }

      toast.success('Login successful! Welcome back, ' + user.name);

      // Role-based redirection
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (user.role === 'delivery') {
        navigate('/delivery/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid email or password';
      toast.error(msg);
      setError(msg);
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
      phone: '',
      address: '',
      otp: '',
      password: '',
      confirmPassword: '',
      role: 'customer'
    });
    setError('');
    setOtpSent(false);
  };

  const resendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      await api.requestOtp(formData.email, formData.name);
      toast.info('OTP resent to your email!');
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
            {forgotPasswordMode
              ? (forgotStep === 1 ? 'Reset Password' : forgotStep === 2 ? 'Verify OTP' : 'Update Password')
              : (isLogin
                ? 'Welcome Back'
                : signupStep === 1
                  ? 'Create Account'
                  : 'Verify Email')}
          </h1>
          <p>
            {forgotPasswordMode
              ? (forgotStep === 1 ? 'Enter your email to receive a reset OTP' : forgotStep === 2 ? 'Enter the OTP sent to your email' : 'Enter your new password')
              : (isLogin
                ? 'Sign in to continue shopping'
                : signupStep === 1
                  ? 'Enter your details to get started'
                  : 'Enter the OTP sent to your email')}
          </p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {forgotPasswordMode ? (
          // FORGOT PASSWORD FLOW
          <div className="login-form">
            {forgotStep === 1 && (
              <form onSubmit={handleRequestReset}>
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
                <button type="submit" className="btn btn-login" disabled={loading}>
                  {loading ? 'Sending OTP...' : 'Send Reset OTP'}
                </button>
                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                  <a href="#" onClick={(e) => { e.preventDefault(); setForgotPasswordMode(false); }} className="toggle-auth">
                    Back to Login
                  </a>
                </div>
              </form>
            )}

            {forgotStep === 2 && (
              <form onSubmit={handleVerifyResetOtp}>
                <div className="form-group">
                  <label htmlFor="otp">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    placeholder="6-digit OTP"
                    maxLength="6"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-login" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                  <a href="#" onClick={(e) => { e.preventDefault(); setForgotStep(1); }} className="toggle-auth">
                    Change Email
                  </a>
                </div>
              </form>
            )}

            {forgotStep === 3 && (
              <form onSubmit={handleResetPassword}>
                <div className="form-group">
                  <label htmlFor="password">New Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm new password"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-login" disabled={loading}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
          </div>
        ) : isLogin ? (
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
              <a href="#" onClick={(e) => { e.preventDefault(); setForgotPasswordMode(true); }} className="forgot-password">Forgot password?</a>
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
              <form onSubmit={handleRegister} className="login-form">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="name">Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Full name"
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
                      placeholder="Email"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Phone number"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="role">I am a:</label>
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="form-control"
                      required
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '1rem',
                        marginTop: '5px'
                      }}
                    >
                      <option value="customer">Customer / User</option>
                      <option value="delivery">Delivery Person</option>
                    </select>
                  </div>
                </div>

                {formData.role === 'delivery' && (
                  <div className="form-group">
                    <label htmlFor="idImage">Upload ID/License Photo (Required for Delivery)</label>
                    <input
                      type="file"
                      id="idImage"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                      style={{
                        padding: '0.5rem',
                        border: '1px dashed #ccc',
                        borderRadius: '8px',
                        width: '100%',
                        marginTop: '5px'
                      }}
                    />
                    {uploadProgress > 0 && (
                      <div style={{ width: '100%', background: '#eee', height: '5px', marginTop: '5px', borderRadius: '5px' }}>
                        <div style={{ width: `${uploadProgress}%`, background: '#2196F3', height: '100%', borderRadius: '5px', transition: 'width 0.3s' }}></div>
                      </div>
                    )}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="address">Full Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your street address"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="password">Password</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 chars"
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
                      placeholder="Repeat password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-login"
                  disabled={loading}
                  style={{ marginTop: '10px' }}
                >
                  {loading ? 'Registering...' : 'Sign Up'}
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

          </>
        )}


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
