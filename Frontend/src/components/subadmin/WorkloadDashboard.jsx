import React from 'react';

const WorkloadDashboard = ({ tickets = [], users = [] }) => {
  const resolvers = users.filter(u => u.role === 'Resolver');
  
  const data = resolvers.map(resolver => {
    const assignedCount = tickets.filter(t => t.assignedTo?._id === resolver._id || t.assignedTo === resolver._id).length;
    const inProgressCount = tickets.filter(t => 
      (t.assignedTo?._id === resolver._id || t.assignedTo === resolver._id) && 
      t.status === 'In Progress'
    ).length;
    
    return {
      name: resolver.name,
      total: assignedCount,
      inProgress: inProgressCount
    };
  });

  return (
    <div className="dashboard-section workload-card">
      <h3>🚀 Resolver Workload Distribution</h3>
      <div className="workload-summary" style={{ marginTop: '20px' }}>
        {data.map((d, i) => (
          <div key={i} className="resolver-stat" style={{ marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <strong>{d.name}</strong>
              <span>{d.total} tickets</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.05)', height: '8px', borderRadius: '4px' }}>
              <div style={{ 
                width: `${Math.min((d.total / 10) * 100, 100)}%`, 
                height: '100%', 
                background: 'var(--primary)', 
                borderRadius: '4px' 
              }} />
            </div>
            <small style={{ color: 'var(--text-muted)' }}>{d.inProgress} currently in progress</small>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkloadDashboard;
