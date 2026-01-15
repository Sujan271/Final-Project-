import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { productService } from '../services/api';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await productService.getProductById(id);
      setProduct(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load product');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

    if (currentUser && currentUser.id) {
      try {
        await api.addToCart(currentUser.id, product.id, quantity);
        alert('Product added to your database cart!');
        navigate('/cart');
      } catch (err) {
        console.error('Failed to add to database cart:', err);
        alert('Failed to sync with database, but adding to local cart.');
        updateLocalCart();
      }
    } else {
      updateLocalCart();
    }
  };

  const updateLocalCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert('Product added to cart!');
    navigate('/cart');
  };

  if (loading) {
    return <div className="loading">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="container">
        <div className="error">{error || 'Product not found'}</div>
        <button onClick={() => navigate(-1)} className="btn" style={{ marginTop: '1rem' }}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ marginBottom: '2rem' }}>
        ← Back to Products
      </button>
      <div className="product-detail">
        <img
          src={product.imageUrl || product.image_url || 'https://via.placeholder.com/600x600?text=Pet+Product'}
          alt={product.name}
          className="product-detail-image"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/600x600?text=Pet+Product';
          }}
        />
        <div className="product-detail-info">
          <h1>{product.name}</h1>
          <div className="product-detail-price">${product.price.toFixed(2)}</div>
          <div style={{ marginBottom: '1rem' }}>
            <span className="product-category">Category: {product.category}</span>
          </div>
          <div className="product-detail-description">
            {product.description || 'No description available for this product. This is a premium quality item for your pet.'}
          </div>
          <div style={{ margin: '1.5rem 0', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <strong>Stock Status: </strong>
            {product.stock > 0 ? (
              <span style={{ color: '#27ae60', fontWeight: '600' }}>
                {product.stock} available
              </span>
            ) : (
              <span style={{ color: '#e74c3c', fontWeight: '600' }}>
                Out of Stock
              </span>
            )}
          </div>
          {product.stock > 0 && (
            <div className="quantity-selector">
              <label style={{ fontWeight: '600', color: '#2c3e50' }}>
                Quantity:
              </label>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  setQuantity(Math.min(Math.max(1, val), product.stock));
                }}
                className="quantity-input"
              />
              <span style={{ color: '#666' }}>
                (Max: {product.stock})
              </span>
            </div>
          )}
          <button
            onClick={addToCart}
            className="btn"
            disabled={product.stock === 0}
            style={{
              marginTop: '1.5rem',
              fontSize: '1.2rem',
              padding: '1.2rem 3rem',
              opacity: product.stock === 0 ? 0.5 : 1,
              cursor: product.stock === 0 ? 'not-allowed' : 'pointer'
            }}
          >
            {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
          <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
            <h3 style={{ marginBottom: '0.5rem', color: '#2c3e50' }}>Product Details</h3>
            <ul style={{ listStyle: 'none', padding: 0, color: '#666' }}>
              <li style={{ marginBottom: '0.5rem' }}>✓ Premium quality ingredients</li>
              <li style={{ marginBottom: '0.5rem' }}>✓ Expert approved</li>
              <li style={{ marginBottom: '0.5rem' }}>✓ Safe for your pet</li>
              <li>✓ Fast and secure shipping</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
