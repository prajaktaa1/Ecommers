const { test } = require('node:test');
const assert = require('node:assert/strict');
const SavedLook = require('../src/models/SavedLook');
const Product = require('../src/models/Product');
const { createLook, listLooks, deleteLook } = require('../src/controllers/savedLookController');
const response = () => ({ code:200, status(n){this.code=n;return this}, json(body){this.body=body;return this}, end(){return this} });
test('saved looks validate catalogue IDs and scope reads and deletion to the JWT owner', async () => {
  const originals=[SavedLook.create,SavedLook.find,SavedLook.findOneAndDelete,Product.find];
  try {
    Product.find=()=>({lean:async()=>[{id:'one',price:100,stock:0}]});
    let created; SavedLook.create=async value=>(created={...value,_id:'look'});
    const req={user:{userId:'user-a'},body:{name:'<b>Look</b>',productIds:['one']}};
    let res=response(); await createLook(req,res); assert.equal(res.code,201); assert.equal(created.user,'user-a'); assert.equal(created.name,'Look');
    res=response(); await createLook({...req,body:{name:'Look',productIds:['missing']}},res); assert.equal(res.code,400);
    SavedLook.find=query=>({sort:()=>({lean:async()=>{assert.equal(query.user,'user-a');return [{_id:'look',productIds:['one','gone']}]}})});
    res=response(); await listLooks({user:{userId:'user-a'}},res); assert.equal(res.body[0].total,100); assert.equal(res.body[0].products[1].unavailable,true);
    SavedLook.findOneAndDelete=async query=>{assert.equal(query.user,'user-b');return null};
    res=response(); await deleteLook({user:{userId:'user-b'},params:{id:'507f1f77bcf86cd799439011'}},res); assert.equal(res.code,404);
  } finally { [SavedLook.create,SavedLook.find,SavedLook.findOneAndDelete,Product.find]=originals; }
});
