const express = require('express');
const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');
const router = express.Router();

// Generate unique vendor ID
const generateVendorId = () => {
  const prefix = 'VEN';
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return prefix + randomNum;
};

// Vendor Register route
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      ownerName,
      email,
      phone,
      passwordHash,
      address,
      businessDetails,
      notes
    } = req.body;

    // Check if vendor already exists
    const existingVendor = await Vendor.findOne({ email });
    if (existingVendor) {
      return res.status(400).json({ message: 'Vendor already exists with this email' });
    }

    // Generate unique vendor_id
    let vendor_id;
    let isUnique = false;
    while (!isUnique) {
      vendor_id = generateVendorId();
      const existingId = await Vendor.findOne({ vendor_id });
      if (!existingId) isUnique = true;
    }

    // Create new vendor
    const vendor = new Vendor({
      vendor_id,
      name,
      ownerName,
      email,
      phone,
      passwordHash,
      address,
      businessDetails,
      products: [],
      ratings: { average: 0, count: 0 },
      status: 'active',
      notes: notes || ''
    });

    await vendor.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        vendorId: vendor._id, 
        vendor_id: vendor.vendor_id,
        email: vendor.email,
        type: 'vendor'
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Vendor registered successfully',
      token,
      vendor: {
        id: vendor._id,
        vendor_id: vendor.vendor_id,
        name: vendor.name,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        status: vendor.status
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Vendor Login route
router.post('/login', async (req, res) => {
  try {
    const { email, passwordHash } = req.body;

    // Find vendor by email
    const vendor = await Vendor.findOne({ email });
    if (!vendor) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if vendor is active
    if (vendor.status !== 'active') {
      return res.status(403).json({ message: 'Vendor account is suspended or banned' });
    }

    // Check password
    const isPasswordValid = await vendor.comparePassword(passwordHash);
    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        vendorId: vendor._id, 
        vendor_id: vendor.vendor_id,
        email: vendor.email,
        type: 'vendor'
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Vendor login successful',
      token,
      vendor: {
        id: vendor._id,
        vendor_id: vendor.vendor_id,
        name: vendor.name,
        ownerName: vendor.ownerName,
        email: vendor.email,
        phone: vendor.phone,
        status: vendor.status,
        products: vendor.products,
        ratings: vendor.ratings
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get vendor profile
router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const vendor = await Vendor.findById(decoded.vendorId).select('-passwordHash');

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json(vendor);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
