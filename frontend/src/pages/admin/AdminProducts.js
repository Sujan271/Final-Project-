import React, { useState, useEffect } from 'react';
import { productService } from '../../services/api';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: 'Dog',
    imageUrl: '',
    active: true
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      // Get all products including inactive ones for admin
      const response = await productService.getAllProducts(true);
      setProducts(response.data);
    } catch (error) {
      console.error('Error loading products:', error);
      let errorMessage = 'Failed to load products. ';
      if (error.response) {
        errorMessage += `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage += 'Backend server is not running. Please start the Spring Boot backend on http://localhost:8080';
      } else {
        errorMessage += error.message || 'Please check your connection.';
      }
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        e.target.value = '';
        return;
      }
      
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        e.target.value = '';
        return;
      }

      setSelectedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!selectedFile) {
      return null;
    }

    try {
      setUploading(true);
      const response = await productService.uploadImage(selectedFile);
      // Return full URL
      const imageUrl = `http://localhost:8080${response.data.url}`;
      return imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Upload image if file is selected
      let imageUrl = formData.imageUrl;
      if (selectedFile) {
        const uploadedUrl = await uploadImage();
        if (uploadedUrl) {
          imageUrl = uploadedUrl;
        } else {
          return; // Stop if upload failed
        }
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        category: formData.category,
        imageUrl: imageUrl || null,
        active: formData.active !== false
      };

      if (editingProduct) {
        // Update product
        await productService.updateProduct(editingProduct.id, productData);
        alert('Product updated successfully!');
      } else {
        // Add new product
        await productService.createProduct(productData);
        alert('Product added successfully!');
      }
      
      handleCloseModal();
      loadProducts(); // Reload products from database
    } catch (error) {
      console.error('Error saving product:', error);
      let errorMessage = 'Failed to save product. ';
      if (error.response) {
        errorMessage += `Server error: ${error.response.status} - ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage += 'Backend server is not running. Please start the Spring Boot backend on http://localhost:8080';
      } else {
        errorMessage += error.message || 'Please try again.';
      }
      alert(errorMessage);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      imageUrl: product.imageUrl || '',
      active: product.active !== false
    });
    setSelectedFile(null);
    setImagePreview(product.imageUrl || null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(id);
        alert('Product deleted successfully!');
        loadProducts(); // Reload products from database
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product. Please try again.');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: 'Dog',
      imageUrl: '',
      active: true
    });
    setSelectedFile(null);
    setImagePreview(null);
  };

  const categories = ['Dog', 'Cat', 'Bird', 'Fish', 'Accessories'];

  if (loading) {
    return (
      <div className="admin-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading">Loading products...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Product Management</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          ➕ Add New Product
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>
                      <img 
                        src={product.imageUrl || 'https://via.placeholder.com/50'} 
                        alt={product.name}
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                    </td>
                    <td>{product.name}</td>
                    <td><span className="badge">{product.category}</span></td>
                    <td>${product.price.toFixed(2)}</td>
                    <td>
                      <span className={product.stock < 20 ? 'badge badge-warning' : 'badge badge-success'}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <span className={product.active ? 'badge badge-success' : 'badge'}>
                        {product.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-action-buttons">
                        <button 
                          className="btn-edit" 
                          onClick={() => handleEdit(product)}
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          className="btn-delete" 
                          onClick={() => handleDelete(product.id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                    No products found. Add your first product!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={handleCloseModal}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="btn-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Active Status</label>
                  <select
                    name="active"
                    value={formData.active}
                    onChange={(e) => setFormData({...formData, active: e.target.value === 'true'})}
                  >
                    <option value={true}>Active</option>
                    <option value={false}>Inactive</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ marginBottom: '10px' }}
                />
                {imagePreview && (
                  <div style={{ marginBottom: '10px' }}>
                    <img 
                      src={imagePreview} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '200px', 
                        maxHeight: '200px', 
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        padding: '5px'
                      }} 
                    />
                  </div>
                )}
                <div style={{ marginTop: '10px', marginBottom: '10px' }}>
                  <small style={{ color: '#666', fontSize: '0.85rem' }}>
                    OR enter image URL manually:
                  </small>
                </div>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  disabled={!!selectedFile}
                />
                <small style={{ color: '#666', fontSize: '0.85rem', display: 'block', marginTop: '5px' }}>
                  {selectedFile ? 'File selected. Upload will happen when you save.' : 'Select an image file or enter a URL'}
                </small>
                {uploading && (
                  <div style={{ color: '#667eea', marginTop: '5px' }}>
                    Uploading image...
                  </div>
                )}
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn-outline" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn">
                  {editingProduct ? 'Update Product' : 'Add Product'}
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
