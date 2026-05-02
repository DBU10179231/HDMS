import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const ManageTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [resolvers, setResolvers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [alert, setAlert] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedResolver, setSelectedResolver] = useState('');
  const [viewModal, setViewModal] = useState(null);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchData = async () => {
    try {
      const [ticketsRes, resolversRes] = await Promise.all([
        axios.get(`${API_URL}/tickets`, config),
        axios.get(`${API_URL}/users/resolvers`, config),
      ]);
      setTickets(ticketsRes.data);
      setResolvers(resolversRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 3000);
  };

  const filteredTickets = tickets.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
                        t.category.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter ? t.status === statusFilter : true;
    const matchPriority = priorityFilter ? t.priority === priorityFilter : true;
    return matchSearch && matchStatus && matchPriority;
  });

  const handleAssign = async () => {
    if (!selectedResolver) {
      showAlert('error', 'Please select a resolver');
      return;
    }
    try {
      await axios.put(`${API_URL}/tickets/${assignModal._id}/assign`, {
        resolverId: selectedResolver,
      }, config);
      showAlert('success', 'Ticket assigned successfully');
      setAssignModal(null);
      setSelectedResolver('');
      fetchData();
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Assignment failed');
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await axios.put(`${API_URL}/tickets/${ticketId}`, { status: newStatus }, config);
      showAlert('success', `Ticket status changed to ${newStatus}`);
      fetchData();
    } catch (err) {
      showAlert('error', 'Failed to update status');
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_URL}/tickets/${ticketId}`, config);
      showAlert('success', 'Ticket deleted');
      fetchData();
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to delete ticket');
    }
  };

  const statusBadge = (status) => {
    const map = { 'Open': 'badge-open', 'In Progress': 'badge-progress', 'Resolved': 'badge-resolved', 'Closed': 'badge-closed' };
    return <span className={`badge ${map[status] || ''}`}>{status}</span>;
  };

  const priorityBadge = (priority) => {
    const map = { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high', Urgent: 'priority-urgent' };
    return <span className={`priority-badge ${map[priority] || ''}`}>{priority}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading tickets...</div>;

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Manage Tickets</h2>
        <p>View, assign, and manage all helpdesk tickets.</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input type="text" placeholder="Search tickets..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select className="filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{filteredTickets.length} tickets</span>
      </div>

      {/* Table */}
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredTickets.length === 0 ? (
          <div className="empty-state">No tickets found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Assigned To</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((t, idx) => (
                <tr key={t._id}>
                  <td>
                    <div className="ticket-title-cell">
                      <strong>{t.title}</strong>
                      {t.slaBreach && <span className="sla-warning-tag">⚠️ SLA BREACH</span>}
                    </div>
                  </td>
                  <td>{t.category}</td>
                  <td>{priorityBadge(t.priority)}</td>
                  <td>{statusBadge(t.status)}</td>
                  <td>{t.createdBy?.name || 'N/A'}</td>
                  <td>{t.assignedTo?.name || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Unassigned</span>}</td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon" title="View" onClick={() => setViewModal(t)}>👁️</button>
                      <button className="btn-icon" title="Assign" onClick={() => { setAssignModal(t); setSelectedResolver(t.assignedTo?._id || ''); }}>📋</button>
                      <select
                        className="filter-select"
                        value={t.status}
                        onChange={(e) => handleStatusChange(t._id, e.target.value)}
                        style={{ fontSize: '11px', padding: '4px 6px', minWidth: 'auto' }}
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                      <button className="btn-icon delete" title="Delete" onClick={() => handleDelete(t._id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* View Ticket Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>🎫 Ticket Details</h3>
            <div style={{ display: 'grid', gap: '12px' }}>
              <div><strong>Title:</strong> {viewModal.title}</div>
              <div><strong>Category:</strong> {viewModal.category}</div>
              <div><strong>Priority:</strong> {priorityBadge(viewModal.priority)}</div>
              <div><strong>Status:</strong> {statusBadge(viewModal.status)}</div>
              <div><strong>Description:</strong><p style={{ marginTop: '4px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{viewModal.description}</p></div>
              <div><strong>Created By:</strong> {viewModal.createdBy?.name} ({viewModal.createdBy?.email})</div>
              <div><strong>Assigned To:</strong> {viewModal.assignedTo?.name || 'Unassigned'}</div>
              {viewModal.resolution && <div><strong>Resolution:</strong><p style={{ marginTop: '4px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{viewModal.resolution}</p></div>}
              <div><strong>Created:</strong> {new Date(viewModal.createdAt).toLocaleString()}</div>
              <div><strong>Updated:</strong> {new Date(viewModal.updatedAt).toLocaleString()}</div>
            </div>
            <div className="form-actions">
              <button className="btn btn-outline" onClick={() => setViewModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignModal && (
        <div className="modal-overlay" onClick={() => setAssignModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>📋 Assign Ticket to Resolver</h3>
            <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
              Ticket: <strong>{assignModal.title}</strong>
            </p>
            <div className="form-group">
              <label>Select Resolver</label>
              <select value={selectedResolver} onChange={(e) => setSelectedResolver(e.target.value)}>
                <option value="">-- Choose Resolver --</option>
                {resolvers.map(r => (
                  <option key={r._id} value={r._id}>{r.name} ({r.email})</option>
                ))}
              </select>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleAssign}>Assign</button>
              <button className="btn btn-outline" onClick={() => setAssignModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageTickets;
