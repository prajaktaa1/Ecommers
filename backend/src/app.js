const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const orderRoutes = require('./routes/orderRoutes');
const profileRoutes = require('./routes/profileRoutes');
const aiRoutes = require('./routes/aiRoutes');
const tryOnRoutes = require('./routes/tryOnRoutes');
const savedLookRoutes = require('./routes/savedLookRoutes');

const app = express();

app.use(
  cors({
    origin: '*'
  })
);
app.use('/api/try-on', express.json({ limit: '6mb' }), tryOnRoutes);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'ShopAI backend is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/saved-looks', savedLookRoutes);
app.use('/api/ai', aiRoutes);

module.exports = app;
