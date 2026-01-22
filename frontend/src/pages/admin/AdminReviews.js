import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';


const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadReviews();
    }, []);

    const loadReviews = async () => {
        try {
            setLoading(true);
            const response = await api.getAllReviews();
            setReviews(response.data);
        } catch (err) {
            console.error('Failed to load reviews:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteReview = async (id) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            try {
                await api.deleteReview(id);
                loadReviews();
                toast.success('Review deleted successfully! 🗑️');
            } catch (err) {
                toast.error('Failed to delete review');
            }
        }
    };

    if (loading) return <div className="admin-page"><div className="loading">Loading reviews...</div></div>;

    return (
        <div className="admin-page">
            <div className="admin-page-header">
                <h1>Manage Product Reviews</h1>
            </div>

            <div className="admin-card">
                <div className="admin-table-container">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>User</th>
                                <th>Rating</th>
                                <th>Comment</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reviews.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center' }}>No reviews found</td></tr>
                            ) : (
                                reviews.map(review => (
                                    <tr key={review.id}>
                                        <td>{review.product?.name}</td>
                                        <td>{review.user?.name}</td>
                                        <td>
                                            <div style={{ color: '#fd7e14' }}>
                                                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                            </div>
                                        </td>
                                        <td style={{ maxWidth: '300px' }} title={review.comment}>{review.comment}</td>
                                        <td>{new Date(review.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button
                                                onClick={() => handleDeleteReview(review.id)}
                                                className="btn-delete"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminReviews;
