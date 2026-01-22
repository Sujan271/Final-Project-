import React, { useState, useEffect } from 'react';
import { productService } from '../../services/api';
import { toast } from 'react-toastify';


const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    imageUrl: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const categories = ['Dog', 'Cat', 'Bird', 'Fish', 'Food', 'Accessories'];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getAllProducts();
      // Sort: Newest (highest ID) first
      const sortedProducts = response.data.sort((a, b) => b.id - a.id);
      setProducts(sortedProducts);
      setError(null);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to load products';
      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.warning('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.warning('File size must be less than 10MB');
        return;
      }
      setImageFile(file);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        stock: product.stock,
        imageUrl: product.imageUrl || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        imageUrl: ''
      });
    }
    setImageFile(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setImageFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      let finalImageUrl = formData.imageUrl;

      if (imageFile) {
        const uploadResponse = await productService.uploadImage(imageFile);
        finalImageUrl = uploadResponse.data.url;
      }

      const productData = {
        ...formData,
        imageUrl: finalImageUrl,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, productData);
        toast.success('Product updated successfully! ✨');
      } else {
        await productService.createProduct(productData);
        toast.success('Product added successfully! ➕');
      }

      handleCloseModal();
      loadProducts();
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to save product';
      toast.error(errorMessage);
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(id);
        loadProducts();
        toast.success('Product deleted successfully! 🗑️');
      } catch (err) {
        toast.error('Failed to delete product. Please try again.');
        console.error(err);
      }
    }
  };

  if (loading && products.length === 0) {
    return <div className="admin-page"><div className="loading">Loading products...</div></div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Product Management</h1>
        <button onClick={() => handleOpenModal()} className="btn" style={{ background: '#fd7e14' }}>
          + Add New Product
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>
                    <img
                      src={product.imageUrl || 'https://via.placeholder.com/50'}
                      alt={product.name}
                      style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #eee' }}
                    />
                  </td>
                  <td><strong>{product.name}</strong></td>
                  <td><span className="badge">{product.category}</span></td>
                  <td>Rs. {product.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${product.stock <= 5 ? 'badge-warning' : 'badge-success'}`}>
                      {product.stock} in stock
                    </span>
                  </td>
                  <td>
                    <div className="admin-action-buttons">
                      <button
                        onClick={() => handleOpenModal(product)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="btn-delete"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={handleCloseModal} className="btn-close">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (Rs.)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                {formData.imageUrl && !imageFile && (
                  <div style={{ marginBottom: '1rem' }}>
                    <img src={formData.imageUrl} alt="Current" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                    <p style={{ fontSize: '0.8rem', color: '#666' }}>Current Image</p>
                  </div>
                )}
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept="image/*"
                />
                <small style={{ color: '#999' }}>Leave empty to keep current image</small>
              </div>
              <div className="admin-modal-footer">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-outline"
                  style={{ padding: '0.5rem 1rem' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn"
                  style={{ background: '#fd7e14', color: 'white', padding: '0.5rem 1.5rem' }}
                  disabled={uploading}
                >
                  {uploading ? 'Uploading...' : editingProduct ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
