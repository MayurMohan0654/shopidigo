import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartDashboard.css';

const CartDashboard = () => {
  const [cart, setCart] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    loadCartFromStorage();
  }, []);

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

  // Update quantity
  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const updatedCart = cart.map(item =>
      item.product_id === productId
        ? { ...item, quantity: newQuantity }
        : item
    );
    setCart(updatedCart);
    saveCartToStorage(updatedCart);
  };

  // Remove item from cart
  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(item => item.product_id !== productId);
    setCart(updatedCart);
    saveCartToStorage(updatedCart);
  };

  // Calculate discounted price
  const calculateDiscountedPrice = (price, discount) => {
    if (discount && discount.percentage) {
      return price - (price * discount.percentage / 100);
    }
    return price;
  };

  // Get item price (with discount if applicable)
  const getItemPrice = (item) => {
    return calculateDiscountedPrice(item.price, item.discount);
  };

  // Calculate subtotal for an item
  const getItemSubtotal = (item) => {
    return getItemPrice(item) * item.quantity;
  };

  // Calculate total price
  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + getItemSubtotal(item), 0);
  };

  // Get total items count
  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const goBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handlePlaceOrder = () => {
    // Placeholder for place order functionality
    alert('Place Order functionality will be implemented next!');
  };

  return (
    <div className="cart-dashboard">
      <header className="cart-header">
        <div className="header-content">
          <div className="header-left">
            <button className="back-btn" onClick={goBackToDashboard}>
              ← Back to Products
            </button>
            <h1>My Cart</h1>
          </div>
          <div className="header-actions">
            <span className="user-info">Welcome, {user.name}!</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="cart-main">
        {cart.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some products to your cart to see them here.</p>
            <button className="continue-shopping-btn" onClick={goBackToDashboard}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              <h2>Cart Items ({getTotalItems()} items)</h2>
              
              {cart.map((item) => (
                <div key={item.product_id} className="cart-item">
                  <div className="item-image">
                    <img 
                      src={item.image} 
                      alt={item.name}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/100x80?text=No+Image';
                      }}
                    />
                  </div>
                  
                  <div className="item-details">
                    <h3 className="item-name">{item.name}</h3>
                    <p className="item-brand">{item.brand}</p>
                    
                    <div className="item-price">
                      {item.discount && item.discount.percentage ? (
                        <>
                          <span className="original-price">₹{item.price}</span>
                          <span className="discounted-price">₹{getItemPrice(item)}</span>
                          <span className="discount-info">({item.discount.percentage}% off)</span>
                        </>
                      ) : (
                        <span className="current-price">₹{item.price}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="item-quantity">
                    <label>Quantity:</label>
                    <div className="quantity-controls">
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-display">{item.quantity}</span>
                      <button 
                        className="qty-btn"
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        disabled={item.quantity >= item.stock}
                      >
                        +
                      </button>
                    </div>
                    <small className="stock-info">Max: {item.stock}</small>
                  </div>
                  
                  <div className="item-subtotal">
                    <strong>₹{getItemSubtotal(item).toFixed(2)}</strong>
                  </div>
                  
                  <div className="item-actions">
                    <button 
                      className="remove-btn"
                      onClick={() => removeFromCart(item.product_id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="cart-summary">
              <div className="summary-card">
                <h3>Order Summary</h3>
                
                <div className="summary-line">
                  <span>Items ({getTotalItems()}):</span>
                  <span>₹{getTotalPrice().toFixed(2)}</span>
                </div>
                
                <div className="summary-line">
                  <span>Shipping:</span>
                  <span>FREE</span>
                </div>
                
                <div className="summary-line total-line">
                  <span><strong>Total:</strong></span>
                  <span><strong>₹{getTotalPrice().toFixed(2)}</strong></span>
                </div>
                
                <button 
                  className="place-order-btn"
                  onClick={handlePlaceOrder}
                  disabled={cart.length === 0}
                >
                  Place Order
                </button>
                
                <button 
                  className="continue-shopping-btn"
                  onClick={goBackToDashboard}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CartDashboard;
