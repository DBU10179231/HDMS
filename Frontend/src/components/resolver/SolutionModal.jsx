import React, { useState } from 'react';
import axios from 'axios';
import API_URL from '../../config';

const SolutionModal = ({ ticket, onClose, onSolved }) => {
  const [form, setForm] = useState({
    explanation: '',
    actionTaken: '',
  });
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let uploadedPaths = [];

      if (attachments.length > 0) {
        const formData = new FormData();
        attachments.forEach(file => formData.append('files', file));
        const uploadRes = await axios.post(`${API_URL}/tickets/upload`, formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data' 
          }
        });
        uploadedPaths = uploadRes.data.paths;
      }

      await axios.put(`${API_URL}/tickets/${ticket._id}/solve`, {
        ...form,
        attachments: uploadedPaths
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onSolved();
      onClose();
    } catch (err) {
      console.error('Failed to submit solution', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>✅ Submit Solution</h3>
        <p>Ticket: <strong>{ticket.title}</strong></p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>What was the issue? (Explanation)</label>
            <textarea name="explanation" value={form.explanation} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>What action was taken?</label>
            <textarea name="actionTaken" value={form.actionTaken} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Supporting Documents</label>
            <input type="file" multiple onChange={(e) => setAttachments([...e.target.files])} />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit & Resolve'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SolutionModal;
