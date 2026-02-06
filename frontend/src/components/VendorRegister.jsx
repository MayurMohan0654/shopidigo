import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';
import './VendorAuth.css';

const SERVER_URI = import.meta.env.VITE_SERVER_URI;

const VendorRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    email: '',
    phone: '',
    passwordHash: '',
    confirmPassword: '',
    address: {
      street: '',
      city: '',
      state: '',
      postalCode: ''
    },
    businessDetails: {
      gstNumber: '',
      panNumber: '',
      bankAccount: {
        accountNumber: '',
        ifsc: '',
        bankName: ''
      }
    },
    notes: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child, grandchild] = name.split('.');
      if (grandchild) {
        setFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: {
              ...prev[parent][child],
              [grandchild]: value
            }
          }
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate password confirmation
    if (formData.passwordHash !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...submitData } = formData;
      
      const response = await fetch(`${SERVER_URI}/api/vendor/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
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
      <div className="auth-card vendor-register-card">
        <h2>Vendor Registration</h2>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="vendor-register-form">
          <div className="form-section">
            <h3>Basic Information</h3>
            
            <div className="form-group">
              <label htmlFor="name">Business Name:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="ownerName">Owner Name:</label>
              <input
                type="text"
                id="ownerName"
                name="ownerName"
                value={formData.ownerName}
                onChange={handleChange}
                required
              />
            </div>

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
              <label htmlFor="phone">Phone:</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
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
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password:</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-section">
            <h3>Business Address</h3>
            
            <div className="form-group">
              <label htmlFor="address.street">Street Address:</label>
              <input
                type="text"
                id="address.street"
                name="address.street"
                value={formData.address.street}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="address.city">City:</label>
                <input
                  type="text"
                  id="address.city"
                  name="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="address.state">State:</label>
                <input
                  type="text"
                  id="address.state"
                  name="address.state"
                  value={formData.address.state}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="address.postalCode">Postal Code:</label>
                <input
                  type="text"
                  id="address.postalCode"
                  name="address.postalCode"
                  value={formData.address.postalCode}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Business Details (Optional)</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="businessDetails.gstNumber">GST Number:</label>
                <input
                  type="text"
                  id="businessDetails.gstNumber"
                  name="businessDetails.gstNumber"
                  value={formData.businessDetails.gstNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="businessDetails.panNumber">PAN Number:</label>
                <input
                  type="text"
                  id="businessDetails.panNumber"
                  name="businessDetails.panNumber"
                  value={formData.businessDetails.panNumber}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="businessDetails.bankAccount.bankName">Bank Name:</label>
              <input
                type="text"
                id="businessDetails.bankAccount.bankName"
                name="businessDetails.bankAccount.bankName"
                value={formData.businessDetails.bankAccount.bankName}
                onChange={handleChange}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="businessDetails.bankAccount.accountNumber">Account Number:</label>
                <input
                  type="text"
                  id="businessDetails.bankAccount.accountNumber"
                  name="businessDetails.bankAccount.accountNumber"
                  value={formData.businessDetails.bankAccount.accountNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="businessDetails.bankAccount.ifsc">IFSC Code:</label>
                <input
                  type="text"
                  id="businessDetails.bankAccount.ifsc"
                  name="businessDetails.bankAccount.ifsc"
                  value={formData.businessDetails.bankAccount.ifsc}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="notes">Additional Notes:</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register as Vendor'}
          </button>
        </form>

        <p>
          Already have a vendor account? <Link to="/vendor/login">Login here</Link>
        </p>
        <p>
          Are you a customer? <Link to="/register">Customer Registration</Link>
        </p>
      </div>
    </div>
  );
};

export default VendorRegister;
