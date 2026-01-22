import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'pending'
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.getAllUsers();
      setUsers(response.data);
    } catch (err) {
      console.error('Error loading users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.updateUserStatus(id, status);
      await loadUsers();
      alert(`User status updated to ${status}`);
      setSelectedUser(null);
    } catch (err) {
      console.error('Error updating user status:', err);
      alert('Failed to update status');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === 'pending') {
      return matchesSearch && user.role === 'delivery' && user.accountStatus === 'PENDING';
    }
    return matchesSearch;
  });

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    role: 'customer'
  });

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await api.deleteUser(id);
        setUsers(users.filter(user => user.id !== id));
        alert('User deleted successfully');
      } catch (err) {
        console.error('Error deleting user:', err);
        alert('Failed to delete user');
      }
    }
  };

  const openEditModal = (user) => {
    setEditFormData({
      id: user.id,
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      role: user.role || 'customer'
    });
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.updateUser(editFormData.id, editFormData);
      await loadUsers();
      setIsEditModalOpen(false);
      alert('User updated successfully');
    } catch (err) {
      console.error('Error updating user:', err);
      alert('Failed to update user');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header" style={{ marginBottom: '1rem' }}>
        <h1>User Management</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="admin-search-input"
          />
        </div>
      </div>

      <div className="admin-tabs" style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
        <button
          className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('all')}
          style={{ padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', background: activeTab === 'all' ? '#2196F3' : '#fff', color: activeTab === 'all' ? '#fff' : '#333', border: '1px solid #2196F3' }}
        >
          All Users
        </button>
        <button
          className={`btn ${activeTab === 'pending' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('pending')}
          style={{ padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', background: activeTab === 'pending' ? '#FF9800' : '#fff', color: activeTab === 'pending' ? '#fff' : '#333', border: '1px solid #FF9800' }}
        >
          Pending Verification ({users.filter(u => u.role === 'delivery' && u.accountStatus === 'PENDING').length})
        </button>
      </div>

      {error && (
        <div className="error-message" style={{ margin: '1rem 0', padding: '1rem', background: '#fee', color: '#c33', borderRadius: '4px' }}>
          {error}
        </div>
      )}

      <div className="admin-card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
            Loading users...
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, index) => (
                    <tr key={user.id}>
                      <td>{index + 1}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span className="badge">{user.role || 'customer'}</span>
                          {user.accountStatus && (
                            <span style={{
                              fontSize: '0.75rem',
                              padding: '2px 6px',
                              borderRadius: '10px',
                              background: user.accountStatus === 'APPROVED' ? '#e8f5e9' : user.accountStatus === 'REJECTED' ? '#ffebee' : '#fff3e0',
                              color: user.accountStatus === 'APPROVED' ? '#2e7d32' : user.accountStatus === 'REJECTED' ? '#c62828' : '#ef6c00',
                              textAlign: 'center'
                            }}>
                              {user.accountStatus}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <div className="admin-action-buttons" style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            className="btn-view"
                            onClick={() => setSelectedUser(user)}
                            title="View Details"
                          >
                            👁️
                          </button>
                          <button
                            onClick={() => openEditModal(user)}
                            style={{ background: '#FF9800', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}
                            title="Edit User"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            style={{ background: '#F44336', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}
                            title="Delete User"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1001
        }}>
          <div style={{
            background: '#fff', padding: '2rem', borderRadius: '8px', maxWidth: '500px', width: '90%',
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Edit User</h2>
            <form onSubmit={handleEditSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Name</label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Email</label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Phone</label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Address</label>
                <input
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Role</label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd' }}
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                  <option value="delivery">Delivery</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="btn-outline"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.5rem 1rem', background: '#2196F3', color: 'white', border: 'none', borderRadius: '4px' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Details Modal (View Only) */}
      {selectedUser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#fff', padding: '2rem', borderRadius: '8px', maxWidth: '500px', width: '90%',
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            <h2 style={{ marginBottom: '1rem' }}>User Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <strong>Name:</strong> <span>{selectedUser.name}</span>
              <strong>Email:</strong> <span>{selectedUser.email}</span>
              <strong>Phone:</strong> <span>{selectedUser.phone || 'N/A'}</span>
              <strong>Address:</strong> <span>{selectedUser.address || 'N/A'}</span>
              <strong>Role:</strong> <span>{selectedUser.role}</span>
              <strong>Status:</strong> <strong>{selectedUser.accountStatus}</strong>
              <strong>Joined:</strong> <span>{selectedUser.createdAt ? new Date(selectedUser.createdAt).toLocaleString() : 'N/A'}</span>
            </div>

            {selectedUser.role === 'delivery' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ marginBottom: '0.5rem' }}><strong>ID / License Photo:</strong></p>
                <img
                  src={`http://localhost:8080/api/users/${selectedUser.id}/id-image`}
                  alt="Delivery ID"
                  style={{ width: '100%', borderRadius: '4px', border: '1px solid #ddd' }}
                  onError={(e) => {
                    // Fallback to the URL if BLOB is not yet populated
                    if (selectedUser.idImageUrl) {
                      e.target.src = `http://localhost:8080${selectedUser.idImageUrl}`;
                    } else {
                      e.target.src = 'https://via.placeholder.com/300?text=Image+Not+Found';
                    }
                  }}
                />
              </div>
            )}

            <div style={{ borderTop: '1px solid #eee', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button
                className="btn-outline"
                onClick={() => setSelectedUser(null)}
                style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}
              >
                Close
              </button>
              {selectedUser.accountStatus === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate(selectedUser.id, 'REJECTED')}
                    style={{ background: '#F44336', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(selectedUser.id, 'APPROVED')}
                    style={{ background: '#4CAF50', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;

