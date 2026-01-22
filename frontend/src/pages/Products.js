import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productService } from '../services/api';
import { toast } from 'react-toastify';


const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    loadProducts();
  }, [selectedCategory, searchParams]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      let response;
      if (selectedCategory) {
        response = await productService.getProductsByCategory(selectedCategory);
      } else {
        response = await productService.getAllProducts();
      }
      // Only show active products on storefront
      const activeProducts = response.data.filter(p => p.active !== false);
      setProducts(activeProducts);
      setError(null);
    } catch (err) {
      toast.error('Failed to load products');
      setError('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadProducts();
      return;
    }
    try {
      setLoading(true);
      const response = await productService.searchProducts(searchTerm);
      // Only show active products in search
      const activeProducts = response.data.filter(p => p.active !== false);
      setProducts(activeProducts);
      setError(null);
    } catch (err) {
      toast.error('Failed to search products');
      setError('Failed to search products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category === selectedCategory ? '' : category);
    setSearchTerm('');
  };

  const categories = ['Dog', 'Cat', 'Bird', 'Fish', 'Food', 'Accessories'];

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2rem', color: '#2c3e50' }}>Our Products</h1>

      <div className="search-filter-bar">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="search-input"
        />
        <button onClick={handleSearch} className="btn">Search</button>
        {searchTerm && (
          <button
            onClick={() => {
              setSearchTerm('');
              loadProducts();
            }}
            className="btn btn-outline"
          >
            Clear
          </button>
        )}
      </div>

      <div className="category-buttons">
        <strong style={{ alignSelf: 'center', marginRight: '1rem' }}>Filter by Category:</strong>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
        {selectedCategory && (
          <button
            onClick={() => handleCategoryChange('')}
            className="category-btn"
          >
            Show All
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="cart-empty">
          <h2>No products found</h2>
          <p style={{ marginTop: '1rem' }}>Try adjusting your search or filter criteria</p>
          <Link to="/products" className="btn" style={{ marginTop: '1.5rem' }}>
            View All Products
          </Link>
        </div>
      ) : (
        <>
          <p style={{ marginBottom: '2rem', color: '#666' }}>
            Showing {products.length} product{products.length !== 1 ? 's' : ''}
            {selectedCategory && ` in ${selectedCategory}`}
          </p>
          <div className="products-grid">
            {products.map(product => (
              <Link key={product.id} to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
                <div className="product-card">
                  <img
                    src={product.imageUrl || product.image_url || 'https://via.placeholder.com/400x400?text=Pet+Product'}
                    alt={product.name}
                    className="product-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x400?text=Pet+Product';
                    }}
                  />
                  <div className="product-info">
                    <div className="product-name">{product.name}</div>
                    <div>
                      <span className="product-price">Rs. {product.price.toFixed(2)}</span>
                    </div>
                    <div className="product-category">{product.category}</div>
                    <div className="product-stock">
                      {product.stock > 0 ? (
                        <span className="stock-badge stock-in">
                          In Stock ({product.stock})
                        </span>
                      ) : (
                        <span className="stock-badge stock-out">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Products;
