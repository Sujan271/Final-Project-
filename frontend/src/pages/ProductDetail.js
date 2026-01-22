import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api, { productService } from '../services/api';
import { toast } from 'react-toastify';


const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('description');

  // Review & Pagination State
  const [reviews, setReviews] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const reviewsPerPage = 3;

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('currentUser') || localStorage.getItem('user')); }
    catch { return null; }
  });

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem('currentUser') || localStorage.getItem('user') || 'null');
    setUser(savedUser);
    loadProduct();
    loadReviews();
    loadRelatedProducts();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getProductById(id);
      setProduct(response.data);
      setError(null);
      setQuantity(1);
    } catch (err) {
      setError('Failed to load product');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadReviews = async () => {
    try {
      const res = await api.getProductReviews(id);
      setReviews(res.data);
    } catch (err) {
      console.error("Error loading reviews:", err);
    }
  };

  const loadRelatedProducts = async () => {
    try {
      const res = await productService.getAllProducts();
      // Only show active products in suggestions
      const activeProducts = res.data.filter(p => p.active !== false);
      const shuffled = activeProducts.sort(() => 0.5 - Math.random());
      setRelatedProducts(shuffled.slice(0, 4));
    } catch (err) {
      console.log('Could not load related products');
      setRelatedProducts([]);
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info("Please login first to submit a review");
      return;
    }
    try {
      await api.addReview({
        userId: user.id,
        productId: id,
        rating: newRating,
        comment: newComment
      });
      setNewComment('');
      setNewRating(5);
      loadReviews();
      toast.success("Review submitted successfully!");
    } catch (err) {
      console.error("Error submitting review:", err);
      toast.error("Failed to submit review");
    }
  };

  const addToCart = async (isBuyNow = false) => {
    if (user && user.id) {
      try {
        await api.addToCart(user.id, product.id, quantity);
        if (isBuyNow) {
          navigate('/cart');
        } else {
          toast.success('Product added to your cart! 🛒');
        }
      } catch (err) {
        console.error('Failed to add to database cart:', err);
        updateLocalCart(isBuyNow);
      }
    } else {
      updateLocalCart(isBuyNow);
    }
  };

  const updateLocalCart = (isBuyNow) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    if (isBuyNow) {
      navigate('/cart');
    } else {
      toast.success('Product added to cart! 🛒');
    }
  };

  const calculateRatingStats = () => {
    if (reviews.length === 0) return { average: 0, distribution: [0, 0, 0, 0, 0] };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const average = (sum / reviews.length).toFixed(1);
    const distribution = [5, 4, 3, 2, 1].map(star => {
      const count = reviews.filter(r => r.rating === star).length;
      return (count / reviews.length) * 100;
    });
    return { average, distribution };
  };

  const { average, distribution } = calculateRatingStats();

  // Pagination Logic
  const indexOfLastReview = currentPage * reviewsPerPage;
  const indexOfFirstReview = indexOfLastReview - reviewsPerPage;
  const currentReviews = reviews.slice(indexOfFirstReview, indexOfLastReview);
  const totalPages = Math.ceil(reviews.length / reviewsPerPage);

  if (loading) return <div className="loading" style={{ textAlign: 'center', padding: '5rem', background: '#fffcf5', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
    <div style={{ animation: 'pulse 1.5s infinite', fontSize: '1.2rem', color: '#fd7e14', fontWeight: '700' }}>🐾 Loading product details...</div>
    <style>{`@keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }`}</style>
  </div>;

  const totalPrice = product ? product.price * quantity : 0;

  return (
    <div className="product-page-wrapper" style={{ background: '#fff', minHeight: '100vh', fontFamily: "'Outfit', sans-serif" }}>
      <style>{`
        .btn-orange {
          background: #fd7e14;
          color: white;
          border: none;
          padding: 1.2rem 2.5rem;
          border-radius: 50px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.6rem;
          text-transform: uppercase;
          letter-spacing: 1.2px;
          box-shadow: 0 10px 20px rgba(253, 126, 20, 0.2);
        }
        .btn-orange:hover {
          background: #e8590c;
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 15px 30px rgba(253, 126, 20, 0.3);
        }
        .btn-outline-orange {
          padding: 1.2rem 2.5rem;
          border-radius: 50px;
          border: 2px solid #fd7e14;
          background: white;
          color: #fd7e14;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          text-transform: uppercase;
          letter-spacing: 1.2px;
        }
        .btn-outline-orange:hover {
          background: #fff8f1;
        }
        .quantity-btn {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          border: none;
          background: white;
          color: #111;
          font-size: 1.4rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(0,0,0,0.05);
        }
        .quantity-btn:hover {
          background: #fd7e14;
          color: white;
          transform: scale(1.1);
        }
        .section-card {
          padding: 2.5rem;
          background: #fdfdfd;
          border-radius: 32px;
          border: 1px solid #f1f2f6;
          margin-bottom: 2rem;
        }
        .rating-bar-bg {
          height: 8px;
          background: #f1f2f6;
          border-radius: 10px;
          flex-grow: 1;
          margin: 0 20px;
          overflow: hidden;
        }
        .rating-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #fd7e14, #ff922b);
          border-radius: 10px;
        }
        .review-card {
          background: #fff;
          border: 1px solid #f1f2f6;
          padding: 2rem;
          border-radius: 32px;
          transition: transform 0.3s, box-shadow 0.3s;
          height: 100%;
          display: flex;
          flex-direction: column;
        }
        .review-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.04);
        }
        .lux-container { max-width: 1400px; margin: 0 auto; padding: 0 5%; }
        
        .tab-btn {
          padding: 1.2rem 1rem;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1.05rem;
          font-weight: 600;
          color: #8c9396;
          position: relative;
          transition: all 0.3s;
          margin-right: 2rem;
        }
        .tab-btn.active {
          color: #111;
        }
        .tab-btn::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 0;
          height: 2px;
          background: #fd7e14;
          transition: width 0.3s;
        }
        .tab-btn.active::after {
          width: 100%;
        }
        .tabs-header {
          display: flex;
          border-bottom: 1px solid #f1f2f6;
          margin-bottom: 3.5rem;
        }
        
        .pagination-btn {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid #f1f2f6;
          background: white;
          cursor: pointer;
          font-weight: 700;
          transition: 0.3s;
        }
        .pagination-btn.active {
          background: #fd7e14;
          color: white;
          border-color: #fd7e14;
        }
      `}</style>

      {/* Breadcrumbs */}
      <div className="lux-container" style={{ padding: '2.5rem 0', fontSize: '0.9rem', color: '#999', fontWeight: '500' }}>
        <Link to="/" style={{ color: '#999', textDecoration: 'none' }}>Home</Link>
        <span style={{ margin: '0 12px', opacity: 0.5 }}>/</span>
        <Link to="/products" style={{ color: '#999', textDecoration: 'none' }}>Products</Link>
        <span style={{ margin: '0 12px', opacity: 0.5 }}>/</span>
        <span style={{ color: '#111', fontWeight: '700' }}>{product?.name}</span>
      </div>

      <div className="lux-container" style={{ paddingBottom: '8rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '5rem', alignItems: 'start', marginBottom: '8rem' }}>

          {/* Image */}
          <div className="product-image-section">
            <div style={{
              background: 'linear-gradient(135deg, #fdfbf7 0%, #ffffff 100%)',
              borderRadius: '40px',
              padding: '2.5rem',
              textAlign: 'center',
              border: '1px solid #f1f2f6',
              boxShadow: '0 20px 50px rgba(0,0,0,0.02)',
              position: 'sticky',
              top: '2rem'
            }}>
              <img
                src={product?.imageUrl || 'https://via.placeholder.com/600x600?text=Pet+Product'}
                alt={product?.name}
                style={{ width: '100%', borderRadius: '30px', maxHeight: '720px', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* Details */}
          <div className="product-info-section" style={{ paddingTop: '1rem' }}>
            <div style={{
              display: 'inline-flex',
              padding: '0.6rem 1.5rem',
              background: '#fff4e6',
              borderRadius: '50px',
              fontSize: '0.8rem',
              fontWeight: '800',
              color: '#fd7e14',
              marginBottom: '1.5rem',
              border: '1px solid #ffd8a8'
            }}>
              {product?.category || 'Premium Selection'}
            </div>

            <h1 style={{ fontSize: '3.5rem', fontWeight: '900', margin: '0 0 1.2rem 0', color: '#1a1a1a', letterSpacing: '-1.5px' }}>
              {product?.name}
            </h1>

            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#fd7e14', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              Rs. {totalPrice.toFixed(2)}
              {quantity > 1 && <span style={{ fontSize: '1.2rem', color: '#999', fontWeight: '600' }}>(Rs. {product?.price.toFixed(2)} each)</span>}
            </div>

            <div style={{ marginBottom: '3.5rem' }}>
              <div style={{ fontSize: '1rem', fontWeight: '800', textTransform: 'uppercase', color: '#111', marginBottom: '1.2rem' }}>Quantity</div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '1.5rem', width: 'fit-content',
                background: '#f8f9fa', padding: '0.6rem', borderRadius: '50px', border: '1px solid #f1f2f6'
              }}>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="quantity-btn">−</button>
                <span style={{ minWidth: '40px', textAlign: 'center', fontWeight: '800', fontSize: '1.2rem' }}>{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="quantity-btn">+</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.2rem', marginBottom: '1.2rem' }}>
              <button onClick={() => addToCart(false)} className="btn-orange">
                🛒 Add to Cart
              </button>
              <button onClick={() => navigate('/products')} className="btn-outline-orange">
                ✨ Keep Shopping
              </button>
            </div>

            <button
              onClick={() => navigate('/cart')}
              style={{
                width: '100%', background: '#fff', color: '#636e72', border: '2px solid #f1f2f6',
                padding: '1.2rem', borderRadius: '50px', fontWeight: '700', fontSize: '1rem',
                cursor: 'pointer', transition: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
              }}
            >
              Go to my Cart 🛍️
            </button>

            {JSON.parse(localStorage.getItem('user') || localStorage.getItem('currentUser') || 'null') ? (
              <button
                onClick={() => window.dispatchEvent(new Event('open-chat'))}
                style={{
                  width: '100%', background: '#fff4e6', color: '#fd7e14', border: 'none',
                  padding: '1rem', borderRadius: '50px', fontWeight: '800', fontSize: '0.9rem',
                  cursor: 'pointer', transition: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                  marginTop: '1rem'
                }}
              >
                💬 Have questions? Chat with Support
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                style={{
                  width: '100%', background: '#f8f9fa', color: '#636e72', border: '1px dashed #ced4da',
                  padding: '1rem', borderRadius: '50px', fontWeight: '800', fontSize: '0.9rem',
                  cursor: 'pointer', transition: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                  marginTop: '1rem'
                }}
              >
                🔒 Login to Chat with Support
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="product-details-tabs">
          <div className="tabs-header">
            <button className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>Description</button>
            <button className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>Reviews ({reviews.length})</button>
            <button className={`tab-btn ${activeTab === 'shipping' ? 'active' : ''}`} onClick={() => setActiveTab('shipping')}>Shipping</button>
          </div>

          <div className="tab-content">
            {activeTab === 'description' && (
              <div className="section-card" style={{ animation: 'fadeIn 0.4s' }}>
                <h3 style={{ fontSize: '1.8rem', fontWeight: '900', marginBottom: '1.5rem' }}>Description</h3>
                <p style={{ color: '#555', lineHeight: '2', fontSize: '1.1rem' }}>{product?.description || "A masterfully crafted piece for your pet."}</p>
                <p style={{ color: '#888', fontStyle: 'italic', marginTop: '1rem' }}>"for decuration purpose"</p>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="section-card" style={{ animation: 'fadeIn 0.4s' }}>
                <h3 style={{ fontSize: '1.8rem', fontWeight: '900', marginBottom: '2rem' }}>Fulfillment</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <div style={{ width: '60px', height: '60px', background: '#fff4e6', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fd7e14', fontSize: '1.5rem' }}>🚚</div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>FAST SHIPPING</div>
                      <div style={{ color: '#666' }}>2-4 Business Days across Nepal.</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <div style={{ width: '60px', height: '60px', background: '#ebfbee', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#40c057', fontSize: '1.5rem' }}>🛡️</div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '0.9rem' }}>SECURE DELIVERY</div>
                      <div style={{ color: '#666' }}>Eco-friendly & Safe Packaging.</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div style={{ animation: 'fadeIn 0.4s' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '4rem' }}>
                  {/* Form Top */}
                  <div style={{ background: '#f8fdf9', border: '1px dashed #40c05755', padding: '2.5rem', borderRadius: '35px' }}>
                    <h3 style={{ margin: '0 0 1.5rem 0', fontSize: '1.5rem', fontWeight: '900' }}>Share Your Thoughts</h3>
                    {user ? (
                      <form onSubmit={handleSubmitReview} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end' }}>
                        <div style={{ flexGrow: 1 }}>
                          <div style={{ color: '#fd7e14', fontSize: '1.5rem', marginBottom: '0.8rem' }}>
                            {[1, 2, 3, 4, 5].map(s => <span key={s} onClick={() => setNewRating(s)} style={{ cursor: 'pointer' }}>{s <= newRating ? '★' : '☆'}</span>)}
                          </div>
                          <textarea value={newComment} onChange={e => setNewComment(e.target.value)} placeholder="Type review here..." style={{ width: '100%', padding: '1.2rem', borderRadius: '20px', border: '1px solid #eee', background: '#fff', fontSize: '1rem' }} required />
                        </div>
                        <button type="submit" className="btn-orange" style={{ padding: '1rem 2rem' }}>Post</button>
                      </form>
                    ) : (
                      <Link to="/login" style={{ color: '#fd7e14', fontWeight: '800' }}>Log in to review</Link>
                    )}
                  </div>

                  {/* Summary & Feed Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '4rem', alignItems: 'start' }}>
                    <div style={{ background: '#fdfdfd', border: '1px solid #f1f2f6', borderRadius: '35px', padding: '2.5rem', textAlign: 'center' }}>
                      <div style={{ fontSize: '4rem', fontWeight: '900', color: '#111' }}>{average}</div>
                      <div style={{ color: '#fd7e14' }}>★★★★★</div>
                      <div style={{ fontSize: '0.8rem', color: '#999', fontWeight: '700', marginTop: '1rem' }}>{reviews.length} INDEPENDENT VOICES</div>
                    </div>

                    <div className="reviews-grid-section">
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '3rem' }}>
                        {currentReviews.length > 0 ? currentReviews.map(r => (
                          <div key={r.id} className="review-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
                              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <div style={{ width: '45px', height: '45px', background: '#fd7e1411', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🐾</div>
                                <div>
                                  <div style={{ fontWeight: '900', fontSize: '1rem' }}>{r.user?.name || 'Customer'}</div>
                                  <div style={{ color: '#fd7e14', fontSize: '0.75rem' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                                </div>
                              </div>
                              <span style={{ fontSize: '0.75rem', color: '#bbb', fontWeight: '700' }}>{new Date(r.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p style={{ color: '#555', flexGrow: 1, margin: 0 }}>"{r.comment}"</p>
                          </div>
                        )) : (
                          <div style={{ gridColumn: 'span 2', textAlign: 'center', padding: '4rem', color: '#999' }}>No reviews yet.</div>
                        )}
                      </div>

                      {/* Pagination UI */}
                      {totalPages > 1 && (
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                          {[...Array(totalPages)].map((_, i) => (
                            <button
                              key={i}
                              className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
                              onClick={() => setCurrentPage(i + 1)}
                            >
                              {i + 1}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Suggestions */}
        <div style={{ marginTop: '10rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '4rem' }}>You Might Also Love</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2.5rem' }}>
            {relatedProducts.map(p => (
              <div key={p.id} onClick={() => navigate(`/products/${p.id}`)} style={{ cursor: 'pointer', transition: '0.3s' }} className="product-card-lux">
                <style>{`.product-card-lux:hover { transform: translateY(-8px); }`}</style>
                <div style={{ background: '#fdfbf7', borderRadius: '32px', padding: '1.5rem', marginBottom: '1.2rem', border: '1px solid #f1f2f6' }}>
                  <img src={p.imageUrl || 'https://via.placeholder.com/300'} style={{ width: '100%', height: '320px', objectFit: 'contain', borderRadius: '24px' }} />
                </div>
                <div style={{ fontWeight: '900', marginBottom: '0.5rem' }}>{p.name}</div>
                <div style={{ fontWeight: '800', color: '#fd7e14' }}>Rs. {p.price.toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};

export default ProductDetail;
