import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Delivery Icon
const deliveryVanIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/754/754848.png', // Van icon
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
});

// Custom Store Icon
const storeIcon = L.icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/610/610365.png', // Store icon
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
});

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [deliveryLocations, setDeliveryLocations] = useState({}); // { orderId: { lat, lng } }

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            setUser(currentUser);
            loadOrders(currentUser.id);
        } else {
            window.location.href = '/login';
        }

        // Poll for delivery locations every 10 seconds
        const interval = setInterval(() => {
            if (currentUser) {
                updateDeliveryLocations(currentUser.id);
            }
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const loadOrders = async (userId) => {
        try {
            setLoading(true);
            const response = await api.getOrders(userId);
            // Sort by date desc
            const sorted = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setOrders(sorted);

            // Initial location fetch for active orders
            fetchLocationsForOrders(sorted);
        } catch (err) {
            console.error('Failed to load orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const updateDeliveryLocations = async (userId) => {
        try {
            const response = await api.getOrders(userId);
            const activeOrders = response.data.filter(o => o.status === 'picked_up' && o.assignedTo);
            fetchLocationsForOrders(activeOrders);
        } catch (err) {
            console.error("Error polling orders", err);
        }
    };

    const fetchLocationsForOrders = async (orderList) => {
        const locations = { ...deliveryLocations };
        let changed = false;

        for (const order of orderList) {
            if (order.status === 'picked_up' && order.assignedTo) {
                try {
                    const res = await api.getUser(order.assignedTo);
                    const deliveryUser = res.data;
                    if (deliveryUser.latitude && deliveryUser.longitude) {
                        locations[order.id] = {
                            lat: deliveryUser.latitude,
                            lng: deliveryUser.longitude,
                            name: deliveryUser.name
                        };
                        changed = true;
                    }
                } catch (e) {
                    console.error(`Failed to fetch location for driver ${order.assignedTo}`, e);
                }
            }
        }

        if (changed) {
            setDeliveryLocations(locations);
        }
    };

    const handleCancelOrder = async (orderContent) => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return;

        try {
            await api.cancelOrder(orderContent.id);
            alert('Order cancelled successfully');
            loadOrders(user.id);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to cancel order');
        }
    };

    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const toggleExpand = (orderId) => {
        setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
    };

    // Filter Logic
    const activeOrders = orders.filter(o => ['pending', 'confirmed', 'preparing', 'ready', 'picked_up'].includes(o.status));
    const pastOrders = orders.filter(o => ['delivered', 'cancelled'].includes(o.status));

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading your orders...</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <h1 style={{ marginBottom: '2rem', color: '#2c3e50' }}>My Orders</h1>

            {/* Active Orders Section */}
            <div style={{ marginBottom: '4rem' }}>
                <h2 style={{ color: '#fd7e14', borderBottom: '2px solid #fd7e14', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                    Active Orders
                </h2>
                {activeOrders.length === 0 ? (
                    <p style={{ color: '#666', fontStyle: 'italic' }}>No active orders at the moment.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {activeOrders.map(order =>
                            <OrderCard
                                key={order.id}
                                order={order}
                                isExpanded={expandedOrderId === order.id}
                                toggleExpand={toggleExpand}
                                handleCancelOrder={handleCancelOrder}
                                deliveryLocations={deliveryLocations}
                            />
                        )}
                    </div>
                )}
            </div>

            {/* Past Orders Section */}
            <div>
                <h2 style={{ color: '#2c3e50', borderBottom: '2px solid #eee', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                    Past Orders
                </h2>
                {pastOrders.length === 0 ? (
                    <p style={{ color: '#666', fontStyle: 'italic' }}>No past orders found.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {pastOrders.map(order =>
                            <OrderCard
                                key={order.id}
                                order={order}
                                isExpanded={expandedOrderId === order.id}
                                toggleExpand={toggleExpand}
                                handleCancelOrder={handleCancelOrder}
                                deliveryLocations={deliveryLocations}
                            />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const OrderCard = ({ order, isExpanded, toggleExpand, handleCancelOrder, deliveryLocations }) => {
    return (
        <div
            className="order-card"
            onClick={() => toggleExpand(order.id)}
            style={{
                border: '1px solid #eee',
                borderRadius: '12px',
                padding: '1.5rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                cursor: 'pointer',
                background: 'white',
                transition: 'transform 0.2s'
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <h3 style={{ margin: 0, color: '#2c3e50' }}>Order #{order.orderNumber}</h3>
                        {!isExpanded && <span style={{ fontSize: '0.8rem', color: '#666' }}>(Click to view details)</span>}
                    </div>
                    <small style={{ color: '#999' }}>{new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}</small>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span className={`status-badge status-${order.status.toLowerCase()}`} style={{
                        padding: '6px 12px', borderRadius: '20px', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.8rem',
                        backgroundColor: getStatusColor(order.status).bg, color: getStatusColor(order.status).text
                    }}>
                        {order.status.replace('_', ' ')}
                    </span>
                    {(order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                            onClick={(e) => { e.stopPropagation(); handleCancelOrder(order); }}
                            style={{
                                padding: '6px 12px', borderRadius: '8px', border: '1px solid #fa5252',
                                color: '#fa5252', background: 'white', cursor: 'pointer', fontSize: '0.85rem'
                            }}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </div>

            <div style={{ borderTop: '1px solid #eee', borderBottom: '1px solid #eee', padding: '1rem 0', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                    <span>Total Amount</span>
                    <span style={{ color: '#fd7e14' }}>Rs. {order.totalAmount.toFixed(2)}</span>
                </div>
            </div>

            {isExpanded && (
                <div onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }}>
                    {/* Order Items Detail */}
                    <div style={{ marginBottom: '1.5rem', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                        <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9rem', color: '#666' }}>Items</h4>
                        {order.orderItems.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                                <span>{item.quantity}x {item.productName}</span>
                                <span>Rs. {item.totalPrice.toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    {/* Timeline */}
                    <OrderTimeline currentStatus={order.status} />

                    {/* Live Tracking Map for Picked Up Orders */}
                    {order.status === 'picked_up' && (
                        <div style={{ marginTop: '2.5rem', border: '2px solid #fd7e14', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 8px 25px rgba(253, 126, 20, 0.1)' }}>
                            <div style={{ background: '#fd7e14', padding: '1rem 1.5rem', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '1.2rem' }}>🚚</span>
                                    <h4 style={{ margin: 0, fontWeight: '700' }}>Live Delivery Tracking</h4>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.2)', padding: '5px 12px', borderRadius: '50px', fontSize: '0.8rem' }}>
                                    <span style={{ width: '8px', height: '8px', background: '#fff', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></span>
                                    LIVE
                                </div>
                            </div>
                            <div style={{ padding: '1.5rem', background: '#fff' }}>
                                <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '35px', height: '35px', background: '#fff3e0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>👤</div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: '#999', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Delivery Hero</div>
                                        <div style={{ fontWeight: '700', color: '#333' }}>{deliveryLocations[order.id]?.name || 'On the way...'}</div>
                                    </div>
                                </div>

                                <style>{`
                                    @keyframes pulse {
                                        0% { opacity: 1; transform: scale(1); }
                                        50% { opacity: 0.5; transform: scale(1.2); }
                                        100% { opacity: 1; transform: scale(1); }
                                    }
                                `}</style>

                                <div style={{ height: '350px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #eee' }}>
                                    {deliveryLocations[order.id] ? (
                                        <MapContainer
                                            center={[deliveryLocations[order.id].lat, deliveryLocations[order.id].lng]}
                                            zoom={14}
                                            style={{ height: '100%', width: '100%' }}
                                        >
                                            <TileLayer
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                            />
                                            {/* Store / Pickup Point */}
                                            <Marker position={[27.7667, 85.3667]} icon={storeIcon}>
                                                <Popup><strong>The Pet Store</strong><br />Pickup Point</Popup>
                                            </Marker>

                                            {/* Delivery Van */}
                                            <Marker
                                                position={[deliveryLocations[order.id].lat, deliveryLocations[order.id].lng]}
                                                icon={deliveryVanIcon}
                                            >
                                                <Popup>
                                                    <strong>{deliveryLocations[order.id].name}</strong> is here!
                                                </Popup>
                                            </Marker>
                                        </MapContainer>
                                    ) : (
                                        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#999', background: '#fcfcfc', gap: '1rem' }}>
                                            <div style={{ fontSize: '3rem', animation: 'pulse 2s infinite' }}>🛰️</div>
                                            <div style={{ fontWeight: '600' }}>Establishing connection to delivery GPS...</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Static Map/Message for delivered */}
                    {order.status === 'delivered' && (
                        <div style={{ padding: '10px', backgroundColor: '#f0fff4', color: '#2b8a3e', borderRadius: '8px', marginTop: '1rem', fontSize: '0.9rem' }}>
                            🎉 This order was delivered on {new Date(order.updatedAt).toLocaleDateString()}.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const OrderTimeline = ({ currentStatus }) => {
    const steps = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivered'];
    const labels = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'On the Way', 'Delivered'];

    // Determine active step index
    let activeIndex = steps.indexOf(currentStatus);
    if (currentStatus === 'cancelled') activeIndex = -1; // Or handle differently

    return (
        <div className={`timeline-container ${currentStatus === 'cancelled' ? 'cancelled-timeline' : ''}`}>
            {steps.map((step, index) => {
                const isActive = index === activeIndex;
                const isCompleted = index < activeIndex;

                return (
                    <div key={step} className={`timeline-step ${isActive ? 'active-step' : ''} ${isCompleted ? 'completed-step' : ''}`}>
                        <div className="step-icon"></div>
                        <span className="step-label">{labels[index]}</span>
                    </div>
                );
            })}
        </div>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'pending': return { bg: '#fff4e6', text: '#fd7e14' };
        case 'confirmed': return { bg: '#e7f5ff', text: '#228be6' };
        case 'preparing': return { bg: '#f3f0ff', text: '#7950f2' };
        case 'ready': return { bg: '#e3fafc', text: '#0c8599' };
        case 'picked_up': return { bg: '#e7f5ff', text: '#228be6' };
        case 'delivered': return { bg: '#ebfbee', text: '#40c057' };
        case 'cancelled': return { bg: '#fff5f5', text: '#fa5252' };
        default: return { bg: '#f8f9fa', text: '#495057' };
    }
}

export default OrderHistory;
