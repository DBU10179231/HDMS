import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import AppHeader from '../AppHeader';
import './AdminLayout.css';

const AdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: '🏠', end: true },
    { path: '/admin/manage-users', label: 'Manage Users', icon: '👥' },
    { path: '/admin/add-user', label: 'Add User', icon: '➕' },
    { path: '/admin/manage-tickets', label: 'Manage Tickets', icon: '🎫' },
    { path: '/admin/reports', label: 'Reports & Analytics', icon: '📊' },
    { path: '/admin/audit-logs', label: 'Audit Logs', icon: '🔍' },
    { path: '/admin/settings', label: 'System Control', icon: '⚙️' },
    { path: '/admin/knowledge-base', label: 'Knowledge Base', icon: '📚' },
    { path: '/admin/branches', label: 'Manage Branches', icon: '🏦' },
    { path: '/admin/directorates', label: 'Manage Directorates', icon: '🏢' },
    { path: '/admin/profile', label: 'Profile Settings', icon: '👤' },
    { path: '/admin/change-password', label: 'Change Password', icon: '🔑' },
  ];

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && (
            <div className="brand">
              <span className="brand-logo">🏦</span>
              <div>
                <div className="brand-name">AKufada</div>
                <div className="brand-sub">Helpdesk System</div>
              </div>
            </div>
          )}
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        <div className="sidebar-user">
          <div className="avatar">
            {user?.avatar ? (
              <img src={`/${user.avatar}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          {!collapsed && (
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <span>🚪</span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <AppHeader title="Admin Panel" />
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
