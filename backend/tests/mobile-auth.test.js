const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../src/models/User');
const { mobileLogin } = require('../src/controllers/authController');

const originalFind = User.find;
const originalCreate = User.create;
const originalSecret = process.env.JWT_SECRET;
process.env.JWT_SECRET = 'mobile-auth-test-secret';
after(() => { User.find = originalFind; User.create = originalCreate; process.env.JWT_SECRET = originalSecret; });

function response() {
  return { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('mobile login finds an existing customer and preserves its JWT identity', async () => {
  const id = '507f1f77bcf86cd799439011';
  User.find = (query) => ({ limit: async () => {
    assert.ok(query.phone.$in.includes('+919876543210'));
    return [{ _id: id, role: 'customer', fullName: 'Customer', email: 'customer@example.com' }];
  } });
  const res = response();
  await mobileLogin({ body: { phone: '9876543210' } }, res);
  assert.equal(res.code, 200);
  assert.equal(jwt.verify(res.body.accessToken, process.env.JWT_SECRET).userId, id);
});

test('new mobile users receive signup prompt and normalized phone is saved on creation', async () => {
  User.find = () => ({ limit: async () => [] });
  let created;
  User.create = async (payload) => { created = payload; return { _id: '507f1f77bcf86cd799439012', ...payload }; };
  const prompt = response();
  await mobileLogin({ body: { phone: '9876543211' } }, prompt);
  assert.equal(prompt.body.requiresRegistration, true);
  assert.equal(created, undefined);
  const signup = response();
  await mobileLogin({ body: { phone: '+919876543211', fullName: 'New Customer', email: '' } }, signup);
  assert.equal(created.phone, '+919876543211');
  assert.equal(created.email, undefined);
  assert.equal(jwt.verify(signup.body.accessToken, process.env.JWT_SECRET).role, 'customer');
});

test('mobile-only login rejects privileged accounts and malformed numbers', async () => {
  User.find = () => ({ limit: async () => [{ role: 'admin' }] });
  const admin = response();
  await mobileLogin({ body: { phone: '9876543210' } }, admin);
  assert.equal(admin.code, 403);
  const invalid = response();
  await mobileLogin({ body: { phone: '123' } }, invalid);
  assert.equal(invalid.code, 400);
});
