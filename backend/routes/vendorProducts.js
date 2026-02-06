const express = require('express');
const jwt = require('jsonwebtoken');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const router = express.Router();

// Middleware to verify vendor token
const verifyVendorToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    if (decoded.type !== 'vendor') {
      return res.status(403).json({ message: 'Access denied. Vendor only.' });
    }

    const vendor = await Vendor.findById(decoded.vendorId);
    if (!vendor || vendor.status !== 'active') {
      return res.status(403).json({ message: 'Vendor account not active' });
    }

    req.vendor = vendor;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Add new product
router.post('/', verifyVendorToken, async (req, res) => {
  try {
    const productData = req.body;
    
    // Check if product_id or SKU already exists
    const existingProduct = await Product.findOne({
      $or: [
        { product_id: productData.product_id },
        { sku: productData.sku }
      ]
    });

    if (existingProduct) {
      return res.status(400).json({ 
        message: 'Product ID or SKU already exists' 
      });
    }

    // Create new product
    const product = new Product(productData);
    await product.save();

    // Add product_id to vendor's products array using the correct field name
    await Vendor.findByIdAndUpdate(
      req.vendor._id,
      { $addToSet: { products: productData.product_id } }, // Use $addToSet to avoid duplicates
      { new: true }
    );

    res.status(201).json({
      message: 'Product added successfully',
      product: {
        product_id: product.product_id,
        name: product.name,
        price: product.price,
        stock: product.stock,
        status: product.status
      }
    });
  } catch (error) {
    console.error('Error adding product:', error); // Add logging for debugging
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// Get vendor's products
router.get('/', verifyVendorToken, async (req, res) => {
  try {
    const products = await Product.find({ 
      product_id: { $in: req.vendor.products } 
    });
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// Update product
router.put('/:product_id', verifyVendorToken, async (req, res) => {
  try {
    const { product_id } = req.params;
    const updateData = req.body;

    // Check if product exists and belongs to this vendor
    const existingProduct = await Product.findOne({ product_id });
    if (!existingProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if vendor owns this product
    if (!req.vendor.products.includes(product_id)) {
      return res.status(403).json({ message: 'Not authorized to edit this product' });
    }

    // If SKU is being changed, check if new SKU already exists
    if (updateData.sku && updateData.sku !== existingProduct.sku) {
      const skuExists = await Product.findOne({ 
        sku: updateData.sku,
        product_id: { $ne: product_id }
      });
      if (skuExists) {
        return res.status(400).json({ message: 'SKU already exists' });
      }
    }

    // Update the product
    const updatedProduct = await Product.findOneAndUpdate(
      { product_id },
      updateData,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Product updated successfully',
      product: {
        product_id: updatedProduct.product_id,
        name: updatedProduct.name,
        price: updatedProduct.price,
        stock: updatedProduct.stock,
        status: updatedProduct.status
      }
    });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;
