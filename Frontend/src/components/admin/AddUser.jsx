import API_URL from '../../config';
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AddUser = () => {
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'User',
    branch: '',
    directorate: '',
  });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      showAlert('error', 'Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      showAlert('error', 'Password must be at least 6 characters');
      return;
    }

    try {
      await axios.post(`${API_URL}/auth/register`, {
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
        branch: form.branch,
        directorate: form.directorate,
      }, config);

      showAlert('success', 'User created successfully!');
      setForm({ name: '', username: '', email: '', password: '', confirmPassword: '', role: 'User', branch: '', directorate: '' });
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Add New User</h2>
        <p>Create a new user account for the helpdesk system.</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      <div className="form-card">
        <h3>👤 User Information</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter full name" required />
            </div>
            <div className="form-group">
              <label>Username *</label>
              <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="Enter unique username" required />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="user@akufada.com" required />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" required />
            </div>
            <div className="form-group">
              <label>Confirm Password *</label>
              <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" required />
            </div>
            <div className="form-group">
              <label>Role *</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
                <option value="SubAdmin">SubAdmin</option>
                <option value="Resolver">Resolver</option>
              </select>
            </div>
            <div className="form-group">
              <label>Branch</label>
              <input type="text" name="branch" value={form.branch} onChange={handleChange} placeholder="e.g., HQ, Branch A" />
            </div>
            <div className="form-group full-width">
              <label>Directorate</label>
              <input type="text" name="directorate" value={form.directorate} onChange={handleChange} placeholder="e.g., IT, Finance, Operations" />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">➕ Create User</button>
            <button type="button" className="btn btn-outline" onClick={() => navigate('/admin/manage-users')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUser;
