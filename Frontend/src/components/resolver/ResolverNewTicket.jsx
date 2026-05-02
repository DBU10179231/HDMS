import API_URL from '../../config';
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../admin/AdminDashboard.css';

const ResolverNewTicket = () => {
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'Low', assignedToRole: 'Resolver' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/tickets`, { ...form, attachments: [] }, config);
      showAlert('success', 'Ticket submitted successfully!');
      setForm({ title: '', description: '', category: '', priority: 'Low', assignedToRole: 'Resolver' });
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to submit ticket');
    }
  };

  const categories = ['Software', 'Hardware', 'Network', 'Finance'];

  return (
    <div>
      <div className="dashboard-welcome"><h2>🎫 Submit Support Ticket</h2><p>Report an issue that needs escalation or system attention.</p></div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}
      <div className="form-card">
        <h3>📝 Ticket Details</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full-width">
              <label>Issue Title *</label>
              <input type="text" name="title" value={form.title} onChange={handleChange} placeholder="Brief summary" required />
            </div>
            <div className="form-group">
              <label>🧩 Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required>
                <option value="">-- Select --</option>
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
              <label>👥 Assign To *</label>
              <select name="assignedToRole" value={form.assignedToRole} onChange={handleChange} required>
                <option value="Resolver">🛠 Resolver (Default)</option>
                <option value="SubAdmin">🧑💼 Sub-Admin (Supervisor)</option>
                <option value="Admin">⚙️ Admin (Critical Only)</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>📄 Detailed Description *</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Detailed description..." required style={{ minHeight: '100px' }} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">📨 Submit</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/resolver')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResolverNewTicket;
