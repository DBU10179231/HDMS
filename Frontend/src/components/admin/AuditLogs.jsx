import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../../config';
import './AdminDashboard.css';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data } = await axios.get(`${API_URL}/admin/logs`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchLogs();
  }, []);

  if (loading) return <div className="loading-spinner">Loading audit logs...</div>;

  return (
    <div className="audit-page">
      <div className="dashboard-welcome">
        <h2>System Audit Trails 🔍</h2>
        <p>Monitor every action taken within the HDMS ecosystem for security and compliance.</p>
      </div>

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Target</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log._id}>
                <td>
                  <div className="timestamp-cell">
                    <span className="date">{new Date(log.createdAt).toLocaleDateString()}</span>
                    <span className="time">{new Date(log.createdAt).toLocaleTimeString()}</span>
                  </div>
                </td>
                <td>
                  <div className="user-cell">
                    <strong>{log.user?.name}</strong>
                    <span className="role-tag-small">{log.user?.role}</span>
                  </div>
                </td>
                <td>
                  <span className={`action-badge ${log.action.toLowerCase()}`}>{log.action}</span>
                </td>
                <td>
                  <div className="target-cell">
                    <span className="type">{log.targetType}</span>
                    <span className="id">#{log.targetId?.slice(-6)}</span>
                  </div>
                </td>
                <td className="details-cell">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogs;
