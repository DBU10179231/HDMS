import React, { useState } from 'react';
import './AdminDashboard.css';

const ManageRoles = () => {
  const [roles, setRoles] = useState([
    { id: 1, name: 'Admin', permissions: 'Full Access' },
    { id: 2, name: 'SubAdmin', permissions: 'User & Ticket Management' },
    { id: 3, name: 'Resolver', permissions: 'Resolve Assigned Tickets' },
    { id: 4, name: 'User', permissions: 'Submit & View Own Tickets' },
  ]);

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>System Roles</h2>
        <p>Overview of system access levels and permissions.</p>
      </div>

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Role Name</th>
              <th>Default Permissions</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td><strong>{r.name}</strong></td>
                <td>{r.permissions}</td>
                <td><span className="badge badge-resolved">Active</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="info-box" style={{ marginTop: '20px', padding: '16px', background: '#eff6ff', borderRadius: '8px', color: '#1e40af', fontSize: '13px' }}>
        ℹ️ Roles are currently hardcoded into the system logic for security stability.
      </div>
    </div>
  );
};

export default ManageRoles;
