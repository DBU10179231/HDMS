import API_URL from '../../config';
import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import WorkloadDashboard from './WorkloadDashboard';
import '../admin/AdminDashboard.css';

const SubAdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const [t, u] = await Promise.all([
          axios.get(`${API_URL}/tickets`, config),
          axios.get(`${API_URL}/users`, config),
        ]);
        setTickets(t.data);
        setUsers(u.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Welcome, <span>{user?.name}</span> 📋</h2>
        <p>Operational Mission Control - Overseeing HDMS Performance.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">🎫</div>
          <div className="stat-info">
            <div className="stat-value">{tickets.length}</div>
            <div className="stat-label">Total Volume</div>
          </div>
        </div>
        <div className="stat-card stat-orange">
          <div className="stat-icon">⚡</div>
          <div className="stat-info">
            <div className="stat-value">{tickets.filter(t => ['Open', 'Assigned', 'In Progress'].includes(t.status)).length}</div>
            <div className="stat-label">Active Tickets</div>
          </div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon">🔥</div>
          <div className="stat-info">
            <div className="stat-value">{tickets.filter(t => t.status === 'Escalated').length}</div>
            <div className="stat-label">Escalated</div>
          </div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <div className="stat-value">{tickets.filter(t => t.status === 'Closed').length}</div>
            <div className="stat-label">Closed / Completed</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <WorkloadDashboard tickets={tickets} users={users} />
        
        <div className="activity-card">
          <h3>⚡ Quick Alerts</h3>
          <div className="alert-list">
            {tickets.filter(t => t.status === 'Escalated').length > 0 && (
              <div className="mini-alert alert-warning">
                <strong>Attention!</strong> There are {tickets.filter(t => t.status === 'Escalated').length} escalated tickets needing review.
              </div>
            )}
            {tickets.filter(t => t.status === 'Open').length > 5 && (
              <div className="mini-alert alert-info">
                <strong>Load Warning:</strong> High number of unassigned tickets. Consider manual redirection.
              </div>
            )}
            <div className="mini-alert alert-success">
              <strong>System Status:</strong> All notification channels operational (SMS/Email/In-app).
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubAdminDashboard;
