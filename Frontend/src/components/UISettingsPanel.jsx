import React from 'react';
import { useTheme } from '../context/ThemeContext';
import './admin/AdminDashboard.css';

const UISettingsPanel = ({ onClose }) => {
  const { 
    themeMode, brightness, primaryColor, fontSize, density, headerConfig,
    updateUISettings 
  } = useTheme();

  const colors = [
    { name: 'Finance Blue', hex: '#6366f1' },
    { name: 'Growth Green', hex: '#10b981' },
    { name: 'Alert Red', hex: '#ef4444' },
    { name: 'Modern Purple', hex: '#8b5cf6' },
    { name: 'Corporate Slate', hex: '#475569' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal settings-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '450px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3>🎨 Interface Customization</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <div className="settings-scroll-area" style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '10px' }}>
          {/* Display Mode */}
          <div className="settings-group">
            <label>🌓 Display Mode</label>
            <div className="btn-toggle-group">
              {['Light', 'Dark', 'Auto'].map(mode => (
                <button 
                  key={mode}
                  className={`btn-toggle ${themeMode === mode ? 'active' : ''}`}
                  onClick={() => updateUISettings({ themeMode: mode })}
                >
                  {mode === 'Light' ? '☀️' : mode === 'Dark' ? '🌙' : '🔁'} {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Brightness */}
          <div className="settings-group">
            <label>🎚️ Screen Brightness ({brightness}%)</label>
            <input 
              type="range" min="10" max="100" step="5"
              value={brightness}
              onChange={(e) => updateUISettings({ brightness: parseInt(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>

          {/* Accent Color */}
          <div className="settings-group">
            <label>🎨 Accent Theme Color</label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
              {colors.map(c => (
                <div 
                  key={c.hex}
                  onClick={() => updateUISettings({ primaryColor: c.hex })}
                  style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    backgroundColor: c.hex, cursor: 'pointer',
                    border: primaryColor === c.hex ? '3px solid white' : 'none',
                    boxShadow: '0 0 5px rgba(0,0,0,0.2)'
                  }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="settings-group">
            <label>🔠 Font Scale</label>
            <div className="btn-toggle-group">
              {['Small', 'Medium', 'Large'].map(size => (
                <button 
                  key={size}
                  className={`btn-toggle ${fontSize === size ? 'active' : ''}`}
                  onClick={() => updateUISettings({ fontSize: size })}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Density */}
          <div className="settings-group">
            <label>🧭 Layout Density</label>
            <div className="btn-toggle-group">
              {['Compact', 'Comfortable', 'Spacious'].map(d => (
                <button 
                  key={d}
                  className={`btn-toggle ${density === d ? 'active' : ''}`}
                  onClick={() => updateUISettings({ density: d })}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Header Config */}
          <div className="settings-group">
            <label>🖼️ Header Components</label>
            <div className="toggle-list">
              <div className="toggle-item">
                <span>Show Notifications</span>
                <button 
                  className={`toggle-btn ${headerConfig.showNotifications ? 'active' : ''}`}
                  onClick={() => updateUISettings({ headerConfig: { ...headerConfig, showNotifications: !headerConfig.showNotifications } })}
                >
                  {headerConfig.showNotifications ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="toggle-item">
                <span>Show Search Bar</span>
                <button 
                  className={`toggle-btn ${headerConfig.showSearch ? 'active' : ''}`}
                  onClick={() => updateUISettings({ headerConfig: { ...headerConfig, showSearch: !headerConfig.showSearch } })}
                >
                  {headerConfig.showSearch ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions" style={{ marginTop: '20px' }}>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
};

export default UISettingsPanel;
