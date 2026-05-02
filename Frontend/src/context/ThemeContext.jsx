import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import API_URL from '../config';
import { useAuth } from './AuthContext';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const { user, updateUser } = useAuth();
  
  // Default Settings
  const [themeMode, setThemeMode] = useState('Light'); // Light, Dark, Auto
  const [brightness, setBrightness] = useState(100);
  const [primaryColor, setPrimaryColor] = useState('#6366f1');
  const [fontSize, setFontSize] = useState('Medium'); // Small, Medium, Large
  const [density, setDensity] = useState('Comfortable'); // Compact, Comfortable, Spacious
  const [headerConfig, setHeaderConfig] = useState({
    logoPosition: 'Left',
    showNotifications: true,
    showProfile: true,
    showSearch: true,
    showStatus: true
  });

  // Sync with user preferences on login
  useEffect(() => {
    if (user?.uiSettings) {
      const { uiSettings } = user;
      setThemeMode(uiSettings.themeMode || 'Light');
      setBrightness(uiSettings.brightness || 100);
      setPrimaryColor(uiSettings.primaryColor || '#6366f1');
      setFontSize(uiSettings.fontSize || 'Medium');
      setDensity(uiSettings.density || 'Comfortable');
      if (uiSettings.headerConfig) setHeaderConfig(uiSettings.headerConfig);
    }
  }, [user]);

  // Apply Theme & Variables
  useEffect(() => {
    const root = document.documentElement;
    
    // 1. Theme Mode
    let currentMode = themeMode;
    if (themeMode === 'Auto') {
      const hour = new Date().getHours();
      currentMode = (hour >= 18 || hour < 6) ? 'Dark' : 'Light';
    }
    
    if (currentMode === 'Dark') {
      root.style.setProperty('--bg', '#0f172a');
      root.style.setProperty('--card-bg', '#1e293b');
      root.style.setProperty('--text-dark', '#f8fafc');
      root.style.setProperty('--text-muted', '#94a3b8');
      root.style.setProperty('--border', '#334155');
    } else {
      root.style.setProperty('--bg', '#f0f4f8');
      root.style.setProperty('--card-bg', '#ffffff');
      root.style.setProperty('--text-dark', '#1e293b');
      root.style.setProperty('--text-muted', '#64748b');
      root.style.setProperty('--border', '#e2e8f0');
    }

    // 2. Primary Color
    root.style.setProperty('--primary', primaryColor);
    root.style.setProperty('--accent', primaryColor);

    // 3. Font Size
    const fontSizes = { Small: '13px', Medium: '15px', Large: '18px' };
    root.style.setProperty('--base-font-size', fontSizes[fontSize]);

    // 4. Density
    const densities = { Compact: '12px', Comfortable: '20px', Spacious: '32px' };
    root.style.setProperty('--section-gap', densities[density]);

  }, [themeMode, primaryColor, fontSize, density]);

  const updateUISettings = async (newSettings) => {
    try {
      // Optimistic Update
      if (newSettings.themeMode) setThemeMode(newSettings.themeMode);
      if (newSettings.brightness !== undefined) setBrightness(newSettings.brightness);
      if (newSettings.primaryColor) setPrimaryColor(newSettings.primaryColor);
      if (newSettings.fontSize) setFontSize(newSettings.fontSize);
      if (newSettings.density) setDensity(newSettings.density);
      if (newSettings.headerConfig) setHeaderConfig(newSettings.headerConfig);

      const token = localStorage.getItem('token');
      if (token) {
        const { data } = await axios.put(`${API_URL}/auth/ui-settings`, newSettings, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Update user in AuthContext to persist
        updateUser({ uiSettings: data });
      }
    } catch (err) {
      console.error('Failed to save UI settings:', err);
    }
  };

  return (
    <ThemeContext.Provider value={{ 
      themeMode, brightness, primaryColor, fontSize, density, headerConfig,
      updateUISettings 
    }}>
      {/* Brightness Overlay */}
      <div 
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'black',
          opacity: (100 - brightness) / 100,
          pointerEvents: 'none',
          zIndex: 9999,
          transition: 'opacity 0.3s ease'
        }} 
      />
      {children}
    </ThemeContext.Provider>
  );
};
