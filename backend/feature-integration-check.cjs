const mongoose=require('mongoose'), crypto=require('crypto'), jwt=require('jsonwebtoken'), assert=require('assert/strict');
async function main(){
  const db=`shopai_feature_test_${crypto.randomBytes(12).toString('hex')}`; let server;
  process.env.JWT_SECRET=crypto.randomBytes(32).toString('hex');
  try{
    await mongoose.connect(`mongodb://127.0.0.1:27017/${db}`,{serverSelectionTimeoutMS:5000});
    const User=require('./src/models/User'),Product=require('./src/models/Product'),Review=require('./src/models/Review');
    const a=await User.create({fullName:'Test A',email:'a@test.invalid'}),b=await User.create({fullName:'Test B',email:'b@test.invalid'});
    await Review.init();
    const products=Array.from({length:12},(_,i)=>({id:`test-${i}`,name:`Test ${i}`,category:i===0?'Sarees':'Jewellery',subcategory:i===0?'Sarees':'Earrings',audience:'women',price:1000,discount:0,size:['S'],color:['Red'],material:'Cotton',occasion:['Everyday'],tags:[],stock:5,rating:4,image:'/x'}));
    await Product.insertMany(products);
    server=require('./src/app').listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
    const url=`http://127.0.0.1:${server.address().port}`;
    const token=(user,role='customer')=>jwt.sign({userId:String(user._id),role},process.env.JWT_SECRET);
    const request=async(method,route,body,user=a,role='customer')=>{const r=await fetch(url+route,{method,headers:{authorization:`Bearer ${token(user,role)}`,...(body?{'content-type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});const t=await r.text();return {status:r.status,body:t?JSON.parse(t):null}};
    for(let i=0;i<12;i++) assert.equal((await request('POST',`/api/profile/recently-viewed/test-${i}`,{})).status,204);
    await request('POST','/api/profile/recently-viewed/test-5',{});
    const viewed=await request('GET','/api/profile/recently-viewed');assert.equal(viewed.body.length,10);assert.equal(viewed.body[0].id,'test-5');assert.equal(new Set(viewed.body.map(x=>x.id)).size,10);assert.equal((await request('GET','/api/profile/recently-viewed',undefined,b)).body.length,0);
    await request('POST','/api/cart',{productId:'test-0',quantity:2});
    const quote=await request('POST','/api/orders/coupon/validate',{code:'WELCOME20'});assert.equal(quote.body.total,1600);
    const address={fullName:'Test',email:'a@test.invalid',phone:'9876543210',address:'Test',city:'Pune',state:'Maharashtra',pincode:'411045'};
    const created=await request('POST','/api/orders',{address,paymentMethod:'cod',couponCode:'WELCOME20'});assert.equal(created.status,201);assert.equal(created.body.total,1600);assert.equal(created.body.paymentStatus,'Pending');
    assert.equal((await request('GET',`/api/orders/${created.body.id}`,undefined,b)).status,404);
    assert.equal((await request('PATCH',`/api/orders/admin/${created.body.id}/status`,{status:'Packed'})).status,403);
    assert.equal((await request('PATCH',`/api/orders/admin/${created.body.id}/status`,{status:'Packed'},a,'admin')).body.status,'Packed');
    assert.equal((await request('PATCH',`/api/orders/admin/${created.body.id}/status`,{status:'Confirmed'},a,'admin')).status,400);
    const review={orderId:created.body.id,rating:5,text:'<b>Great</b>'};
    assert.equal((await request('POST','/api/products/test-0/reviews',review,b)).status,403);
    assert.equal((await request('POST','/api/products/test-0/reviews',review)).status,201);
    assert.equal((await request('POST','/api/products/test-0/reviews',review)).status,409);
    assert.equal((await request('GET','/api/products/test-0/reviews')).body.reviews[0].text,'Great');
    const look=await request('POST','/api/saved-looks',{name:'Test Look',productIds:['test-0','test-1']});assert.equal(look.status,201);
    assert.equal((await request('GET','/api/saved-looks',undefined,b)).body.length,0);
    assert.equal((await request('DELETE',`/api/saved-looks/${look.body.id}`,undefined,b)).status,404);
    const builder=await request('GET','/api/ai/outfit-builder/test-0?budget=2000');assert.equal(builder.status,200);assert.ok(builder.body.slots.length>0);
    console.log('Live MongoDB integration: all six features PASS');
  }finally{
    if(server)await new Promise(r=>server.close(r));
    if(mongoose.connection.readyState===1&&mongoose.connection.name===db&&/^shopai_feature_test_[a-f0-9]{24}$/.test(db))await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
