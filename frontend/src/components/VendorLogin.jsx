import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';
const SERVER_URI = import.meta.env.VITE_SERVER_URI;

const VendorLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    passwordHash: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${SERVER_URI}/api/vendor/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        // Store token and vendor data
        localStorage.setItem('vendorToken', data.token);
        localStorage.setItem('vendor', JSON.stringify(data.vendor));
        
        // Redirect to vendor dashboard
        window.location.href = '/vendor/dashboard';
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Vendor Login</h2>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="passwordHash">Password:</label>
            <input
              type="password"
              id="passwordHash"
              name="passwordHash"
              value={formData.passwordHash}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login as Vendor'}
          </button>
        </form>

        <p>
          Don't have a vendor account? <Link to="/vendor/register">Register here</Link>
        </p>
        <p>
          Are you a customer? <Link to="/login">Customer Login</Link>
        </p>
      </div>
    </div>
  );
};

export default VendorLogin;
