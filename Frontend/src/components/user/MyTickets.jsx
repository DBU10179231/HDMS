import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import TicketChat from '../TicketChat';
import FeedbackModal from './FeedbackModal';
import '../admin/AdminDashboard.css';

const MyTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showChat, setShowChat] = useState(null);
  const [showFeedbackModal, setShowFeedbackModal] = useState(null);
  const [viewModal, setViewModal] = useState(null);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchTickets = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/tickets`, config);
      setTickets(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, []);

  const handleSolutionResponse = async (id, approved, comment = '') => {
    try {
      await axios.put(`${API_URL}/tickets/${id}/respond`, { approved, comment }, config);
      if (approved) {
        const ticket = tickets.find(t => t._id === id);
        setShowFeedbackModal(ticket);
      }
      fetchTickets();
    } catch (err) { console.error(err); }
  };

  const filtered = tickets.filter(t => {
    const ms = t.title.toLowerCase().includes(search.toLowerCase());
    const mst = statusFilter ? t.status === statusFilter : true;
    return ms && mst;
  });

  const statusBadge = (s) => {
    const m = { 
      Open: 'badge-open', 
      Assigned: 'badge-assigned',
      'In Progress': 'badge-progress', 
      Resolved: 'badge-resolved', 
      Closed: 'badge-closed',
      Escalated: 'badge-urgent'
    };
    return <span className={`badge ${m[s] || ''}`}>{s}</span>;
  };

  const priorityBadge = (p) => {
    const m = { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high', Urgent: 'priority-urgent' };
    return <span className={`priority-badge ${m[p] || ''}`}>{p}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <div>
      <div className="dashboard-welcome"><h2>My Tickets</h2><p>Track your requests and communicate with support agents.</p></div>
      
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box"><span className="search-icon">🔍</span><input type="text" placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{filtered.length} tickets</span>
      </div>

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? <div className="empty-state">No tickets found.</div> : (
          <table className="data-table">
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Agent</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={t._id}>
                  <td>{i+1}</td>
                  <td><strong>{t.title}</strong></td>
                  <td>{t.category}</td>
                  <td>{priorityBadge(t.priority)}</td>
                  <td>{statusBadge(t.status)}</td>
                  <td>{t.assignedTo?.name || 'Waiting...'}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon" title="View Details" onClick={() => setViewModal(t)}>👁️</button>
                      <button className="btn-icon" title="Chat" onClick={() => setShowChat(t._id)}>💬</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>🎫 Ticket Details #{viewModal._id.slice(-6)}</h3>
            <div className="detail-grid">
              <div><strong>Title:</strong> {viewModal.title}</div>
              <div><strong>Status:</strong> {statusBadge(viewModal.status)}</div>
              <div><strong>Agent:</strong> {viewModal.assignedTo?.name || 'Not yet assigned'}</div>
              <div className="full-width"><strong>Description:</strong><p className="detail-text">{viewModal.description}</p></div>
              
              {viewModal.status === 'Resolved' && viewModal.solution && (
                <div className="solution-section full-width">
                  <h4>💡 Proposed Solution</h4>
                  <div className="solution-box">
                    <p><strong>Explanation:</strong> {viewModal.solution.explanation}</p>
                    <p><strong>Action Taken:</strong> {viewModal.solution.actionTaken}</p>
                    {viewModal.solution.attachments?.length > 0 && (
                      <div className="solution-files">
                        {viewModal.solution.attachments.map((p, i) => (
                          <a key={i} href={`${API_URL}${p}`} target="_blank" rel="noreferrer">📎 File {i+1}</a>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="solution-actions">
                    <button className="btn btn-success" onClick={() => handleSolutionResponse(viewModal._id, true)}>Accept & Close</button>
                    <button className="btn btn-danger" onClick={() => {
                      const reason = window.prompt('Please provide a reason for rejection:');
                      if (reason) handleSolutionResponse(viewModal._id, false, reason);
                    }}>Reject & Reopen</button>
                  </div>
                </div>
              )}

              {viewModal.status === 'Closed' && viewModal.feedback && (
                <div className="feedback-section full-width">
                  <h4>⭐ Your Feedback</h4>
                  <div className="feedback-box">
                    <div className="stars">{'★'.repeat(viewModal.feedback.rating)}{'☆'.repeat(5 - viewModal.feedback.rating)}</div>
                    <p>{viewModal.feedback.comment}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="form-actions">
              <button className="btn btn-outline" onClick={() => setViewModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showChat && (
        <div className="chat-modal-overlay">
          <TicketChat ticketId={showChat} onClose={() => setShowChat(null)} />
        </div>
      )}

      {showFeedbackModal && (
        <FeedbackModal 
          ticket={showFeedbackModal} 
          onClose={() => setShowFeedbackModal(null)} 
          onFeedbackSubmitted={fetchTickets} 
        />
      )}
    </div>
  );
};

export default MyTickets;
