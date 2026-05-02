import API_URL from '../../config';
import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../admin/AdminDashboard.css';

const UserDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const token = localStorage.getItem('token');
      try {
        const { data } = await axios.get(`${API_URL}/tickets`, { headers: { Authorization: `Bearer ${token}` } });
        setTickets(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="loading-spinner">Loading...</div>;

  const open = tickets.filter(t => t.status === 'Open').length;
  const inProgress = tickets.filter(t => t.status === 'In Progress').length;
  const resolved = tickets.filter(t => t.status === 'Resolved').length;

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Welcome, <span>{user?.name}</span> 👋</h2>
        <p>Submit and track your helpdesk tickets.</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card stat-blue"><div className="stat-icon">🎫</div><div className="stat-info"><div className="stat-value">{tickets.length}</div><div className="stat-label">My Tickets</div></div></div>
        <div className="stat-card stat-orange"><div className="stat-icon">🔓</div><div className="stat-info"><div className="stat-value">{open}</div><div className="stat-label">Open</div></div></div>
        <div className="stat-card stat-blue"><div className="stat-icon">⏳</div><div className="stat-info"><div className="stat-value">{inProgress}</div><div className="stat-label">In Progress</div></div></div>
        <div className="stat-card stat-green"><div className="stat-icon">✅</div><div className="stat-info"><div className="stat-value">{resolved}</div><div className="stat-label">Resolved</div></div></div>
      </div>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button className="btn btn-primary" onClick={() => navigate('/user/new-ticket')}>📝 Submit New Ticket</button>
        <button className="btn btn-outline" onClick={() => navigate('/user/my-tickets')}>🎫 View My Tickets</button>
      </div>

      {/* Recent Tickets */}
      <div className="dashboard-section">
        <h3>Recent Tickets</h3>
        {tickets.length === 0 ? <div className="empty-state">You haven't submitted any tickets yet.</div> : (
          <table className="data-table">
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {tickets.slice(-5).reverse().map((t, i) => (
                <tr key={t._id}>
                  <td>{i+1}</td><td><strong>{t.title}</strong></td><td>{t.category}</td>
                  <td><span className={`priority-badge priority-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${t.status === 'In Progress' ? 'progress' : t.status.toLowerCase()}`}>{t.status}</span></td>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
