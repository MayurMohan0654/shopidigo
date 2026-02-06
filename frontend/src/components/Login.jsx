import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';
const SERVER_URI = import.meta.env.VITE_SERVER_URI;

const Login = () => {
  const [userType, setUserType] = useState('customer'); // 'customer' or 'vendor'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    pass: '',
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

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setFormData({
      name: '',
      email: '',
      pass: '',
      passwordHash: ''
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const apiEndpoint = userType === 'vendor' 
        ? `${SERVER_URI}/api/vendor/auth/login`
        : `${SERVER_URI}/api/auth/login`;

      const loginData = userType === 'vendor'
        ? { email: formData.email, passwordHash: formData.passwordHash }
        : { name: formData.name, pass: formData.pass };

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (response.ok) {
        if (userType === 'vendor') {
          // Store vendor token and data
          localStorage.setItem('vendorToken', data.token);
          localStorage.setItem('vendor', JSON.stringify(data.vendor));
          window.location.href = '/vendor/dashboard';
        } else {
          // Store customer token and data
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          window.location.href = '/dashboard';
        }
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
        <h2>Login</h2>
        
        {/* User Type Selection */}
        <div className="user-type-selector">
          <button
            type="button"
            className={`type-btn ${userType === 'customer' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('customer')}
          >
            Customer
          </button>
          <button
            type="button"
            className={`type-btn ${userType === 'vendor' ? 'active' : ''}`}
            onClick={() => handleUserTypeChange('vendor')}
          >
            Vendor
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          {userType === 'customer' ? (
            <div className="form-group">
              <label htmlFor="name">Username:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          ) : (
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
          )}

          <div className="form-group">
            <label htmlFor={userType === 'vendor' ? 'passwordHash' : 'pass'}>Password:</label>
            <input
              type="password"
              id={userType === 'vendor' ? 'passwordHash' : 'pass'}
              name={userType === 'vendor' ? 'passwordHash' : 'pass'}
              value={userType === 'vendor' ? formData.passwordHash : formData.pass}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : `Login as ${userType}`}
          </button>
        </form>

        <p>
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
