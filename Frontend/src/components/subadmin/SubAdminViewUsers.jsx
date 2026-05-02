import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../admin/AdminDashboard.css';

const SubAdminViewUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const token = localStorage.getItem('token');
      try {
        const { data } = await axios.get(`${API_URL}/users`, { headers: { Authorization: `Bearer ${token}` } });
        setUsers(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.username?.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadge = (role) => {
    const m = { Admin: 'role-admin', SubAdmin: 'role-subadmin', Resolver: 'role-resolver', User: 'role-user' };
    return <span className={`role-badge ${m[role] || ''}`}>{role}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading...</div>;

  return (
    <div>
      <div className="dashboard-welcome"><h2>View Users</h2><p>All registered system users.</p></div>
      <div className="toolbar">
        <div className="search-box"><span className="search-icon">🔍</span><input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      </div>
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead><tr><th>#</th><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Branch</th><th>Joined</th></tr></thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u._id}><td>{i+1}</td><td><strong>{u.name}</strong></td><td><code>{u.username}</code></td><td>{u.email}</td><td>{roleBadge(u.role)}</td><td>{u.branch || '—'}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SubAdminViewUsers;
