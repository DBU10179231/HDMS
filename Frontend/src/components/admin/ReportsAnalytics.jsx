import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const ReportsAnalytics = () => {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      try {
        const [ticketsRes, usersRes] = await Promise.all([
          axios.get(`${API_URL}/tickets`, config),
          axios.get(`${API_URL}/users`, config),
        ]);
        setTickets(ticketsRes.data);
        setUsers(usersRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="loading-spinner">Loading advanced analytics...</div>;

  // Basic stats
  const statusCounts = { Open: 0, 'In Progress': 0, Resolved: 0, Closed: 0, Escalated: 0 };
  tickets.forEach(t => { if (statusCounts[t.status] !== undefined) statusCounts[t.status]++; });

  const priorityCounts = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
  tickets.forEach(t => { if (priorityCounts[t.priority] !== undefined) priorityCounts[t.priority]++; });

  // Staff Performance (Resolvers)
  const resolverStats = {};
  users.filter(u => u.role === 'Resolver').forEach(r => {
    resolverStats[r._id] = { name: r.name, resolved: 0, pending: 0, total: 0 };
  });

  tickets.forEach(t => {
    if (t.assignedTo?._id && resolverStats[t.assignedTo._id]) {
      resolverStats[t.assignedTo._id].total++;
      if (t.status === 'Resolved' || t.status === 'Closed') {
        resolverStats[t.assignedTo._id].resolved++;
      } else {
        resolverStats[t.assignedTo._id].pending++;
      }
    }
  });

  const sortedResolvers = Object.values(resolverStats).sort((a, b) => b.resolved - a.resolved);

  // Branch Distribution
  const branchCounts = {};
  users.forEach(u => {
    const branch = u.branch || 'Main';
    branchCounts[branch] = (branchCounts[branch] || 0) + 1;
  });

  const categoryCounts = {};
  tickets.forEach(t => { categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1; });

  const maxStatus = Math.max(...Object.values(statusCounts), 1);
  const maxPriority = Math.max(...Object.values(priorityCounts), 1);
  const maxCategory = Math.max(...Object.values(categoryCounts), 1);
  const maxBranch = Math.max(...Object.values(branchCounts), 1);

  const statusColors = { Open: '#f59e0b', 'In Progress': '#3b82f6', Resolved: '#10b981', Closed: '#94a3b8', Escalated: '#ef4444' };
  const priorityColors = { Low: '#38bdf8', Medium: '#fbbf24', High: '#f97316', Urgent: '#ef4444' };

  return (
    <div className="reports-page">
      <div className="dashboard-welcome">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Intelligence & Performance Hub 📊</h2>
            <p>Deep dive into system metrics, staff efficiency, and regional trends.</p>
          </div>
          <div className="toolbar" style={{ border: 'none', padding: 0 }}>
            <button className="btn btn-outline" onClick={() => window.print()}>📄 Print Report</button>
            <button className="btn btn-primary" onClick={() => {
              const headers = ['ID', 'Title', 'Category', 'Priority', 'Status', 'Date'];
              const rows = tickets.map(t => [t._id, t.title, t.category, t.priority, t.status, new Date(t.createdAt).toLocaleDateString()]);
              const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url; a.download = 'hdms_master_report.csv'; a.click();
            }}>📊 Export Master Data</button>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card stat-blue">
          <div className="stat-icon">🎫</div>
          <div className="stat-info"><div className="stat-value">{tickets.length}</div><div className="stat-label">Total Tickets</div></div>
        </div>
        <div className="stat-card stat-green">
          <div className="stat-icon">✅</div>
          <div className="stat-info"><div className="stat-value">{statusCounts.Resolved + statusCounts.Closed}</div><div className="stat-label">Total Solutions</div></div>
        </div>
        <div className="stat-card stat-orange">
          <div className="stat-icon">⏳</div>
          <div className="stat-info"><div className="stat-value">{statusCounts.Open + statusCounts['In Progress']}</div><div className="stat-label">Active Workload</div></div>
        </div>
        <div className="stat-card stat-purple">
          <div className="stat-icon">👥</div>
          <div className="stat-info"><div className="stat-value">{users.length}</div><div className="stat-label">Active Users</div></div>
        </div>
      </div>

      <div className="dashboard-grid-3">
        {/* Status Chart */}
        <div className="dashboard-section">
          <h3>Tickets by Status</h3>
          <div className="chart-list">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="chart-item">
                <div className="chart-label"><span>{status}</span><span>{count}</span></div>
                <div className="chart-bar-bg"><div className="chart-bar" style={{ width: `${(count / maxStatus) * 100}%`, background: statusColors[status] }} /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Chart */}
        <div className="dashboard-section">
          <h3>Priority Distribution</h3>
          <div className="chart-list">
            {Object.entries(priorityCounts).map(([priority, count]) => (
              <div key={priority} className="chart-item">
                <div className="chart-label"><span>{priority}</span><span>{count}</span></div>
                <div className="chart-bar-bg"><div className="chart-bar" style={{ width: `${(count / maxPriority) * 100}%`, background: priorityColors[priority] }} /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Branch Distribution */}
        <div className="dashboard-section">
          <h3>Regional Distribution</h3>
          <div className="chart-list">
            {Object.entries(branchCounts).sort((a,b)=>b[1]-a[1]).map(([branch, count]) => (
              <div key={branch} className="chart-item">
                <div className="chart-label"><span>{branch}</span><span>{count}</span></div>
                <div className="chart-bar-bg"><div className="chart-bar" style={{ width: `${(count / maxBranch) * 100}%`, background: '#6366f1' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Staff Performance */}
        <div className="dashboard-section">
          <h3>👨💼 Resolver Performance Ranking</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Resolver Name</th>
                <th>Resolved</th>
                <th>Pending</th>
                <th>Success Rate</th>
                <th>Workload Bar</th>
              </tr>
            </thead>
            <tbody>
              {sortedResolvers.map(r => {
                const rate = r.total > 0 ? Math.round((r.resolved / r.total) * 100) : 0;
                return (
                  <tr key={r.name}>
                    <td><strong>{r.name}</strong></td>
                    <td style={{ color: 'var(--success)' }}>{r.resolved}</td>
                    <td style={{ color: 'var(--warning)' }}>{r.pending}</td>
                    <td>{rate}%</td>
                    <td>
                      <div className="mini-progress-bg">
                        <div className="mini-progress-bar" style={{ width: `${rate}%`, background: rate > 70 ? 'var(--success)' : rate > 40 ? 'var(--warning)' : 'var(--danger)' }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Common Issues */}
        <div className="dashboard-section">
          <h3>🔍 Issue Trends</h3>
          <div className="chart-list">
            {Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]).map(([cat, count]) => (
              <div key={cat} className="chart-item">
                <div className="chart-label"><span>{cat}</span><span>{count}</span></div>
                <div className="chart-bar-bg"><div className="chart-bar" style={{ width: `${(count / maxCategory) * 100}%`, background: '#8b5cf6' }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;
