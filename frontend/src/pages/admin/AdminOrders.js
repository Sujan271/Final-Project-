import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const [users, setUsers] = useState({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [ordersRes, usersRes] = await Promise.all([
                api.getOrders(),
                api.getAllUsers()
            ]);

            // Create user map for easy lookup
            const userMap = {};
            if (usersRes.data) {
                usersRes.data.forEach(u => {
                    userMap[u.id] = u;
                });
            }
            setUsers(userMap);
            setOrders(ordersRes.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            setLoading(false);
        } catch (error) {
            console.error('Error loading data:', error);
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await api.updateOrderStatus(orderId, newStatus);
            // Refresh just the orders, users likely haven't changed
            const response = await api.getOrders();
            setOrders(response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getOrderUser = (order) => {
        if (order.user) return order.user; // If populated
        if (order.userId && users[order.userId]) return users[order.userId];
        return { name: 'Unknown User', email: '' }; // Fallback
    };

    const filteredOrders = orders.filter(order => {
        const user = getOrderUser(order);
        const matchesFilter = filter === 'all' || order.status === filter;
        const matchesSearch =
            order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()));

        return matchesFilter && matchesSearch;
    });

    if (loading) return <div style={{ padding: '2rem' }}>Loading orders...</div>;

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>Order Management</h1>
                <div className="admin-filters">
                    <input
                        type="text"
                        placeholder="Search by Order # or Email"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="admin-search-input"
                    />
                    <div className="filter-buttons" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {['all', 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`btn-filter ${filter === status ? 'active' : ''}`}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '20px',
                                    border: '1px solid #ddd',
                                    background: filter === status ? '#fd7e14' : 'white',
                                    color: filter === status ? 'white' : '#666',
                                    cursor: 'pointer',
                                    textTransform: 'capitalize'
                                }}
                            >
                                {status.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Next Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredOrders.map(order => {
                            const getNextStatus = (current) => {
                                const flow = {
                                    'pending': 'confirmed',
                                    'confirmed': 'preparing',
                                    'preparing': 'ready',
                                    // 'ready': 'delivered' -> Removed: Delivery guy handles this
                                };
                                return flow[current];
                            };

                            const nextStatus = getNextStatus(order.status);

                            const user = getOrderUser(order);
                            return (
                                <tr key={order.id}>
                                    <td>{order.orderNumber}</td>
                                    <td>
                                        <div>{user.name}</div>
                                        <small>{user.email}</small>
                                    </td>
                                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td>Rs. {order.totalAmount.toFixed(2)}</td>
                                    <td>
                                        <span className={`status-badge status-${order.status}`} style={{
                                            padding: '4px 10px',
                                            borderRadius: '12px',
                                            background: '#eee',
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase',
                                            fontSize: '0.8rem',
                                            color: ['cancelled', 'delivered'].includes(order.status) ? (order.status === 'cancelled' ? 'red' : 'green') : '#333'
                                        }}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td>
                                        {order.status === 'pending' ? (
                                            <button
                                                onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                                                style={{
                                                    padding: '0.5rem 1.5rem',
                                                    background: '#28a745',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '50px',
                                                    cursor: 'pointer',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                Accept
                                            </button>
                                        ) : nextStatus ? (
                                            <button
                                                onClick={() => handleStatusUpdate(order.id, nextStatus)}
                                                style={{
                                                    padding: '0.5rem 1.5rem',
                                                    background: '#fd7e14',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '50px',
                                                    cursor: 'pointer',
                                                    fontWeight: 'bold'
                                                }}
                                            >
                                                Done
                                            </button>
                                        ) : (
                                            <span style={{ color: '#999', fontStyle: 'italic', fontSize: '0.9rem' }}>
                                                {order.status === 'ready' ? 'Waiting for Delivery' :
                                                    order.status === 'cancelled' ? 'Cancelled' :
                                                        order.status === 'delivered' ? 'Completed' : 'No Action'}
                                            </span>
                                        )}
                                        {/* Optional Cancel for active orders */}
                                        {['pending', 'confirmed', 'preparing'].includes(order.status) && (
                                            <button
                                                onClick={() => {
                                                    if (window.confirm('Cancel this order?')) handleStatusUpdate(order.id, 'cancelled');
                                                }}
                                                style={{
                                                    marginLeft: '10px',
                                                    padding: '0.5rem',
                                                    background: 'none',
                                                    color: '#e74c3c',
                                                    border: '1px solid #e74c3c',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem'
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminOrders;
