const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const vendorAuthRoutes = require('./routes/vendorAuth');
const productRoutes = require('./routes/products');
const vendorProductRoutes = require('./routes/vendorProducts');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

mongoose.connect('mongodb+srv://mayurmohan2486:LMSLMS@lms.0gvxn.mongodb.net/shop', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/vendor/auth', vendorAuthRoutes);
app.use('/api/vendor/products', vendorProductRoutes);
app.use('/api/products', productRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
