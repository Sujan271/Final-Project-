import React, { useState, useEffect } from 'react';
import api from '../../services/api';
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

const DeliveryDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('ready'); // ready, picked_up, delivered
    const [user, setUser] = useState(null);
    const [simulatedLoc, setSimulatedLoc] = useState({ lat: 27.7667, lng: 85.3667 });
    const [destination] = useState({ lat: 27.7172, lng: 85.3240 });

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser && currentUser.role === 'delivery') {
            setUser(currentUser);
            loadOrders(currentUser.id);
        } else {
            window.location.href = '/login';
        }
    }, []);

    const loadOrders = async (userId) => {
        try {
            setLoading(true);
            const response = await api.getAssignedOrders(userId);
            // Sort orders: Latest first
            const sortedOrders = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setOrders(sortedOrders);
        } catch (err) {
            console.error('Failed to load orders:', err);
        } finally {
            setLoading(false);
        }
    };

    // Simulate smoother movement
    useEffect(() => {
        if (!user || user.role !== 'delivery') return;

        const interval = setInterval(async () => {
            const hasActiveDeliveries = orders.some(o => o.status === 'picked_up');
            if (hasActiveDeliveries) {
                setSimulatedLoc(prev => {
                    const nextLat = prev.lat + (destination.lat - prev.lat) * 0.05 + (Math.random() - 0.5) * 0.001;
                    const nextLng = prev.lng + (destination.lng - prev.lng) * 0.05 + (Math.random() - 0.5) * 0.001;
                    api.updateUserLocation(user.id, nextLat, nextLng).catch(e => { });
                    return { lat: nextLat, lng: nextLng };
                });
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [user, orders, destination]);

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            const order = orders.find(o => o.id === orderId);
            if (newStatus === 'picked_up' && !order.assignedTo) {
                await api.assignOrderToDelivery(orderId, user.id);
            }
            await api.updateOrderStatus(orderId, newStatus);
            loadOrders(user.id);
        } catch (err) {
            alert('Failed to update status');
        }
    };

    if (loading) return (
        <div style={{ background: 'linear-gradient(135deg, #fffcf5 0%, #fff8f0 100%)', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: "'Outfit', sans-serif" }}>
            <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', animation: 'spin 2s linear infinite' }}>📦</div>
                <h2 style={{ color: '#fd7e14', marginTop: '1rem', fontWeight: '700' }}>Preparing Dashboard...</h2>
                <style>{`@keyframes spin { 0% { transform: scale(1); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }`}</style>
            </div>
        </div>
    );

    const filteredOrders = orders.filter(o => {
        if (activeTab === 'ready') return o.status === 'ready';
        if (activeTab === 'picked_up') return o.status === 'picked_up';
        if (activeTab === 'delivered') return o.status === 'delivered';
        return false;
    });

    const activeCount = orders.filter(o => o.status === 'picked_up').length;
    const readyCount = orders.filter(o => o.status === 'ready').length;
    const deliveredCount = orders.filter(o => o.status === 'delivered').length;

    return (
        <div style={{
            background: 'linear-gradient(135deg, #fffcf5 0%, #fff8f0 100%)',
            minHeight: '100vh',
            padding: '2rem 5%',
            fontFamily: "'Outfit', sans-serif",
            color: '#2d3436'
        }}>
            {/* Header / Glassmorphism */}
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '3rem',
                padding: '1.5rem 2rem',
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(12px)',
                borderRadius: '30px',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.03)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, #fd7e14 0%, #ff922b 100%)',
                        padding: '14px',
                        borderRadius: '20px',
                        color: 'white',
                        boxShadow: '0 8px 20px rgba(253, 126, 20, 0.3)'
                    }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                    </div>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' }}>Delivery Pro</h1>
                        <p style={{ margin: 0, color: '#636e72', fontSize: '0.95rem', fontWeight: '500' }}>Welcome, <span style={{ color: '#fd7e14', fontWeight: '700' }}>{user?.name}</span></p>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'right', display: 'none' }}> {/* Responsive hide */}
                        <div style={{ fontWeight: '700', fontSize: '1rem' }}>{user?.name}</div>
                        <div style={{ color: '#fd7e14', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' }}>Delivery Specialist</div>
                    </div>
                    <div style={{
                        background: '#fff',
                        padding: '4px',
                        borderRadius: '50px',
                        border: '2px solid #fd7e14',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        paddingRight: '1rem'
                    }}>
                        <div style={{
                            backgroundColor: '#fd7e14',
                            width: '42px',
                            height: '42px',
                            borderRadius: '50%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            fontWeight: '800',
                            color: 'white',
                            fontSize: '1.2rem'
                        }}>
                            {user?.name?.[0].toUpperCase()}
                        </div>
                        <div style={{ fontWeight: '700', color: '#111' }}>ID: #7742</div>
                    </div>
                </div>
            </header>

            {/* Performance Bar */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '2rem',
                marginBottom: '3rem'
            }}>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '2rem', background: '#fff4e6', width: '60px', height: '60px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>
                    <div>
                        <div style={{ fontSize: '0.85rem', color: '#636e72', fontWeight: '600' }}>Ready for Hub</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{readyCount}</div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '2rem', background: '#e7f5ff', width: '60px', height: '60px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🚚</div>
                    <div>
                        <div style={{ fontSize: '0.85rem', color: '#636e72', fontWeight: '600' }}>Active Routes</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{activeCount}</div>
                    </div>
                </div>
                <div style={{ background: 'white', padding: '1.5rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '2rem', background: '#ebfbee', width: '60px', height: '60px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏆</div>
                    <div>
                        <div style={{ fontSize: '0.85rem', color: '#636e72', fontWeight: '600' }}>Daily Success</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{deliveredCount}</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '2.5rem', alignItems: 'start' }}>
                {/* Main Content Area */}
                <div style={{ background: 'white', borderRadius: '40px', padding: '2.5rem', boxShadow: '0 20px 60px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                        {/* Custom Animated Tabs */}
                        <div style={{
                            display: 'flex',
                            background: '#f8f9fa',
                            padding: '6px',
                            borderRadius: '20px',
                            gap: '5px'
                        }}>
                            {['ready', 'picked_up', 'delivered'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    style={{
                                        padding: '12px 24px',
                                        borderRadius: '16px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '0.95rem',
                                        fontWeight: '700',
                                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                        background: activeTab === tab ? '#fd7e14' : 'transparent',
                                        color: activeTab === tab ? 'white' : '#636e72',
                                        boxShadow: activeTab === tab ? '0 8px 20px rgba(253, 126, 20, 0.2)' : 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                >
                                    {tab === 'ready' && '📦 Hub'}
                                    {tab === 'picked_up' && '🚚 active'}
                                    {tab === 'delivered' && '✅ Done'}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => loadOrders(user.id)}
                            style={{
                                padding: '12px 20px',
                                borderRadius: '16px',
                                border: '2px solid #fd7e14',
                                color: '#fd7e14',
                                background: 'transparent',
                                cursor: 'pointer',
                                fontWeight: '700',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                transition: '0.3s'
                            }}
                            onMouseOver={(e) => { e.currentTarget.style.background = '#fd7e14'; e.currentTarget.style.color = 'white'; }}
                            onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#fd7e14'; }}
                        >
                            <span style={{ fontSize: '1.2rem' }}>🔄</span> Refresh
                        </button>
                    </div>

                    <div style={{ display: 'grid', gap: '1.5rem' }}>
                        {filteredOrders.length > 0 ? filteredOrders.map(order => (
                            <div key={order.id} style={{
                                padding: '2rem',
                                borderRadius: '30px',
                                background: '#fdfdfd',
                                border: '1px solid #f1f2f6',
                                transition: 'all 0.3s ease',
                                position: 'relative',
                                overflow: 'hidden'
                            }} className="order-card-hover">
                                <style>{`
                                    .order-card-hover:hover {
                                        transform: translateY(-5px);
                                        box-shadow: 0 15px 45px rgba(0,0,0,0.06);
                                        border-color: #fd7e1433;
                                    }
                                `}</style>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#fd7e14', fontWeight: '800', textTransform: 'uppercase', marginBottom: '4px' }}>Order Identifier</div>
                                        <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#111' }}>#{order.orderNumber}</div>
                                    </div>
                                    <div style={{
                                        padding: '8px 18px',
                                        borderRadius: '50px',
                                        fontWeight: '800',
                                        fontSize: '0.75rem',
                                        background: activeTab === 'ready' ? '#fff4e6' : activeTab === 'picked_up' ? '#e7f5ff' : '#ebfbee',
                                        color: activeTab === 'ready' ? '#fd7e14' : activeTab === 'picked_up' ? '#228be6' : '#40c057',
                                        border: '1px solid currentColor'
                                    }}>
                                        ● {order.status.toUpperCase().replace('_', ' ')}
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <div style={{ fontSize: '1.5rem' }}>📍</div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#999', fontWeight: '700', textTransform: 'uppercase' }}>Delivery Address</div>
                                            <div style={{ fontSize: '0.95rem', fontWeight: '600', color: '#444', marginTop: '4px' }}>{order.shippingAddress}</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px' }}>
                                        <div style={{ fontSize: '1.5rem' }}>🏦</div>
                                        <div>
                                            <div style={{ fontSize: '0.75rem', color: '#999', fontWeight: '700', textTransform: 'uppercase' }}>Settlement</div>
                                            <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fd7e14', marginTop: '2px' }}>Rs. {order.totalAmount.toFixed(2)}</div>
                                            <div style={{ fontSize: '0.7rem', color: '#747d8c', fontWeight: '700' }}>{order.paymentMethod === 'cash_on_delivery' ? 'CASH ON DELIVERY' : 'PREPAID'}</div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '12px' }}>
                                    {activeTab === 'ready' && (
                                        <button
                                            onClick={() => handleUpdateStatus(order.id, 'picked_up')}
                                            style={{
                                                flex: 1,
                                                padding: '16px',
                                                borderRadius: '18px',
                                                border: 'none',
                                                background: 'linear-gradient(135deg, #fd7e14 0%, #ff922b 100%)',
                                                color: 'white',
                                                fontWeight: '800',
                                                cursor: 'pointer',
                                                boxShadow: '0 10px 25px rgba(253, 126, 20, 0.2)',
                                                transition: '0.3s'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            Begin Delivery
                                        </button>
                                    )}
                                    {activeTab === 'picked_up' && (
                                        <button
                                            onClick={() => handleUpdateStatus(order.id, 'delivered')}
                                            style={{
                                                flex: 1,
                                                padding: '16px',
                                                borderRadius: '18px',
                                                border: 'none',
                                                background: 'linear-gradient(135deg, #40c057 0%, #51cf66 100%)',
                                                color: 'white',
                                                fontWeight: '800',
                                                cursor: 'pointer',
                                                boxShadow: '0 10px 25px rgba(64, 192, 87, 0.2)',
                                                transition: '0.3s'
                                            }}
                                            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                                            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            Confirm Handover
                                        </button>
                                    )}
                                    <button style={{
                                        padding: '16px 24px',
                                        borderRadius: '18px',
                                        border: '2px solid #f1f2f6',
                                        background: 'white',
                                        color: '#2d3436',
                                        cursor: 'pointer',
                                        fontWeight: '700',
                                        transition: '0.3s'
                                    }}
                                        onMouseOver={(e) => e.currentTarget.style.borderColor = '#fd7e14'}
                                        onMouseOut={(e) => e.currentTarget.style.borderColor = '#f1f2f6'}
                                    >
                                        Inspect
                                    </button>
                                </div>
                            </div>
                        )) : (
                            <div style={{ textAlign: 'center', padding: '5rem 0' }}>
                                <div style={{ fontSize: '5rem', marginBottom: '1.5rem', opacity: 0.8 }}>✨</div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800' }}>Cleared for now!</h3>
                                <p style={{ color: '#636e72', fontWeight: '500', marginTop: '0.5rem' }}>No orders currently in this phase.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Tracking & Stats Column */}
                <div style={{ position: 'sticky', top: '2rem', display: 'grid', gap: '2rem' }}>
                    {/* Live Tracker Card */}
                    <div style={{ background: 'white', borderRadius: '40px', padding: '2.5rem', boxShadow: '0 20px 60px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800' }}>GPS Sync</h2>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                                    <span style={{
                                        height: '10px', width: '10px', borderRadius: '50%', backgroundColor: '#fd7e14',
                                        animation: 'pulse 1.5s infinite'
                                    }}></span>
                                    <small style={{ color: '#fd7e14', fontWeight: '800', letterSpacing: '0.5px' }}>ACTIVE SATELLITE</small>
                                </div>
                                <style>{`@keyframes pulse { 0% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.5; } 100% { transform: scale(1); opacity: 1; } }`}</style>
                            </div>
                            <div style={{ background: '#f8f9fa', padding: '10px', borderRadius: '14px', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: '800', color: '#999' }}>TIME</div>
                                <div style={{ fontSize: '0.9rem', fontWeight: '800' }}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                        </div>

                        <div style={{
                            height: '420px',
                            borderRadius: '30px',
                            overflow: 'hidden',
                            border: '1px solid #f1f2f6',
                            position: 'relative',
                            zIndex: 1
                        }}>
                            <MapContainer center={[27.7667, 85.3667]} zoom={14} style={{ height: '100%', width: '100%' }} attributionControl={false}>
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />
                                <Marker position={[simulatedLoc.lat, simulatedLoc.lng]}>
                                    <Popup>
                                        <div style={{ textAlign: 'center' }}>
                                            <span style={{ fontWeight: '800', color: '#fd7e14' }}>YOU ARE HERE</span><br />
                                            <small>Live tracking active</small>
                                        </div>
                                    </Popup>
                                </Marker>
                            </MapContainer>

                            {/* Map Floating Stats */}
                            <div style={{
                                position: 'absolute',
                                bottom: '20px',
                                left: '20px',
                                right: '20px',
                                background: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(10px)',
                                padding: '15px',
                                borderRadius: '20px',
                                zIndex: 1000,
                                display: 'flex',
                                justifyContent: 'space-between',
                                border: '1px solid rgba(255,255,255,0.5)',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                            }}>
                                <div style={{ textAlign: 'center', flex: 1, borderRight: '1px solid #eee' }}>
                                    <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#999' }}>VELOCITY</div>
                                    <div style={{ fontWeight: '800', color: '#111' }}>24 km/h</div>
                                </div>
                                <div style={{ textAlign: 'center', flex: 1 }}>
                                    <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#999' }}>GPS ACCURACY</div>
                                    <div style={{ fontWeight: '800', color: '#40c057' }}>HIGH</div>
                                </div>
                            </div>
                        </div>
                    </div>


                </div>
            </div>
        </div>
    );
};

export default DeliveryDashboard;
