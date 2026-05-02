import React, { useState } from 'react';
import './AdminDashboard.css';

const ManageBranches = () => {
  // Static list for now as requested for "scratch"
  const [branches, setBranches] = useState([
    { id: 1, name: 'Main Branch', location: 'Addis Ababa' },
    { id: 2, name: 'Adama Branch', location: 'Adama' },
    { id: 3, name: 'Hawassa Branch', location: 'Hawassa' },
  ]);
  const [showAdd, setShowAdd] = useState(false);
  const [editBranch, setEditBranch] = useState(null);
  const [newBranch, setNewBranch] = useState({ name: '', location: '' });

  const handleAdd = () => {
    if (!newBranch.name) return;
    setBranches([...branches, { ...newBranch, id: Date.now() }]);
    setNewBranch({ name: '', location: '' });
    setShowAdd(false);
  };

  const handleUpdate = () => {
    if (!editBranch.name) return;
    setBranches(branches.map(b => b.id === editBranch.id ? editBranch : b));
    setEditBranch(null);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this branch?')) {
      setBranches(branches.filter(b => b.id !== id));
    }
  };

  return (
    <div>
      <div className="dashboard-welcome">
        <h2>Manage Branches</h2>
        <p>Configure bank branches for user assignment.</p>
      </div>

      <div className="toolbar" style={{ justifyContent: 'flex-end', marginBottom: '20px' }}>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>+ Add Branch</button>
      </div>

      <div className="dashboard-section" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Branch Name</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b, i) => (
              <tr key={b.id}>
                <td>{i + 1}</td>
                <td><strong>{b.name}</strong></td>
                <td>{b.location}</td>
                <td>
                  <button className="btn-icon" onClick={() => setEditBranch(b)} style={{ marginRight: '10px' }}>✏️</button>
                  <button className="btn-icon" onClick={() => handleDelete(b.id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(showAdd || editBranch) && (
        <div className="modal-overlay" onClick={() => { setShowAdd(false); setEditBranch(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{showAdd ? '🏦 Add New Branch' : '✏️ Edit Branch'}</h3>
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Branch Name</label>
              <input 
                type="text" 
                value={showAdd ? newBranch.name : editBranch.name} 
                onChange={(e) => showAdd ? setNewBranch({...newBranch, name: e.target.value}) : setEditBranch({...editBranch, name: e.target.value})} 
                placeholder="e.g. Mekelle Branch"
              />
            </div>
            <div className="form-group" style={{ marginTop: '15px' }}>
              <label>Location</label>
              <input 
                type="text" 
                value={showAdd ? newBranch.location : editBranch.location} 
                onChange={(e) => showAdd ? setNewBranch({...newBranch, location: e.target.value}) : setEditBranch({...editBranch, location: e.target.value})} 
                placeholder="City/Region"
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={showAdd ? handleAdd : handleUpdate}>
                {showAdd ? 'Add Branch' : 'Update Branch'}
              </button>
              <button className="btn btn-outline" onClick={() => { setShowAdd(false); setEditBranch(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageBranches;
