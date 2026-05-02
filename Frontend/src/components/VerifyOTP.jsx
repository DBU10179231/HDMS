import API_URL from '../config';
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const passedEmail = location.state?.email || '';

  const [email, setEmail] = useState(passedEmail);
  const [otp, setOtp] = useState('');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/verify-otp`, { email, otp });
      showAlert('success', 'OTP verified! Redirecting to reset password...');

      setTimeout(() => {
        navigate('/reset-password', { state: { resetToken: data.resetToken } });
      }, 1500);
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">📱</div>
        <h2>Verify OTP</h2>
        <h3>Enter the 6-digit code sent to your email</h3>

        {alert && <div className={alert.type === 'success' ? 'success-message' : 'error-message'}>{alert.message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@akufada.com"
              required
            />
          </div>
          <div className="form-group">
            <label>OTP Code</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              required
              style={{ letterSpacing: '6px', fontSize: '20px', textAlign: 'center', fontWeight: 700 }}
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <a href="/forgot-password" style={{ color: '#3b82f6', fontSize: '13px', textDecoration: 'none' }}>
            ← Resend OTP
          </a>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
