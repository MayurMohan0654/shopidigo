import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';
const SERVER_URI = import.meta.env.VITE_SERVER_URI;


const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState([]);
  const [imageErrors, setImageErrors] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    loadCartFromStorage();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredProducts([]);
      setIsSearching(false);
    } else {
      filterProducts(searchTerm);
      setIsSearching(true);
    }
  }, [searchTerm, products]);

  // Load cart from localStorage
  const loadCartFromStorage = () => {
    const savedCart = localStorage.getItem(`cart_${user.id}`);
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  // Save cart to localStorage
  const saveCartToStorage = (cartItems) => {
    localStorage.setItem(`cart_${user.id}`, JSON.stringify(cartItems));
  };

  // Get total cart items count
  const getCartItemsCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  // Add product to cart
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product_id === product.product_id);
    
    let updatedCart;
    if (existingItem) {
      updatedCart = cart.map(item =>
        item.product_id === product.product_id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    } else {
      updatedCart = [...cart, {
        product_id: product.product_id,
        name: product.name,
        price: product.price,
        image: product.images[0],
        brand: product.brand,
        discount: product.discount,
        quantity: 1,
        stock: product.stock
      }];
    }
    
    setCart(updatedCart);
    saveCartToStorage(updatedCart);
  };

  // Navigate to cart
  const goToCart = () => {
    navigate('/cart');
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${SERVER_URI}/api/products`);
      const data = await response.json();
      
      if (response.ok) {
        setProducts(data);
      } else {
        setError('Failed to fetch products');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const calculateDiscountedPrice = (price, discount) => {
    if (discount && discount.percentage) {
      return price - (price * discount.percentage / 100);
    }
    return price;
  };

  // Handle image error
  const handleImageError = (productId, e) => {
    if (!imageErrors.has(productId)) {
      setImageErrors(prev => new Set(prev).add(productId));
      e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
    }
  };

  // Filter products by category
  const filterProducts = (term) => {
    const filtered = products.filter(product =>
      product.categories.some(category =>
        category.toLowerCase().includes(term.toLowerCase())
      ) ||
      product.name.toLowerCase().includes(term.toLowerCase()) ||
      product.brand.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredProducts(filtered);
  };

  // Handle search input
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Clear search
  const clearSearch = () => {
    setSearchTerm('');
    setFilteredProducts([]);
    setIsSearching(false);
  };

  // Get products to display
  const productsToDisplay = isSearching ? filteredProducts : products;

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Welcome, {user.name}!</h1>
          <div className="header-actions">
            <button className="cart-btn" onClick={goToCart}>
              <span className="cart-icon">🛒</span>
              {getCartItemsCount() > 0 && (
                <span className="cart-count">{getCartItemsCount()}</span>
              )}
              Cart
            </button>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="products-section">
          <div className="section-header">
            <h2>{isSearching ? 'Search Results' : 'Our Products'}</h2>
            
            {/* Search Bar */}
            <div className="search-container">
              <div className="search-bar">
                <input
                  type="text"
                  placeholder="Search by category, product name, or brand..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="search-input"
                />
                <span className="search-icon">🔍</span>
                {searchTerm && (
                  <button className="clear-search-btn" onClick={clearSearch}>
                    ×
                  </button>
                )}
              </div>
              
              {isSearching && (
                <div className="search-info">
                  <span>
                    {filteredProducts.length} result{filteredProducts.length !== 1 ? 's' : ''} found for "{searchTerm}"
                  </span>
                  <button className="show-all-btn" onClick={clearSearch}>
                    Show All Products
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="products-grid">
            {productsToDisplay.map((product) => (
              <div key={product.product_id} className="product-card">
                <div className="product-image">
                  <img 
                    src={imageErrors.has(product.product_id) 
                      ? 'https://via.placeholder.com/300x200?text=No+Image'
                      : product.images[0]
                    } 
                    alt={product.name}
                    onError={(e) => handleImageError(product.product_id, e)}
                  />
                  {product.discount && product.discount.percentage && (
                    <div className="discount-badge">
                      -{product.discount.percentage}%
                    </div>
                  )}
                </div>
                
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-brand">{product.brand}</p>
                  <p className="product-description">
                    {product.description.length > 100 
                      ? `${product.description.substring(0, 100)}...` 
                      : product.description
                    }
                  </p>
                  
                  <div className="product-categories">
                    {product.categories.slice(0, 3).map((category, index) => (
                      <span key={index} className="category-tag">
                        {category}
                      </span>
                    ))}
                  </div>
                  
                  <div className="product-rating">
                    <span className="rating-stars">
                      {'★'.repeat(Math.floor(product.rating.average))}
                      {'☆'.repeat(5 - Math.floor(product.rating.average))}
                    </span>
                    <span className="rating-text">
                      ({product.rating.count} reviews)
                    </span>
                  </div>
                  
                  <div className="product-price">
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
                  
                  <div className="product-stock">
                    {product.stock > 0 ? (
                      <span className="in-stock">In Stock ({product.stock})</span>
                    ) : (
                      <span className="out-of-stock">Out of Stock</span>
                    )}
                  </div>
                  
                  <button 
                    className="add-to-cart-btn"
                    disabled={product.stock === 0}
                    onClick={() => addToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {productsToDisplay.length === 0 && !error && (
            <div className="no-products">
              {isSearching ? (
                <>
                  <div className="no-results-icon">🔍</div>
                  <h3>No products found</h3>
                  <p>No products match your search for "<strong>{searchTerm}</strong>"</p>
                  <button className="clear-search-btn-large" onClick={clearSearch}>
                    View All Products
                  </button>
                </>
              ) : (
                'No products available'
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;