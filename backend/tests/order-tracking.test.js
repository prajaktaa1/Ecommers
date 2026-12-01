const { test } = require('node:test');
const assert = require('node:assert/strict');
const Order = require('../src/models/Order');
const { updateOrderStatus, nextStatuses } = require('../src/controllers/orderController');
const response = () => ({ code: 200, status(n) { this.code=n; return this; }, json(body) { this.body=body; return this; } });
test('tracking only advances through allowed transitions and records timestamp', async () => {
  const find = Order.findById, update = Order.findOneAndUpdate;
  try {
    const order = { _id: 'order', status: 'Packed', items: [] };
    Order.findById = async () => order;
    Order.findOneAndUpdate = async (filter, change) => { assert.equal(filter.status, 'Packed'); assert.equal(change.$push.statusHistory.status, 'Shipped'); assert.ok(change.$push.statusHistory.at instanceof Date); return { ...order, status: change.$set.status }; };
    let res=response(); await updateOrderStatus({ params:{id:'order'}, body:{status:'Confirmed'} },res); assert.equal(res.code,400);
    res=response(); await updateOrderStatus({ params:{id:'order'}, body:{status:'Shipped'} },res); assert.equal(res.body.status,'Shipped');
    assert.deepEqual(nextStatuses.Delivered, []); assert.deepEqual(nextStatuses.Cancelled, []);
  } finally { Order.findById=find; Order.findOneAndUpdate=update; }
});
