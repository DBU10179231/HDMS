import API_URL from '../../config';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminDashboard.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [alert, setAlert] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', username: '', email: '', role: '', branch: '', directorate: '' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/users`, config);
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 3000);
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.username?.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    return matchSearch && matchRole;
  });

  const handleEdit = (user) => {
    setEditForm({
      name: user.name,
      username: user.username || '',
      email: user.email,
      role: user.role,
      branch: user.branch || '',
      directorate: user.directorate || '',
    });
    setEditModal(user);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/users/${editModal._id}`, editForm, config);
      showAlert('success', 'User updated successfully');
      setEditModal(null);
      fetchUsers();
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to update user');
    }
  };

  const handleStatusToggle = async (user, action) => {
    try {
      const url = `${API_URL}/admin/users/${user._id}/${action}`;
      await axios.put(url, {}, config);
      showAlert('success', `User ${action === 'suspend' ? 'suspended' : 'activated'} successfully`);
      fetchUsers();
    } catch (err) {
      showAlert('error', `Failed to ${action} user`);
    }
  };

  const handleDelete = async (user) => {
    if (user._id === JSON.parse(localStorage.getItem('user'))?._id) {
      showAlert('error', 'You cannot delete your own admin account');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${user.name}? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_URL}/users/${user._id}`, config);
      showAlert('success', 'User deleted successfully');
      fetchUsers();
    } catch (err) {
      showAlert('error', err.response?.data?.message || 'Failed to delete user');
    }
  };

  const roleBadge = (role) => {
    const map = { Admin: 'role-admin', SubAdmin: 'role-subadmin', Resolver: 'role-resolver', User: 'role-user' };
    return <span className={`role-badge ${map[role] || ''}`}>{role}</span>;
  };

  if (loading) return <div className="loading-spinner">Loading users...</div>;

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Manage Users</h2>
        <p>View, edit, and manage all system users.</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="filter-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="SubAdmin">SubAdmin</option>
            <option value="Resolver">Resolver</option>
            <option value="User">User</option>
          </select>
        </div>
        <div>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Showing {filteredUsers.length} of {users.length} users
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredUsers.length === 0 ? (
          <div className="empty-state">No users found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Branch</th>
                <th>Directorate</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u, idx) => (
                <tr key={u._id}>
                  <td>{idx + 1}</td>
                  <td><strong>{u.name}</strong></td>
                  <td><code>{u.username}</code></td>
                  <td>{u.email}</td>
                  <td>{roleBadge(u.role)}</td>
                  <td>
                    <span className={`status-badge ${u.status?.toLowerCase() || 'active'}`}>
                      {u.status || 'Active'}
                    </span>
                  </td>
                  <td>{u.branch || '—'}</td>
                  <td>{u.directorate || '—'}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn-icon edit" title="Edit" onClick={() => handleEdit(u)}>✏️</button>
                      {u.status === 'Suspended' ? (
                        <button className="btn-icon activate" title="Activate" onClick={() => handleStatusToggle(u, 'activate')}>🔓</button>
                      ) : (
                        <button className="btn-icon suspend" title="Suspend" onClick={() => handleStatusToggle(u, 'suspend')}>🔒</button>
                      )}
                      <button className="btn-icon delete" title="Delete" onClick={() => handleDelete(u)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modal */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>✏️ Edit User</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input type="text" value={editForm.username} onChange={(e) => setEditForm({ ...editForm, username: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                    <option value="SubAdmin">SubAdmin</option>
                    <option value="Resolver">Resolver</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Branch</label>
                  <input type="text" value={editForm.branch} onChange={(e) => setEditForm({ ...editForm, branch: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Directorate</label>
                  <input type="text" value={editForm.directorate} onChange={(e) => setEditForm({ ...editForm, directorate: e.target.value })} />
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-outline" onClick={() => setEditModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}


    </div>
  );
};

export default ManageUsers;
