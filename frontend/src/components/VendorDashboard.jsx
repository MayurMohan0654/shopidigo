import React, { useState, useEffect } from 'react';
import './VendorDashboard.css';
const SERVER_URI = import.meta.env.VITE_SERVER_URI;

const VendorDashboard = () => {
  const [activeTab, setActiveTab] = useState('add-product');
  const [vendor, setVendor] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [myProducts, setMyProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    categories: '',
    price: '',
    currency: 'INR',
    discount: {
      percentage: '',
      validTill: ''
    },
    images: [''],
    stock: '',
    sku: '',
    weight: '',
    dimensions: {
      length: '',
      width: '',
      height: '',
      unit: 'cm'
    },
    colors: '',
    tags: '',
    brand: '',
    status: 'active'
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    categories: '',
    price: '',
    currency: 'INR',
    discount: {
      percentage: '',
      validTill: ''
    },
    images: [''],
    stock: '',
    sku: '',
    weight: '',
    dimensions: {
      length: '',
      width: '',
      height: '',
      unit: 'cm'
    },
    colors: '',
    tags: '',
    brand: '',
    status: 'active'
  });

  useEffect(() => {
    const vendorData = JSON.parse(localStorage.getItem('vendor') || '{}');
    setVendor(vendorData);
  }, []);

  // Fetch vendor's products
  const fetchMyProducts = async () => {
    setProductsLoading(true);
    try {
      const token = localStorage.getItem('vendorToken');
      const response = await fetch(`${SERVER_URI}/api/vendor/products`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const products = await response.json();
        setMyProducts(products);
      } else {
        setError('Failed to fetch products');
      }
    } catch (error) {
      setError('Network error while fetching products');
    } finally {
      setProductsLoading(false);
    }
  };

  // Fetch products when switching to "My Products" tab
  useEffect(() => {
    if (activeTab === 'my-products') {
      fetchMyProducts();
    }
  }, [activeTab]);

  const handleLogout = () => {
    localStorage.removeItem('vendorToken');
    localStorage.removeItem('vendor');
    window.location.href = '/login';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setProductForm(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setProductForm(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleImageChange = (index, value) => {
    const newImages = [...productForm.images];
    newImages[index] = value;
    setProductForm(prev => ({
      ...prev,
      images: newImages
    }));
  };

  const addImageField = () => {
    setProductForm(prev => ({
      ...prev,
      images: [...prev.images, '']
    }));
  };

  const removeImageField = (index) => {
    if (productForm.images.length > 1) {
      const newImages = productForm.images.filter((_, i) => i !== index);
      setProductForm(prev => ({
        ...prev,
        images: newImages
      }));
    }
  };

  const generateProductId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 7; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('vendorToken');
      
      // Generate unique product_id
      const product_id = generateProductId();
      
      // Process form data
      const productData = {
        product_id,
        name: productForm.name,
        description: productForm.description,
        categories: productForm.categories.split(',').map(cat => cat.trim()),
        price: parseFloat(productForm.price),
        currency: productForm.currency,
        discount: {
          percentage: productForm.discount.percentage ? parseFloat(productForm.discount.percentage) : undefined,
          validTill: productForm.discount.validTill || undefined
        },
        images: productForm.images.filter(img => img.trim() !== ''),
        stock: parseInt(productForm.stock),
        sku: productForm.sku,
        weight: productForm.weight ? parseFloat(productForm.weight) : undefined,
        dimensions: {
          length: productForm.dimensions.length ? parseFloat(productForm.dimensions.length) : undefined,
          width: productForm.dimensions.width ? parseFloat(productForm.dimensions.width) : undefined,
          height: productForm.dimensions.height ? parseFloat(productForm.dimensions.height) : undefined,
          unit: productForm.dimensions.unit
        },
        colors: productForm.colors ? productForm.colors.split(',').map(color => color.trim()) : [],
        tags: productForm.tags ? productForm.tags.split(',').map(tag => tag.trim()) : [],
        brand: productForm.brand,
        rating: {
          average: 0,
          count: 0
        },
        reviews: [],
        status: productForm.status
      };

      // Remove undefined values from discount and dimensions
      if (!productData.discount.percentage && !productData.discount.validTill) {
        delete productData.discount;
      }
      if (!productData.dimensions.length && !productData.dimensions.width && !productData.dimensions.height) {
        delete productData.dimensions;
      }

      const response = await fetch(`${SERVER_URI}/api/vendor/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Product added successfully!');
        // Refresh products list if on my-products tab
        if (activeTab === 'my-products') {
          fetchMyProducts();
        }
        // Reset form
        setProductForm({
          name: '',
          description: '',
          categories: '',
          price: '',
          currency: 'INR',
          discount: {
            percentage: '',
            validTill: ''
          },
          images: [''],
          stock: '',
          sku: '',
          weight: '',
          dimensions: {
            length: '',
            width: '',
            height: '',
            unit: 'cm'
          },
          colors: '',
          tags: '',
          brand: '',
          status: 'active'
        });
      } else {
        setError(data.message || 'Failed to add product');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateDiscountedPrice = (price, discount) => {
    if (discount && discount.percentage) {
      return price - (price * discount.percentage / 100);
    }
    return price;
  };

  // Open edit modal and populate form
  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setEditForm({
      name: product.name,
      description: product.description,
      categories: product.categories.join(', '),
      price: product.price.toString(),
      currency: product.currency,
      discount: {
        percentage: product.discount?.percentage?.toString() || '',
        validTill: product.discount?.validTill || ''
      },
      images: product.images.length > 0 ? product.images : [''],
      stock: product.stock.toString(),
      sku: product.sku,
      weight: product.weight?.toString() || '',
      dimensions: {
        length: product.dimensions?.length?.toString() || '',
        width: product.dimensions?.width?.toString() || '',
        height: product.dimensions?.height?.toString() || '',
        unit: product.dimensions?.unit || 'cm'
      },
      colors: product.colors?.join(', ') || '',
      tags: product.tags?.join(', ') || '',
      brand: product.brand || '',
      status: product.status
    });
    setError('');
    setSuccess('');
  };

  // Close edit modal
  const handleCloseEdit = () => {
    setEditingProduct(null);
    setEditForm({
      name: '',
      description: '',
      categories: '',
      price: '',
      currency: 'INR',
      discount: {
        percentage: '',
        validTill: ''
      },
      images: [''],
      stock: '',
      sku: '',
      weight: '',
      dimensions: {
        length: '',
        width: '',
        height: '',
        unit: 'cm'
      },
      colors: '',
      tags: '',
      brand: '',
      status: 'active'
    });
  };

  // Handle edit form input changes
  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setEditForm(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setEditForm(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle edit form image changes
  const handleEditImageChange = (index, value) => {
    const newImages = [...editForm.images];
    newImages[index] = value;
    setEditForm(prev => ({
      ...prev,
      images: newImages
    }));
  };

  // Add image field in edit form
  const addEditImageField = () => {
    setEditForm(prev => ({
      ...prev,
      images: [...prev.images, '']
    }));
  };

  // Remove image field in edit form
  const removeEditImageField = (index) => {
    if (editForm.images.length > 1) {
      const newImages = editForm.images.filter((_, i) => i !== index);
      setEditForm(prev => ({
        ...prev,
        images: newImages
      }));
    }
  };

  // Submit edit form
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('vendorToken');
      
      // Process edit form data
      const productData = {
        name: editForm.name,
        description: editForm.description,
        categories: editForm.categories.split(',').map(cat => cat.trim()),
        price: parseFloat(editForm.price),
        currency: editForm.currency,
        discount: {
          percentage: editForm.discount.percentage ? parseFloat(editForm.discount.percentage) : undefined,
          validTill: editForm.discount.validTill || undefined
        },
        images: editForm.images.filter(img => img.trim() !== ''),
        stock: parseInt(editForm.stock),
        sku: editForm.sku,
        weight: editForm.weight ? parseFloat(editForm.weight) : undefined,
        dimensions: {
          length: editForm.dimensions.length ? parseFloat(editForm.dimensions.length) : undefined,
          width: editForm.dimensions.width ? parseFloat(editForm.dimensions.width) : undefined,
          height: editForm.dimensions.height ? parseFloat(editForm.dimensions.height) : undefined,
          unit: editForm.dimensions.unit
        },
        colors: editForm.colors ? editForm.colors.split(',').map(color => color.trim()) : [],
        tags: editForm.tags ? editForm.tags.split(',').map(tag => tag.trim()) : [],
        brand: editForm.brand,
        status: editForm.status
      };

      // Remove undefined values from discount and dimensions
      if (!productData.discount.percentage && !productData.discount.validTill) {
        delete productData.discount;
      }
      if (!productData.dimensions.length && !productData.dimensions.width && !productData.dimensions.height) {
        delete productData.dimensions;
      }

      const response = await fetch(`${SERVER_URI}/api/vendor/products/${editingProduct.product_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(productData)
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Product updated successfully!');
        fetchMyProducts(); // Refresh products list
        handleCloseEdit(); // Close edit modal
      } else {
        setError(data.message || 'Failed to update product');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <div className="vendor-dashboard">
      <header className="vendor-header">
        <div className="header-content">
          <h1>Vendor Dashboard</h1>
          <div className="vendor-info">
            <span>Welcome, {vendor.name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="vendor-main">
        <nav className="vendor-nav">
          <button 
            className={`nav-btn ${activeTab === 'add-product' ? 'active' : ''}`}
            onClick={() => setActiveTab('add-product')}
          >
            Add Product
          </button>
          <button 
            className={`nav-btn ${activeTab === 'my-products' ? 'active' : ''}`}
            onClick={() => setActiveTab('my-products')}
          >
            My Products
          </button>
        </nav>

        <div className="vendor-content">
          {activeTab === 'add-product' && (
            <div className="add-product-section">
              <h2>Add New Product</h2>
              
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-section">
                  <h3>Basic Information</h3>
                  
                  <div className="form-group">
                    <label htmlFor="name">Product Name *:</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={productForm.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="description">Description *:</label>
                    <textarea
                      id="description"
                      name="description"
                      value={productForm.description}
                      onChange={handleInputChange}
                      rows="4"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="brand">Brand:</label>
                      <input
                        type="text"
                        id="brand"
                        name="brand"
                        value={productForm.brand}
                        onChange={handleInputChange}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="sku">SKU *:</label>
                      <input
                        type="text"
                        id="sku"
                        name="sku"
                        value={productForm.sku}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="categories">Categories * (comma-separated):</label>
                    <input
                      type="text"
                      id="categories"
                      name="categories"
                      value={productForm.categories}
                      onChange={handleInputChange}
                      placeholder="e.g. electronics, mobile, smartphone"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="tags">Tags (comma-separated):</label>
                    <input
                      type="text"
                      id="tags"
                      name="tags"
                      value={productForm.tags}
                      onChange={handleInputChange}
                      placeholder="e.g. bestseller, trending, new"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="colors">Colors (comma-separated):</label>
                    <input
                      type="text"
                      id="colors"
                      name="colors"
                      value={productForm.colors}
                      onChange={handleInputChange}
                      placeholder="e.g. red, blue, black"
                    />
                  </div>
                </div>

                <div className="form-section">
                  <h3>Pricing & Inventory</h3>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="price">Price * (₹):</label>
                      <input
                        type="number"
                        id="price"
                        name="price"
                        value={productForm.price}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="stock">Stock Quantity *:</label>
                      <input
                        type="number"
                        id="stock"
                        name="stock"
                        value={productForm.stock}
                        onChange={handleInputChange}
                        min="0"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="discount.percentage">Discount % (optional):</label>
                      <input
                        type="number"
                        id="discount.percentage"
                        name="discount.percentage"
                        value={productForm.discount.percentage}
                        onChange={handleInputChange}
                        min="0"
                        max="100"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="discount.validTill">Discount Valid Till:</label>
                      <input
                        type="date"
                        id="discount.validTill"
                        name="discount.validTill"
                        value={productForm.discount.validTill}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Images (URLs only) *</h3>
                  
                  {productForm.images.map((image, index) => (
                    <div key={index} className="image-input-group">
                      <div className="form-group">
                        <label htmlFor={`image-${index}`}>Image URL {index + 1}:</label>
                        <input
                          type="url"
                          id={`image-${index}`}
                          value={image}
                          onChange={(e) => handleImageChange(index, e.target.value)}
                          placeholder="https://example.com/image.jpg"
                          required={index === 0}
                        />
                      </div>
                      {productForm.images.length > 1 && (
                        <button
                          type="button"
                          className="remove-image-btn"
                          onClick={() => removeImageField(index)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    className="add-image-btn"
                    onClick={addImageField}
                  >
                    Add Another Image
                  </button>
                </div>

                <div className="form-section">
                  <h3>Physical Properties</h3>
                  
                  <div className="form-group">
                    <label htmlFor="weight">Weight (grams):</label>
                    <input
                      type="number"
                      id="weight"
                      name="weight"
                      value={productForm.weight}
                      onChange={handleInputChange}
                      min="0"
                      step="0.1"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="dimensions.length">Length (cm):</label>
                      <input
                        type="number"
                        id="dimensions.length"
                        name="dimensions.length"
                        value={productForm.dimensions.length}
                        onChange={handleInputChange}
                        min="0"
                        step="0.1"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="dimensions.width">Width (cm):</label>
                      <input
                        type="number"
                        id="dimensions.width"
                        name="dimensions.width"
                        value={productForm.dimensions.width}
                        onChange={handleInputChange}
                        min="0"
                        step="0.1"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="dimensions.height">Height (cm):</label>
                      <input
                        type="number"
                        id="dimensions.height"
                        name="dimensions.height"
                        value={productForm.dimensions.height}
                        onChange={handleInputChange}
                        min="0"
                        step="0.1"
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <div className="form-group">
                    <label htmlFor="status">Status:</label>
                    <select
                      id="status"
                      name="status"
                      value={productForm.status}
                      onChange={handleInputChange}
                    >
                      <option value="active">Active</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="discontinued">Discontinued</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? 'Adding Product...' : 'Add Product'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'my-products' && (
            <div className="my-products-section">
              <h2>My Products</h2>
              
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
              
              {productsLoading ? (
                <div className="loading">Loading your products...</div>
              ) : (
                <>
                  {myProducts.length > 0 ? (
                    <div className="vendor-products-grid">
                      {myProducts.map((product) => (
                        <div key={product.product_id} className="vendor-product-card">
                          <div className="vendor-product-image">
                            <img 
                              src={product.images[0]} 
                              alt={product.name}
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/200x150?text=No+Image';
                              }}
                            />
                            {product.discount && product.discount.percentage && (
                              <div className="discount-badge">
                                -{product.discount.percentage}%
                              </div>
                            )}
                          </div>
                          
                          <div className="vendor-product-info">
                            <h3 className="vendor-product-name">{product.name}</h3>
                            <p className="vendor-product-id">ID: {product.product_id}</p>
                            <p className="vendor-product-sku">SKU: {product.sku}</p>
                            
                            <div className="vendor-product-categories">
                              {product.categories.slice(0, 3).map((category, index) => (
                                <span key={index} className="category-tag">
                                  {category}
                                </span>
                              ))}
                            </div>
                            
                            <div className="vendor-product-price">
                              {product.discount && product.discount.percentage ? (
                                <>
                                  <span className="original-price">
                                    ₹{product.price}
                                  </span>
                                  <span className="discounted-price">
                                    ₹{calculateDiscountedPrice(product.price, product.discount)}
                                  </span>
                                </>
                              ) : (
                                <span className="current-price">₹{product.price}</span>
                              )}
                            </div>
                            
                            <div className="vendor-product-stock">
                              <span className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                                {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock'}
                              </span>
                            </div>
                            
                            <div className="vendor-product-status">
                              <span className={`status-badge status-${product.status}`}>
                                {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                              </span>
                            </div>
                            
                            <div className="vendor-product-actions">
                              <button 
                                className="edit-btn"
                                onClick={() => handleEditProduct(product)}
                              >
                                Edit
                              </button>
                              <button className="delete-btn">Delete</button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="no-products">
                      <p>You haven't added any products yet.</p>
                      <button 
                        className="add-first-product-btn"
                        onClick={() => setActiveTab('add-product')}
                      >
                        Add Your First Product
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Edit Product Modal */}
        {editingProduct && (
          <div className="edit-modal-overlay">
            <div className="edit-modal">
              <div className="edit-modal-header">
                <h3>Edit Product: {editingProduct.name}</h3>
                <button className="close-modal-btn" onClick={handleCloseEdit}>
                  ×
                </button>
              </div>
              
              <div className="edit-modal-content">
                <form onSubmit={handleEditSubmit} className="edit-form">
                  <div className="form-section">
                    <h4>Basic Information</h4>
                    
                    <div className="form-group">
                      <label htmlFor="edit-name">Product Name *:</label>
                      <input
                        type="text"
                        id="edit-name"
                        name="name"
                        value={editForm.name}
                        onChange={handleEditInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="edit-description">Description *:</label>
                      <textarea
                        id="edit-description"
                        name="description"
                        value={editForm.description}
                        onChange={handleEditInputChange}
                        rows="3"
                        required
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="edit-brand">Brand:</label>
                        <input
                          type="text"
                          id="edit-brand"
                          name="brand"
                          value={editForm.brand}
                          onChange={handleEditInputChange}
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="edit-sku">SKU *:</label>
                        <input
                          type="text"
                          id="edit-sku"
                          name="sku"
                          value={editForm.sku}
                          onChange={handleEditInputChange}
                          required
                          disabled
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="edit-categories">Categories * (comma-separated):</label>
                      <input
                        type="text"
                        id="edit-categories"
                        name="categories"
                        value={editForm.categories}
                        onChange={handleEditInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-section">
                    <h4>Pricing & Inventory</h4>
                    
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="edit-price">Price * (₹):</label>
                        <input
                          type="number"
                          id="edit-price"
                          name="price"
                          value={editForm.price}
                          onChange={handleEditInputChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="edit-stock">Stock Quantity *:</label>
                        <input
                          type="number"
                          id="edit-stock"
                          name="stock"
                          value={editForm.stock}
                          onChange={handleEditInputChange}
                          min="0"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="edit-discount-percentage">Discount %:</label>
                        <input
                          type="number"
                          id="edit-discount-percentage"
                          name="discount.percentage"
                          value={editForm.discount.percentage}
                          onChange={handleEditInputChange}
                          min="0"
                          max="100"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="edit-status">Status:</label>
                        <select
                          id="edit-status"
                          name="status"
                          value={editForm.status}
                          onChange={handleEditInputChange}
                        >
                          <option value="active">Active</option>
                          <option value="out_of_stock">Out of Stock</option>
                          <option value="discontinued">Discontinued</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h4>Images (URLs only) *</h4>
                    
                    {editForm.images.map((image, index) => (
                      <div key={index} className="image-input-group">
                        <div className="form-group">
                          <label htmlFor={`edit-image-${index}`}>Image URL {index + 1}:</label>
                          <input
                            type="url"
                            id={`edit-image-${index}`}
                            value={image}
                            onChange={(e) => handleEditImageChange(index, e.target.value)}
                            placeholder="https://example.com/image.jpg"
                            required={index === 0}
                          />
                        </div>
                        {editForm.images.length > 1 && (
                          <button
                            type="button"
                            className="remove-image-btn"
                            onClick={() => removeEditImageField(index)}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                    
                    <button
                      type="button"
                      className="add-image-btn"
                      onClick={addEditImageField}
                    >
                      Add Another Image
                    </button>
                  </div>

                  <div className="edit-modal-actions">
                    <button type="button" className="cancel-btn" onClick={handleCloseEdit}>
                      Cancel
                    </button>
                    <button type="submit" className="update-btn" disabled={editLoading}>
                      {editLoading ? 'Updating...' : 'Update Product'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default VendorDashboard;
