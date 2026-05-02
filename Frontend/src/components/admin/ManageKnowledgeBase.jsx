import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../../config';
import './AdminDashboard.css';

const ManageKnowledgeBase = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', category: 'Technical', tags: '' });
  const [alert, setAlert] = useState(null);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchArticles = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/knowledge-base`, config);
      setArticles(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchArticles(); }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData, tags: formData.tags.split(',').map(t => t.trim()) };
      await axios.post(`${API_URL}/knowledge-base`, data, config);
      showAlert('success', 'Article published!');
      setShowModal(false);
      setFormData({ title: '', content: '', category: 'Technical', tags: '' });
      fetchArticles();
    } catch (err) {
      showAlert('error', 'Failed to publish article');
    }
  };

  if (loading) return <div className="loading-spinner">Loading Knowledge Base...</div>;

  return (
    <div>
      <div className="dashboard-welcome">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Manage Knowledge Base</h2>
            <p>Create and curate self-help articles for users.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>➕ New Article</button>
        </div>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Author</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map(a => (
              <tr key={a._id}>
                <td><strong>{a.title}</strong></td>
                <td><span className={`kb-category-tag ${a.category.toLowerCase()}`}>{a.category}</span></td>
                <td>{a.author?.name || 'Admin'}</td>
                <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="btn-icon">✏️</button>
                  <button className="btn-icon delete">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>📄 Publish New Article</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Article Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                  <option value="Loan">Loan</option>
                  <option value="Payment">Payment</option>
                  <option value="Account">Account</option>
                  <option value="Technical">Technical</option>
                </select>
              </div>
              <div className="form-group">
                <label>Content</label>
                <textarea rows="6" value={formData.content} onChange={(e) => setFormData({...formData, content: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Tags (comma separated)</label>
                <input type="text" placeholder="e.g. login, reset, password" value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Publish Article</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageKnowledgeBase;
