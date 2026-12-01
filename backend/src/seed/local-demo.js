// Explicitly invoked development utility; never runs during server startup.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Demo account setup is disabled in production.');
  let uri;
  try { uri = new URL(process.env.MONGODB_URI); } catch { throw new Error('A local MONGODB_URI is required.'); }
  if (uri.protocol !== 'mongodb:' || !['localhost', '127.0.0.1', '[::1]'].includes(uri.hostname) ||
      uri.username || uri.password || uri.search || !uri.pathname || uri.pathname === '/') {
    throw new Error('Demo setup requires a direct local MongoDB URI with an explicit database and no options or credentials.');
  }
  await mongoose.connect(uri.href, { serverSelectionTimeoutMS: 5000, directConnection: true });
  const email = 'demo@shopai.local';
  const existing = await User.findOne({ email });
  if (existing && existing.role !== 'customer') throw new Error('The demo email belongs to a non-customer; no changes made.');
  const password = await bcrypt.hash('ShopAI@123', 10);
  if (existing) {
    existing.password = password;
    await existing.save();
  } else {
    await User.create({ fullName: 'Demo Customer', email, password, role: 'customer' });
  }
  console.log('Local demo customer is ready.');
}

main().catch((error) => { console.error('Local demo setup failed:', error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
