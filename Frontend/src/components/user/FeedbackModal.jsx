import React, { useState } from 'react';
import axios from 'axios';
import API_URL from '../../config';

const FeedbackModal = ({ ticket, onClose, onFeedbackSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/tickets/${ticket._id}/feedback`, {
        rating,
        comment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      onFeedbackSubmitted();
      onClose();
    } catch (err) {
      console.error('Failed to submit feedback', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal feedback-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🌟</div>
        <h3>Rate Our Support</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          Your feedback helps us improve. How was the resolution for:<br/>
          <strong>{ticket.title}</strong>?
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="rating-selector" style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '25px' }}>
            {[1, 2, 3, 4, 5].map(num => (
              <button 
                key={num} 
                type="button" 
                className={`star-btn ${rating >= num ? 'active' : ''}`}
                onClick={() => setRating(num)}
                style={{
                  fontSize: '2rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: rating >= num ? '#ffb800' : 'var(--border)',
                  transition: 'transform 0.2s, color 0.2s',
                  transform: rating >= num ? 'scale(1.2)' : 'scale(1)'
                }}
              >
                ★
              </button>
            ))}
          </div>

          <div className="form-group">
            <textarea 
              value={comment} 
              onChange={(e) => setComment(e.target.value)} 
              placeholder="Tell us more about your experience (optional)..."
              style={{ width: '100%', minHeight: '80px', borderRadius: '8px', padding: '12px' }}
            />
          </div>

          <div className="form-actions" style={{ marginTop: '20px', flexDirection: 'column', gap: '10px' }}>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Submitting...' : '📨 Submit Feedback'}
            </button>
            <button type="button" className="btn btn-outline" style={{ width: '100%', border: 'none' }} onClick={onClose}>
              Skip for now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FeedbackModal;
