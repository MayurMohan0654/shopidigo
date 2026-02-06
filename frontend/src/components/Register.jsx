import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';
import './VendorAuth.css';

const Register = () => {
  const [userType, setUserType] = useState('customer'); // 'customer' or 'vendor'
  
  // Customer form data
  const [customerFormData, setCustomerFormData] = useState({
    name: '',
    pass: '',
    confirmPass: ''
  });

  // Vendor form data
  const [vendorFormData, setVendorFormData] = useState({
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

  const handleUserTypeChange = (type) => {
    setUserType(type);
    setError('');
  };

  const handleCustomerChange = (e) => {
    setCustomerFormData({
      ...customerFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleVendorChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child, grandchild] = name.split('.');
      if (grandchild) {
        setVendorFormData(prev => ({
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
        setVendorFormData(prev => ({
          ...prev,
          [parent]: {
            ...prev[parent],
            [child]: value
          }
        }));
      }
    } else {
      setVendorFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (userType === 'customer') {
        // Customer registration logic
        if (customerFormData.pass !== customerFormData.confirmPass) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        const response = await fetch('http://localhost:5000/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: customerFormData.name,
            pass: customerFormData.pass
          }),
        });

        const data = await response.json();

        if (response.ok) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
          window.location.href = '/dashboard';
        } else {
          setError(data.message);
        }
      } else {
        // Vendor registration logic
        if (vendorFormData.passwordHash !== vendorFormData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        const { confirmPassword, ...submitData } = vendorFormData;
        
        const response = await fetch('http://localhost:5000/api/vendor/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        });

        const data = await response.json();

        if (response.ok) {
          localStorage.setItem('vendorToken', data.token);
          localStorage.setItem('vendor', JSON.stringify(data.vendor));
          window.location.href = '/vendor/dashboard';
        } else {
          setError(data.message);
        }
      }
    } catch (error) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className={`auth-card ${userType === 'vendor' ? 'vendor-register-card' : ''}`}>
        <h2>Register</h2>
        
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
        
        {userType === 'customer' ? (
          // Customer Registration Form
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Username:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={customerFormData.name}
                onChange={handleCustomerChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="pass">Password:</label>
              <input
                type="password"
                id="pass"
                name="pass"
                value={customerFormData.pass}
                onChange={handleCustomerChange}
                required
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPass">Confirm Password:</label>
              <input
                type="password"
                id="confirmPass"
                name="confirmPass"
                value={customerFormData.confirmPass}
                onChange={handleCustomerChange}
                required
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register as Customer'}
            </button>
          </form>
        ) : (
          // Vendor Registration Form
          <form onSubmit={handleSubmit} className="vendor-register-form">
            <div className="form-section">
              <h3>Basic Information</h3>
              
              <div className="form-group">
                <label htmlFor="name">Business Name:</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={vendorFormData.name}
                  onChange={handleVendorChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ownerName">Owner Name:</label>
                <input
                  type="text"
                  id="ownerName"
                  name="ownerName"
                  value={vendorFormData.ownerName}
                  onChange={handleVendorChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={vendorFormData.email}
                  onChange={handleVendorChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone:</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={vendorFormData.phone}
                  onChange={handleVendorChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="passwordHash">Password:</label>
                <input
                  type="password"
                  id="passwordHash"
                  name="passwordHash"
                  value={vendorFormData.passwordHash}
                  onChange={handleVendorChange}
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
                  value={vendorFormData.confirmPassword}
                  onChange={handleVendorChange}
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
                  value={vendorFormData.address.street}
                  onChange={handleVendorChange}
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
                    value={vendorFormData.address.city}
                    onChange={handleVendorChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address.state">State:</label>
                  <input
                    type="text"
                    id="address.state"
                    name="address.state"
                    value={vendorFormData.address.state}
                    onChange={handleVendorChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address.postalCode">Postal Code:</label>
                  <input
                    type="text"
                    id="address.postalCode"
                    name="address.postalCode"
                    value={vendorFormData.address.postalCode}
                    onChange={handleVendorChange}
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
                    value={vendorFormData.businessDetails.gstNumber}
                    onChange={handleVendorChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="businessDetails.panNumber">PAN Number:</label>
                  <input
                    type="text"
                    id="businessDetails.panNumber"
                    name="businessDetails.panNumber"
                    value={vendorFormData.businessDetails.panNumber}
                    onChange={handleVendorChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="businessDetails.bankAccount.bankName">Bank Name:</label>
                <input
                  type="text"
                  id="businessDetails.bankAccount.bankName"
                  name="businessDetails.bankAccount.bankName"
                  value={vendorFormData.businessDetails.bankAccount.bankName}
                  onChange={handleVendorChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="businessDetails.bankAccount.accountNumber">Account Number:</label>
                  <input
                    type="text"
                    id="businessDetails.bankAccount.accountNumber"
                    name="businessDetails.bankAccount.accountNumber"
                    value={vendorFormData.businessDetails.bankAccount.accountNumber}
                    onChange={handleVendorChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="businessDetails.bankAccount.ifsc">IFSC Code:</label>
                  <input
                    type="text"
                    id="businessDetails.bankAccount.ifsc"
                    name="businessDetails.bankAccount.ifsc"
                    value={vendorFormData.businessDetails.bankAccount.ifsc}
                    onChange={handleVendorChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="notes">Additional Notes:</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={vendorFormData.notes}
                  onChange={handleVendorChange}
                  rows="3"
                />
              </div>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register as Vendor'}
            </button>
          </form>
        )}

        <p>
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
