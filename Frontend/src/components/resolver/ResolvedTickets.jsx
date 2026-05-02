import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../admin/AdminDashboard.css';

const ResolvedTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const token = localStorage.getItem('token');
      try {
        const { data } = await axios.get(`${API_URL}/tickets`, { headers: { Authorization: `Bearer ${token}` } });
        setTickets(data.filter(t => t.status === 'Resolved' || t.status === 'Closed'));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <div>
      <div className="dashboard-welcome"><h2>Resolved Tickets</h2><p>Tickets you have successfully resolved.</p></div>
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {tickets.length === 0 ? <div className="empty-state">No resolved tickets yet.</div> : (
          <table className="data-table">
            <thead><tr><th>#</th><th>Title</th><th>Category</th><th>Status</th><th>Resolution</th><th>Date</th></tr></thead>
            <tbody>
              {tickets.map((t, i) => (
                <tr key={t._id}>
                  <td>{i + 1}</td><td><strong>{t.title}</strong></td><td>{t.category}</td>
                  <td><span className={`badge ${t.status === 'Resolved' ? 'badge-resolved' : 'badge-closed'}`}>{t.status}</span></td>
                  <td>{t.resolution || '—'}</td>
                  <td>{new Date(t.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ResolvedTickets;
