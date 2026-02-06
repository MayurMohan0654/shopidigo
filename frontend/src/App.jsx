import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './App.css'
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import VendorDashboard from './components/VendorDashboard';
import CartDashboard from './components/CartDashboard';

// Protected Route Component for Customers
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

// Protected Route Component for Vendors
const VendorProtectedRoute = ({ children }) => {
  const vendorToken = localStorage.getItem('vendorToken');
  return vendorToken ? children : <Navigate to="/login" replace />;
};

// Dashboard Component (temporary)
const DashboardWrapper = () => {
  return <Dashboard />;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isVendorAuthenticated, setIsVendorAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const vendorToken = localStorage.getItem('vendorToken');
    
    if (token) {
      setIsAuthenticated(true);
    }
    if (vendorToken) {
      setIsVendorAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/" 
            element={
              isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              isVendorAuthenticated ?
              <Navigate to="/vendor/dashboard" replace /> :
              <Navigate to="/login" replace />
            } 
          />
          <Route 
            path="/login" 
            element={
              isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              isVendorAuthenticated ?
              <Navigate to="/vendor/dashboard" replace /> :
              <Login />
            } 
          />
          <Route 
            path="/register" 
            element={
              isAuthenticated ? 
              <Navigate to="/dashboard" replace /> : 
              isVendorAuthenticated ?
              <Navigate to="/vendor/dashboard" replace /> :
              <Register />
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardWrapper />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/vendor/dashboard" 
            element={
              <VendorProtectedRoute>
                <VendorDashboard />
              </VendorProtectedRoute>
            } 
          />
          <Route 
            path="/cart" 
            element={
              <ProtectedRoute>
                <CartDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  )
}

export default App

