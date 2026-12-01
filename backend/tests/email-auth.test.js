const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const app = require('../src/app');

test('email login returns a role-bearing JWT and protects the profile', async () => {
  const originalFindOne = User.findOne;
  const originalFindById = User.findById;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'email-auth-test-secret';
  const id = '507f1f77bcf86cd799439011';
  const hash = await bcrypt.hash('ShopAI@123', 10);
  const user = { _id: id, fullName: 'Demo Customer', email: 'demo@shopai.local', role: 'customer', password: hash, addresses: [] };
  User.findOne = ({ email }) => ({ select: async () => email === user.email ? user : null });
  User.findById = async (userId) => userId === id ? user : null;
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const login = (email, password) => fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const success = await login(user.email, 'ShopAI@123');
    assert.equal(success.status, 200);
    const body = await success.json();
    assert.equal(body.user.role, 'customer');
    assert.equal(body.user.password, undefined);
    assert.equal(jwt.verify(body.accessToken, process.env.JWT_SECRET).role, 'customer');
    assert.equal((await login(user.email, 'wrong')).status, 401);
    assert.equal((await login('unknown@shopai.local', 'wrong')).status, 401);
    const profile = await fetch(`${base}/api/profile`, { headers: { authorization: `Bearer ${body.accessToken}` } });
    assert.equal(profile.status, 200);
    const profileBody = await profile.json();
    assert.equal(profileBody.email, user.email);
    assert.equal(profileBody.password, undefined);
  } finally {
    await new Promise(resolve => server.close(resolve));
    User.findOne = originalFindOne;
    User.findById = originalFindById;
    if (originalSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = originalSecret;
  }
});
