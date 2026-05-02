import API_URL from '../../config';
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../admin/AdminDashboard.css';

const NewTicket = () => {
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'Low',
    assignedToRole: 'Resolver'
  });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/tickets`, { ...form, attachments: [] }, config);
      
      showAlert('success', 'Ticket submitted successfully! Routing based on system rules...');
      setForm({ title: '', description: '', category: '', priority: 'Low', assignedToRole: 'Resolver' });
      setTimeout(() => navigate('/user/my-tickets'), 2000);
    } catch (err) {
      console.error('SUBMISSION ERROR FULL OBJECT:', err.response?.data);
      showAlert('error', err.response?.data?.message || 'Failed to submit ticket');
    } finally {
      setLoading(false);
    }
  };

  const categories = ['Software', 'Hardware', 'Network', 'Finance'];

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>🎫 Submit Support Ticket</h2>
        <p>Fill in the details below and select the appropriate level of assistance.</p>
      </div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}
      <div className="form-card">
        <h3>📝 Ticket Request Details</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Issue Title *</label>
              <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="Briefly describe the problem" required />
            </div>
            
            <div className="form-group">
              <label>🧩 Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required>
                <option value="">-- Select Category --</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>🚨 Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="Low">Low 🟢</option>
                <option value="Medium">Medium 🟠</option>
                <option value="High">High 🔴</option>
              </select>
            </div>

            <div className="form-group">
              <label>👥 Assign To (Level of Support) *</label>
              <select name="assignedToRole" value={form.assignedToRole} onChange={handleChange} required>
                <option value="Resolver">🛠 Resolver (Default - Technical Staff)</option>
                <option value="SubAdmin">🧑💼 Sub-Admin (Supervisor Level)</option>
                <option value="Admin">⚙️ Admin (Critical/Security Only)</option>
              </select>
              <small style={{ display: 'block', marginTop: '5px', color: 'var(--text-muted)' }}>
                * System overrides may apply based on priority rules.
              </small>
            </div>

            <div className="form-group full-width">
              <label>📄 Detailed Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Provide as much detail as possible to help us solve it faster..." required style={{ minHeight: '120px' }} />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : '📨 SUBMIT TICKET'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/user/my-tickets')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewTicket;
