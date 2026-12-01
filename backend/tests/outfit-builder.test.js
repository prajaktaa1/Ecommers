const { test } = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../src/models/Product');
const { buildOutfit } = require('../src/controllers/outfitBuilderController');
const response = () => ({ code:200, status(n){this.code=n;return this}, json(body){this.body=body;return this} });
const product=(id,category,subcategory,price,extra={})=>({id,name:id,category,subcategory,price,stock:1,rating:4,discount:0,image:'/x',material:'Cotton',color:[],size:[],occasion:[],tags:[],...extra});
test('outfit builder uses in-stock catalogue products and respects the full budget', async () => {
  const findOne=Product.findOne, find=Product.find;
  try {
    const base=product('saree','Sarees','Sarees',500);
    const products=[product('earrings','Jewellery','Earrings',200),product('heels','Footwear','Heels',300),product('bag','Bags','Clutches',500),product('missing','Beauty','Makeup',1,{stock:0})];
    Product.findOne=()=>({lean:async()=>base}); Product.find=()=>({lean:async()=>products});
    let res=response(); await buildOutfit({params:{id:'saree'},query:{budget:'1000'}},res);
    assert.equal(res.code,200); const selected=res.body.slots.map(s=>s.options.find(p=>p.id===s.selectedId));
    assert.ok(selected.reduce((sum,p)=>sum+p.price,base.price)<=1000); assert.ok(selected.every(p=>p.stock>0));
    res=response(); await buildOutfit({params:{id:'saree'},query:{budget:'100'}},res); assert.equal(res.code,400);
  } finally { Product.findOne=findOne; Product.find=find; }
});
test('child outfit options exclude products with incompatible ages', async () => {
  const findOne=Product.findOne, find=Product.find;
  try {
    Product.findOne=()=>({lean:async()=>product('baby','Baby & Kids','Baby Clothing',100,{audience:'baby-toddler',ageRange:'1-2'})});
    Product.find=()=>({lean:async()=>[product('good','Baby & Kids','Baby Footwear',30,{ageRange:'1-2'}),product('wrong','Baby & Kids','Baby Footwear',20,{ageRange:'8-9'})]});
    const res=response(); await buildOutfit({params:{id:'baby'},query:{}},res);
    assert.ok(res.body.slots.flatMap(s=>s.options).every(p=>p.id!=='wrong'));
  } finally { Product.findOne=findOne; Product.find=find; }
});
