const dotenv = require('dotenv');
dotenv.config();

const app = require('./app');
const connectDB = require('./config/db');
const seedProducts = require('./seed/products');

const port = process.env.PORT || 5000;
const jwtSecret = process.env.JWT_SECRET;

const startServer = async () => {
  try {
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not set');
    }

    await connectDB();
    await seedProducts();

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
