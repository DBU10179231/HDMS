import API_URL from '../config';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_URL}/auth/forgot-password`, { email });
      showAlert('success', data.message);
      setOtpSent(true);

      // Redirect to OTP verification page
      setTimeout(() => {
        navigate('/verify-otp', { state: { email } });
      }, 2000);
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-logo">🔑</div>
        <h2>Forgot Password</h2>
        <h3>Enter your email to receive an OTP</h3>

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
              disabled={otpSent}
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading || otpSent}>
            {loading ? 'Sending OTP...' : otpSent ? 'OTP Sent! Redirecting...' : 'Send OTP'}
          </button>
        </form>

        <div style={{ marginTop: '16px', textAlign: 'center' }}>
          <a href="/login" style={{ color: '#3b82f6', fontSize: '13px', textDecoration: 'none' }}>
            ← Back to Login
          </a>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
