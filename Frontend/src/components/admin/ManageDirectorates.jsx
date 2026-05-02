import React, { useState } from 'react';
import './AdminDashboard.css';

const ManageDirectorates = () => {
  const [directorates, setDirectorates] = useState([
    { id: 1, name: 'IT Directorate', head: 'John Doe' },
    { id: 2, name: 'HR Directorate', head: 'Jane Smith' },
    { id: 3, name: 'Finance Directorate', head: 'Abebe Bikila' },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [editDir, setEditDir] = useState(null);
  const [newDir, setNewDir] = useState({ name: '', head: '' });

  const handleAdd = () => {
    if (!newDir.name) return;
    setDirectorates([...directorates, { ...newDir, id: Date.now() }]);
    setNewDir({ name: '', head: '' });
    setShowAdd(false);
  };

  const handleUpdate = () => {
    if (!editDir.name) return;
    setDirectorates(directorates.map(d => d.id === editDir.id ? editDir : d));
    setEditDir(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this directorate?')) {
      setDirectorates(directorates.filter(d => d.id !== id));
    }
  };

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Manage Directorates</h2>
        <p>Configure organizational directorates.</p>
      </div>

      <div className="toolbar" style={{ justifyContent: 'flex-end', marginBottom: '20px' }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Directorate</button>
      </div>

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Directorate Name</th>
              <th>Head of Dept</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {directorates.map((d, i) => (
              <tr key={d.id}>
                <td>{i + 1}</td>
                <td><strong>{d.name}</strong></td>
                <td>{d.head}</td>
                <td>
                  <button className="btn-icon" onClick={() => setEditDir(d)} style={{ marginRight: '10px' }}>✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(d.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(showAdd || editDir) && (
        <div className="modal-overlay" onClick={() => { setShowAdd(false); setEditDir(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{showAdd ? '🏢 Add New Directorate' : '✏️ Edit Directorate'}</h3>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Directorate Name</label>
              <input 
                type="text" 
                value={showAdd ? newDir.name : editDir.name} 
                onChange={(e) => showAdd ? setNewDir({...newDir, name: e.target.value}) : setEditDir({...editDir, name: e.target.value})} 
                placeholder="e.g. Operations"
              />
            </div>
            <div className="form-group" style={{ marginTop: '15px' }}>
              <label>Head of Department</label>
              <input 
                type="text" 
                value={showAdd ? newDir.head : editDir.head} 
                onChange={(e) => showAdd ? setNewDir({...newDir, head: e.target.value}) : setEditDir({...editDir, head: e.target.value})} 
                placeholder="Name"
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={showAdd ? handleAdd : handleUpdate}>
                {showAdd ? 'Add Directorate' : 'Update Directorate'}
              </button>
              <button className="btn btn-outline" onClick={() => { setShowAdd(false); setEditDir(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageDirectorates;
