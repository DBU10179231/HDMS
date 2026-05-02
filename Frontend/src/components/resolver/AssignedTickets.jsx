import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import SolutionModal from './SolutionModal';
import TicketChat from '../TicketChat';
import '../admin/AdminDashboard.css';

const AssignedTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [showChat, setShowChat] = useState(null);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchTickets = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/tickets`, config);
      // Filter for tickets assigned to this resolver that are not closed
      setTickets(data.filter(t => t.status !== 'Closed'));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTickets(); }, []);

  const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 3000); };

  const handleEscalate = async (id) => {
    if (!window.confirm('Are you sure you want to escalate this ticket to a Sub-Admin?')) return;
    try {
      await axios.put(`${API_URL}/tickets/${id}/escalate`, {}, config);
      showAlert('success', 'Ticket escalated successfully!');
      fetchTickets();
    } catch (err) {
      showAlert('error', 'Failed to escalate ticket');
    }
  };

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
      <div className="dashboard-welcome"><h2>Assigned Tickets</h2><p>Manage your assigned workload and provide solutions.</p></div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}
      
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {tickets.length === 0 ? <div className="empty-state">No active assigned tickets.</div> : (
          <table className="data-table">
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>From</th><th>Actions</th></tr></thead>
            <tbody>
              {tickets.map((t, i) => (
                <tr key={t._id}>
                  <td>{i + 1}</td>
                  <td>
                    <div className="ticket-title-cell">
                      <strong>{t.title}</strong>
                      <span className="ticket-id-small">#{t._id.slice(-6)}</span>
                    </div>
                  </td>
                  <td>{t.category}</td>
                  <td>{priorityBadge(t.priority)}</td>
                  <td>{statusBadge(t.status)}</td>
                  <td>{t.createdBy?.name || 'N/A'}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn btn-sm btn-primary" onClick={() => setShowChat(t._id)}>💬 Chat</button>
                      <button className="btn btn-sm btn-success" onClick={() => { setSelectedTicket(t); setShowSolutionModal(true); }}>✅ Solve</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleEscalate(t._id)}>🔥 Escalate</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showSolutionModal && selectedTicket && (
        <SolutionModal 
          ticket={selectedTicket} 
          onClose={() => setShowSolutionModal(false)} 
          onSolved={fetchTickets} 
        />
      )}

      {showChat && (
        <div className="chat-modal-overlay">
          <TicketChat ticketId={showChat} onClose={() => setShowChat(null)} />
        </div>
      )}
    </div>
  );
};

export default AssignedTickets;
