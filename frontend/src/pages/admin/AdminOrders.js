import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await api.getOrders();
      setOrders(response.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Failed to fetch orders from server');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      alert('Order status updated!');
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Failed to update order status');
    }
  };

  const filteredOrders = filter === 'all'
    ? orders
    : orders.filter(order => order.status === filter);

  if (loading) return <div className="admin-page"><p>Loading orders...</p></div>;
  if (error) return <div className="admin-page"><p className="error">{error}</p></div>;

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Order Management</h1>
        <div className="admin-filters">
          <button
            className={filter === 'all' ? 'btn' : 'btn btn-outline'}
            onClick={() => setFilter('all')}
          >
            All Orders
          </button>
          <button
            className={filter === 'pending' ? 'btn' : 'btn btn-outline'}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={filter === 'completed' ? 'btn' : 'btn btn-outline'}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer Details</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.orderNumber}</strong></td>
                    <td>
                      <div>
                        {order.shippingAddress?.split(',')[0] || 'Guest'}
                        <br />
                        <small>{order.paymentMethod === 'esewa' ? '💳 eSewa' : '💰 COD'}</small>
                      </div>
                    </td>
                    <td>
                      {order.orderItems?.map((item, idx) => (
                        <div key={idx}>
                          {item.quantity}x {item.productName}
                        </div>
                      ))}
                    </td>
                    <td>${order.totalAmount?.toFixed(2)}</td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className={`status-select status-${order.status}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn-view" onClick={() => alert(`Address: ${order.shippingAddress}`)}>
                        👁️ View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;

