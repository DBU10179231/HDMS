import API_URL from '../../config';
import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import '../admin/AdminDashboard.css';

const ResolverDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      const token = localStorage.getItem('token');
      try {
        const { data } = await axios.get(`${API_URL}/tickets`, { headers: { Authorization: `Bearer ${token}` } });
        setTickets(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchTickets();
  }, []);

  if (loading) return <div className="loading-spinner">Loading...</div>;

  const assigned = tickets.filter(t => t.status !== 'Resolved' && t.status !== 'Closed');
  const resolved = tickets.filter(t => t.status === 'Resolved');

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Welcome, <span>{user?.name}</span> 🛠️</h2>
        <p>Your resolver dashboard — resolve assigned tickets.</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card stat-blue"><div className="stat-icon">📋</div><div className="stat-info"><div className="stat-value">{tickets.length}</div><div className="stat-label">Total Assigned</div></div></div>
        <div className="stat-card stat-orange"><div className="stat-icon">⏳</div><div className="stat-info"><div className="stat-value">{assigned.length}</div><div className="stat-label">Pending</div></div></div>
        <div className="stat-card stat-green"><div className="stat-icon">✅</div><div className="stat-info"><div className="stat-value">{resolved.length}</div><div className="stat-label">Resolved</div></div></div>
      </div>
    </div>
  );
};

export default ResolverDashboard;
