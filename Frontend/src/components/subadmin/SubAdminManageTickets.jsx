import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../admin/AdminDashboard.css';

const SubAdminManageTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [resolvers, setResolvers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedResolver, setSelectedResolver] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchData = async () => {
    try {
      const [t, r] = await Promise.all([
        axios.get(`${API_URL}/tickets`, config),
        axios.get(`${API_URL}/users/resolvers`, config),
      ]);
      setTickets(t.data);
      setResolvers(r.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 3000); };

  const handleAssign = async () => {
    if (!selectedResolver) { showAlert('error', 'Select a resolver'); return; }
    try {
      await axios.put(`${API_URL}/tickets/${assignModal._id}/assign`, { resolverId: selectedResolver }, config);
      showAlert('success', 'Ticket assigned!');
      setAssignModal(null);
      fetchData();
    } catch (err) { showAlert('error', 'Assignment failed'); }
  };

  const filtered = tickets.filter(t => {
    const ms = t.title.toLowerCase().includes(search.toLowerCase());
    const mst = statusFilter ? t.status === statusFilter : true;
    return ms && mst;
  });

  const statusBadge = (s) => {
    const m = { Open: 'badge-open', 'In Progress': 'badge-progress', Resolved: 'badge-resolved', Closed: 'badge-closed' };
    return <span className={`badge ${m[s] || ''}`}>{s}</span>;
  };
  const priorityBadge = (p) => {
    const m = { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high', Urgent: 'priority-urgent' };
    return <span className={`priority-badge ${m[p] || ''}`}>{p}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <div>
      <div className="dashboard-welcome"><h2>Manage Tickets</h2><p>View and assign tickets as SubAdmin.</p></div>
      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box"><span className="search-icon">🔍</span><input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option><option value="Open">Open</option><option value="In Progress">In Progress</option><option value="Resolved">Resolved</option><option value="Closed">Closed</option>
          </select>
        </div>
      </div>
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? <div className="empty-state">No tickets.</div> : (
          <table className="data-table">
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Created By</th><th>Assigned To</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={t._id}>
                  <td>{i+1}</td><td><strong>{t.title}</strong></td><td>{t.category}</td>
                  <td>{priorityBadge(t.priority)}</td><td>{statusBadge(t.status)}</td>
                  <td>{t.createdBy?.name || 'N/A'}</td><td>{t.assignedTo?.name || '—'}</td>
                  <td><button className="btn btn-sm btn-primary" onClick={() => { setAssignModal(t); setSelectedResolver(t.assignedTo?._id || ''); }}>📋 Assign</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {assignModal && (
        <div className="modal-overlay" onClick={() => setAssignModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>📋 Assign Ticket</h3>
            <p style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>Ticket: <strong>{assignModal.title}</strong></p>
            <div className="form-group">
              <label>Select Resolver</label>
              <select value={selectedResolver} onChange={(e) => setSelectedResolver(e.target.value)}>
                <option value="">-- Choose --</option>
                {resolvers.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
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

export default SubAdminManageTickets;
