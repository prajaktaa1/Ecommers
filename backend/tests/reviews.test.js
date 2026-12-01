const { test } = require('node:test');
const assert = require('node:assert/strict');
const Review = require('../src/models/Review');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const { createReview } = require('../src/controllers/reviewController');
const response = () => ({ code:200, status(n){this.code=n;return this}, json(body){this.body=body;return this} });
test('reviews require a customer-owned qualifying order, sanitize text and reject duplicates', async () => {
  const originals = [Review.create, Order.exists, Product.exists];
  try {
    Product.exists = async () => true;
    let query; Order.exists = async q => { query=q; return false; };
    const req={ user:{userId:'customer-a',role:'customer'}, params:{id:'sku'}, body:{orderId:'507f1f77bcf86cd799439011',rating:5,text:'<b>Nice</b>'} };
    let res=response(); await createReview(req,res); assert.equal(res.code,403); assert.equal(query.user,'customer-a'); assert.equal(query['items.productId'],'sku');
    Order.exists=async()=>true; Review.create=async value=>value;
    res=response(); await createReview(req,res); assert.equal(res.code,201); assert.equal(res.body.text,'Nice');
    Review.create=async()=>{ const error=new Error(); error.code=11000; throw error; };
    res=response(); await createReview(req,res); assert.equal(res.code,409);
    res=response(); await createReview({...req,user:{role:'admin'}},res); assert.equal(res.code,403);
  } finally { [Review.create,Order.exists,Product.exists]=originals; }
});
