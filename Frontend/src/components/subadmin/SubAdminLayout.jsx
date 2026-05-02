import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import AppHeader from '../AppHeader';
import '../admin/AdminLayout.css';

const SubAdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { path: '/subadmin', label: 'Dashboard', icon: '🏠', end: true },
    { path: '/subadmin/manage-tickets', label: 'Manage Tickets', icon: '🎫' },
    { path: '/subadmin/users', label: 'View Users', icon: '👥' },
    { path: '/subadmin/profile', label: 'Profile Settings', icon: '👤' },
    { path: '/subadmin/change-password', label: 'Change Password', icon: '🔑' },
  ];

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!collapsed && (
            <div className="brand">
              <span className="brand-logo">🏦</span>
              <div><div className="brand-name">AKufada</div><div className="brand-sub">SubAdmin Panel</div></div>
            </div>
          )}
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>{collapsed ? '▶' : '◀'}</button>
        </div>
        <div className="sidebar-user">
          <div className="avatar">
            {user?.avatar ? (
              <img src={`/${user.avatar}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user?.name?.charAt(0).toUpperCase()
            )}
          </div>
          {!collapsed && <div className="user-info"><div className="user-name">{user?.name}</div><div className="user-role">{user?.role}</div></div>}
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span className="nav-label">{item.label}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}><span>🚪</span>{!collapsed && <span>Logout</span>}</button>
        </div>
      </aside>
      <main className="admin-main">
        <AppHeader title="SubAdmin Panel" />
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  );
};

export default SubAdminLayout;
