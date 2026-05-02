import React from 'react';

const Charts = ({ data, type, title }) => {
  // Simple bar chart implementation using CSS
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <div className="chart-wrapper">
      <h4 style={{ marginBottom: '16px', fontSize: '14px', color: 'var(--text-muted)' }}>{title}</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {data.map((item, idx) => (
          <div key={idx}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span>{item.label}</span>
              <span style={{ fontWeight: 600 }}>{item.value}</span>
            </div>
            <div style={{ background: '#f1f5f9', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
              <div 
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`, 
                  height: '100%', 
                  background: item.color || 'var(--accent)',
                  transition: 'width 0.5s ease'
                }} 
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Charts;
