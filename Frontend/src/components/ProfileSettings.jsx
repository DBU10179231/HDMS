import API_URL from '../config';
import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import './SharedStyles.css';

const ProfileSettings = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: '',
    email: '',
  });
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '' });
    }
  }, [user]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.put(`${API_URL}/auth/profile`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });

      showAlert('success', 'Profile updated successfully!');
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post(`${API_URL}/auth/upload-avatar`, formData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const updatedUser = { ...user, avatar: data.avatar };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      updateUser({ avatar: data.avatar });
      showAlert('success', 'Photo updated successfully');
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Remove profile photo?')) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/auth/remove-avatar`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const updatedUser = { ...user, avatar: '' };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      updateUser({ avatar: '' });
      showAlert('success', 'Photo removed successfully');
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Removal failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Profile Settings</h2>
        <p>Update your profile information and account photo.</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      <div className="form-card">
        <h3>👤 Profile Photo</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px', padding: '16px', background: 'var(--bg)', borderRadius: '12px' }}>
          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <div style={{
              width: '100%', height: '100%',
              borderRadius: '50%',
              background: 'var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              fontSize: '32px',
              border: '2px solid var(--accent)'
            }}>
              {user?.avatar ? (
                <img src={`http://localhost:5001/${user.avatar}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user?.name?.charAt(0).toUpperCase()
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
              📷 Change Photo
              <input type="file" onChange={handleFileChange} hidden accept="image/*" />
            </label>
            {user?.avatar && (
              <button className="btn btn-outline" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={handleRemovePhoto}>
                🗑️ Remove
              </button>
            )}
          </div>
        </div>

        <h3>📝 Personal Information</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </form>

        <div className="profile-security-section" style={{ marginTop: '40px' }}>
          <h3>🛡️ Login Security & History</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
            Track recent login activity to ensure your account remains secure.
          </p>
          <div className="history-table-wrapper" style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px' }}>
            <table className="data-table" style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>IP Address</th>
                  <th>Device</th>
                </tr>
              </thead>
              <tbody>
                {user?.loginHistory?.length > 0 ? (
                  user.loginHistory.slice().reverse().map((log, idx) => (
                    <tr key={idx}>
                      <td>{new Date(log.timestamp).toLocaleString()}</td>
                      <td><code>{log.ip || 'N/A'}</code></td>
                      <td style={{ fontSize: '0.85rem' }}>{log.device || 'Unknown Device'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                      No recent activity logs available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
