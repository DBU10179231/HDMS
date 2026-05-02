import API_URL from '../../config';
import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';
import './AdminDashboard.css';

const StatCard = ({ icon, label, value, color }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ tickets: 0, users: 0, openTickets: 0, resolvedToday: 0 });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [ticketsRes, usersRes] = await Promise.all([
          axios.get(`${API_URL}/tickets`, config),
          axios.get(`${API_URL}/users`, config),
        ]);

        const tickets = ticketsRes.data;
        const users = usersRes.data;

        setStats({
          tickets: tickets.length,
          users: users.length,
          openTickets: tickets.filter(t => t.status === 'Open').length,
          resolvedTickets: tickets.filter(t => t.status === 'Resolved').length,
        });

        // Show last 5 tickets
        setRecentTickets(tickets.slice(-5).reverse());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statusBadge = (status) => {
    const map = {
      'Open': 'badge-open',
      'In Progress': 'badge-progress',
      'Resolved': 'badge-resolved',
      'Closed': 'badge-closed',
    };
    return <span className={`badge ${map[status] || ''}`}>{status}</span>;
  };

  const priorityBadge = (priority) => {
    const map = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high',
      'Urgent': 'priority-urgent',
    };
    return <span className={`priority-badge ${map[priority] || ''}`}>{priority}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading dashboard...</div>;

  return (
    <div className="admin-dashboard">
      <div className="dashboard-welcome">
        <h2>Welcome back, <span>{user?.name}</span> 👋</h2>
        <p>Here's what's happening in AKufada Helpdesk today.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard icon="🎫" label="Total Tickets" value={stats.tickets} color="blue" />
        <StatCard icon="🔓" label="Open Tickets" value={stats.openTickets} color="orange" />
        <StatCard icon="✅" label="Resolved" value={stats.resolvedTickets} color="green" />
        <StatCard icon="👥" label="Total Users" value={stats.users} color="purple" />
      </div>

      {/* Recent Tickets */}
      <div className="dashboard-section">
        <h3>Recent Tickets</h3>
        {recentTickets.length === 0 ? (
          <div className="empty-state">No tickets yet.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentTickets.map(ticket => (
                <tr key={ticket._id}>
                  <td>{ticket.title}</td>
                  <td>{ticket.category}</td>
                  <td>{priorityBadge(ticket.priority)}</td>
                  <td>{statusBadge(ticket.status)}</td>
                  <td>{ticket.createdBy?.name || 'N/A'}</td>
                  <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
