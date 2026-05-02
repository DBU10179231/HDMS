import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import UISettingsPanel from './UISettingsPanel';
import './admin/AdminLayout.css';

const AppHeader = ({ title }) => {
  const { user } = useAuth();
  const { headerConfig, themeMode, updateUISettings } = useTheme();
  const [showSettings, setShowSettings] = useState(false);

  const toggleTheme = () => {
    const next = themeMode === 'Light' ? 'Dark' : 'Light';
    updateUISettings({ themeMode: next });
  };

  return (
    <header className="admin-header" style={{ justifyContent: headerConfig.logoPosition === 'Center' ? 'center' : 'space-between' }}>
      <h1 className="page-title">{title}</h1>
      
      <div className="header-right" style={{ gap: '15px' }}>
        {headerConfig.showSearch && (
          <div className="header-search-mini">
            🔍 <input type="text" placeholder="Quick search..." />
          </div>
        )}

        <div className="quick-actions">
          <button className="header-btn" onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {themeMode === 'Light' ? '🌙' : '☀️'}
          </button>
          
          {headerConfig.showNotifications && (
            <button className="header-btn" title="Notifications">
              🔔<span className="notification-dot"></span>
            </button>
          )}

          <button className="header-btn" onClick={() => setShowSettings(true)} title="UI Settings">
            ⚙️
          </button>
        </div>

        {headerConfig.showProfile && (
          <div className="header-user-profile">
            <div className="header-avatar-small">
              {user?.avatar ? (
                <img src={`/${user.avatar}`} alt="Profile" />
              ) : (
                user?.name?.charAt(0).toUpperCase()
              )}
            </div>
            <span className="header-username-text">{user?.name}</span>
          </div>
        )}
      </div>

      {showSettings && <UISettingsPanel onClose={() => setShowSettings(false)} />}
    </header>
  );
};

export default AppHeader;
