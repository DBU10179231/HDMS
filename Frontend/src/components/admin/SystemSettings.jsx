import React, { useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../../config';
import './AdminDashboard.css';

const SystemSettings = () => {
  const [config, setConfig] = useState({
    slaRules: { High: 2, Medium: 24, Low: 72 },
    notificationSettings: { enableEmail: true, enableSMS: false, enableInApp: true },
    maintenanceMode: { active: false, message: '' }
  });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);

  const token = localStorage.getItem('token');
  const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { data } = await axios.get(`${API_URL}/admin/config`, axiosConfig);
        setConfig(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchConfig();
  }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleSlaChange = (priority, value) => {
    setConfig({
      ...config,
      slaRules: { ...config.slaRules, [priority]: parseInt(value) }
    });
  };

  const handleToggle = (setting) => {
    setConfig({
      ...config,
      notificationSettings: { 
        ...config.notificationSettings, 
        [setting]: !config.notificationSettings[setting] 
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/admin/config`, config, axiosConfig);
      showAlert('success', 'System configuration updated!');
    } catch (err) {
      showAlert('error', 'Failed to update configuration');
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/export/tickets`, {
        ...axiosConfig,
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'tickets_export.csv');
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      showAlert('error', 'Export failed');
    }
  };

  if (loading) return <div className="loading-spinner">Loading configuration...</div>;

  return (
    <div className="settings-page">
      <div className="dashboard-welcome">
        <h2>System Control Center ⚙️</h2>
        <p>Configure global rules, SLA timelines, and system-wide notifications.</p>
      </div>

      {alert && <div className={`alert alert-${alert.type}`}>{alert.message}</div>}

      <div className="dashboard-grid">
        <div className="settings-card">
          <h3>🕒 SLA Management (Hours)</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>🔴 High Priority SLA</label>
              <input type="number" value={config.slaRules.High} onChange={(e) => handleSlaChange('High', e.target.value)} />
            </div>
            <div className="form-group">
              <label>🟠 Medium Priority SLA</label>
              <input type="number" value={config.slaRules.Medium} onChange={(e) => handleSlaChange('Medium', e.target.value)} />
            </div>
            <div className="form-group">
              <label>🟢 Low Priority SLA</label>
              <input type="number" value={config.slaRules.Low} onChange={(e) => handleSlaChange('Low', e.target.value)} />
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleSubmit} style={{ marginTop: '20px' }}>Save SLA Rules</button>
        </div>

        <div className="settings-card">
          <h3>🔔 Notification Channels</h3>
          <div className="toggle-list">
            <div className="toggle-item">
              <span>Email Notifications</span>
              <button className={`toggle-btn ${config.notificationSettings.enableEmail ? 'active' : ''}`} onClick={() => handleToggle('enableEmail')}>
                {config.notificationSettings.enableEmail ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="toggle-item">
              <span>SMS Gateway</span>
              <button className={`toggle-btn ${config.notificationSettings.enableSMS ? 'active' : ''}`} onClick={() => handleToggle('enableSMS')}>
                {config.notificationSettings.enableSMS ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="toggle-item">
              <span>In-App Alerts</span>
              <button className={`toggle-btn ${config.notificationSettings.enableInApp ? 'active' : ''}`} onClick={() => handleToggle('enableInApp')}>
                {config.notificationSettings.enableInApp ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>

        <div className="settings-card full-width">
          <h3>🛠 System Maintenance & Data</h3>
          <div className="maintenance-box">
            <label className="toggle-internal">
              <input type="checkbox" checked={config.maintenanceMode.active} onChange={(e) => setConfig({...config, maintenanceMode: {...config.maintenanceMode, active: e.target.checked}})} />
              Enable Maintenance Mode (System-wide)
            </label>
            {config.maintenanceMode.active && (
              <textarea 
                placeholder="Message for users..." 
                value={config.maintenanceMode.message} 
                onChange={(e) => setConfig({...config, maintenanceMode: {...config.maintenanceMode, message: e.target.value}})}
              />
            )}
          </div>
          <div className="data-actions" style={{ marginTop: '20px', display: 'flex', gap: '15px' }}>
            <button className="btn btn-outline" onClick={handleExport}>📥 Export All Tickets (CSV)</button>
            <button className="btn btn-outline-danger" onClick={() => window.confirm('This will backup the current database state. Continue?')}>💾 Backup Database</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemSettings;
