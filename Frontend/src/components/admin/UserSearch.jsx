import React from 'react';

const UserSearch = ({ value, onChange, placeholder = "Search users..." }) => {
  return (
    <div className="search-box" style={{ width: '100%', maxWidth: '400px' }}>
      <span className="search-icon">🔍</span>
      <input 
        type="text" 
        placeholder={placeholder} 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '8px', border: '1px solid var(--border)' }}
      />
    </div>
  );
};

export default UserSearch;
