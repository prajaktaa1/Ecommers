const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const check = (label, condition) => { console.log(`${label}: ${condition ? 'PASS' : 'FAIL'}`); if (!condition) process.exitCode = 1; };
async function main() {
  const dbName = `shopai_smoketest_${crypto.randomBytes(8).toString('hex')}`;
  process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  let server, browser, ws;
  try {
    await mongoose.connect(`mongodb://127.0.0.1:27017/${dbName}`, { serverSelectionTimeoutMS: 5000 });
    const User = require('../src/models/User');
    const Product = require('../src/models/Product');
    await User.create([{ fullName: 'Smoke Existing', email: 'existing@smoke.invalid', phone: '+919876501001', role: 'customer' }, { fullName: 'Smoke Admin', email: 'admin@smoke.invalid', phone: '+919876501003', role: 'admin' }]);
    await Product.create({ id:'smoke-item', name:'Smoke Item', category:'Women', subcategory:'Sarees', audience:'women', price:100, discount:0, size:['S'], color:['Red'], material:'Cotton', occasion:['Everyday'], tags:['smoke'], stock:5, rating:4, image:'/images/catalogue-saree.jpg' });
    server = require('../src/app').listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const api = `http://127.0.0.1:${server.address().port}`;
    const request = async (route, method = 'GET', body, token) => {
      const r = await fetch(api + route, { method, headers: { ...(body ? { 'Content-Type':'application/json' } : {}), ...(token ? { Authorization:`Bearer ${token}` } : {}) }, ...(body ? { body:JSON.stringify(body) } : {}) });
      const text = await r.text(); return { status:r.status, body:text ? JSON.parse(text) : null };
    };
    const admin = await request('/api/auth/mobile-login', 'POST', { phone:'9876501003' });
    check('Admin blocked from mobile login', admin.status === 403);
    const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'shopai-smoke-browser-'));
    browser = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', ['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=0',`--user-data-dir=${profileDir}`,'about:blank'], { windowsHide:true, stdio:'ignore' });
    const portFile = path.join(profileDir, 'DevToolsActivePort');
    for (let i=0; i<100 && !fs.existsSync(portFile); i++) await delay(200);
    if (!fs.existsSync(portFile)) throw new Error('Chrome unavailable');
    const port = fs.readFileSync(portFile,'utf8').split(/\r?\n/)[0];
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve,reject) => { ws.onopen=resolve; ws.onerror=reject; });
    let id=0, firebaseLoaded=false;
    const pending = new Map();
    ws.onmessage = event => {
      const m=JSON.parse(event.data);
      if (m.id && pending.has(m.id)) { const p=pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
      if (m.method === 'Fetch.requestPaused') {
        const url=m.params.request.url;
        ws.send(JSON.stringify({ id:++id, method:'Fetch.continueRequest', params:{ requestId:m.params.requestId, url:url.replace('http://localhost:5000',api) } }));
      }
      if (m.method === 'Network.requestWillBeSent' && /firebase|identitytoolkit|recaptcha/i.test(m.params.request.url)) firebaseLoaded=true;
    };
    const call=(method,params={})=>new Promise((resolve,reject)=>{ const key=++id; pending.set(key,{resolve,reject}); ws.send(JSON.stringify({id:key,method,params})); setTimeout(()=>{ if(pending.delete(key)) reject(new Error('Browser timeout')); },15000).unref(); });
    const evaluate=async expression => { const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails) throw new Error('Browser evaluation failed'); return r.result.value; };
    const waitFor=async expression => { for(let i=0;i<100;i++){ if(await evaluate(expression)) return true; await delay(150); } return false; };
    await call('Network.enable');
    await call('Fetch.enable',{patterns:[{urlPattern:'http://localhost:5000/*',requestStage:'Request'}]});
    await call('Page.navigate',{url:'http://127.0.0.1:4201/'});
    if (!await waitFor("!!document.querySelector('a[href=\"/login\"]')")) {
      console.log('Page state:', await evaluate("JSON.stringify({path:location.pathname,ready:document.readyState,header:!!document.querySelector('app-header'),customer:!!document.querySelector('app-customer-auth'),profileLinks:Array.from(document.querySelectorAll('app-header a')).filter(a=>a.textContent.trim()==='Profile').map(a=>a.getAttribute('href')),profileButtons:Array.from(document.querySelectorAll('app-header button')).filter(a=>a.textContent.trim()==='Profile').length})"));
      throw new Error('Profile link not found');
    }
    await evaluate("document.querySelector('a[href=\"/login\"]').click()");
    check('Signed-out Profile opens /login', await waitFor("location.pathname === '/login' && !!document.querySelector('#customer-phone')"));
    const submitPhone=async number=>{ await evaluate(`(() => {const x=document.querySelector('#customer-phone'); x.value='${number}'; x.dispatchEvent(new Event('input',{bubbles:true})); x.closest('form').requestSubmit();})()`); };
    await submitPhone('9876501001');
    const existingOk=await waitFor("location.pathname === '/profile' && !!localStorage.getItem('shopai_access_token')");
    check('Existing mobile -> JWT -> /profile',existingOk);
    check('Profile desktop has no horizontal overflow', await evaluate('document.documentElement.scrollWidth <= window.innerWidth'));
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await delay(300);
    check('Profile mobile has no horizontal overflow', await evaluate('document.documentElement.scrollWidth <= window.innerWidth'));
    await call('Emulation.clearDeviceMetricsOverride');
    const tokenA=await evaluate("localStorage.getItem('shopai_access_token')");
    await waitFor("Array.from(document.querySelectorAll('.profile-hero__actions button')).some(b => b.textContent.trim() === 'Logout')");
    await evaluate("Array.from(document.querySelectorAll('.profile-hero__actions button')).find(b => b.textContent.trim() === 'Logout').click()");
    check('Logout clears session',await waitFor("location.pathname === '/login' && !localStorage.getItem('shopai_access_token')"));
    await submitPhone('9876501002');
    check('New mobile -> signup form',await waitFor("!!document.querySelector('#customer-name')"));
    await evaluate("(() => {const x=document.querySelector('#customer-name'); x.value='Smoke New'; x.dispatchEvent(new Event('input',{bubbles:true})); x.closest('form').requestSubmit();})()");
    check('Signup -> JWT -> /profile',await waitFor("location.pathname === '/profile' && !!localStorage.getItem('shopai_access_token')"));
    const tokenB=await evaluate("localStorage.getItem('shopai_access_token')");
    const profileA=await request('/api/profile','GET',null,tokenA), profileB=await request('/api/profile','GET',null,tokenB);
    const cart=await request('/api/cart','POST',{productId:'smoke-item',quantity:1},tokenA);
    const wishlist=await request('/api/wishlist/smoke-item','POST',{},tokenA);
    const order=await request('/api/orders','POST',{address:{fullName:'Smoke Existing',email:'existing@smoke.invalid',phone:'9876501001',address:'Test',city:'Test',state:'Test',pincode:'123456'},paymentMethod:'cod'},tokenA);
    const cartAgain=await request('/api/cart','POST',{productId:'smoke-item',quantity:1},tokenA);
    const [cartA,cartB,wishA,wishB,ordersA,ordersB,otherOrder]=await Promise.all([request('/api/cart','GET',null,tokenA),request('/api/cart','GET',null,tokenB),request('/api/wishlist','GET',null,tokenA),request('/api/wishlist','GET',null,tokenB),request('/api/orders','GET',null,tokenA),request('/api/orders','GET',null,tokenB),request(`/api/orders/${order.body?.id}`,'GET',null,tokenB)]);
    check('Profile ownership',profileA.status===200 && profileB.status===200 && profileA.body.id!==profileB.body.id && profileA.body.fullName==='Smoke Existing' && profileB.body.fullName==='Smoke New');
    check('Cart ownership',cart.status===201 && cartAgain.status===201 && cartA.body.length===1 && cartB.body.length===0);
    check('Wishlist ownership',wishlist.status===201 && wishA.body.length===1 && wishB.body.length===0);
    check('Orders ownership',order.status===201 && ordersA.body.length===1 && ordersB.body.length===0 && otherOrder.status===404);
    check('Firebase not loaded at runtime',!firebaseLoaded && await evaluate("!document.querySelector('script[src*=firebase]') && !window.__SHOPAI_FIREBASE_CONFIG__"));
  } finally {
    if(ws) ws.close();
    if(browser) browser.kill();
    if(server) await new Promise(resolve=>server.close(resolve));
    if(mongoose.connection.readyState === 1 && mongoose.connection.name === dbName && /^shopai_smoketest_[0-9a-f]{16}$/.test(dbName)) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
}
main().catch(error=>{ console.error('Smoke test stopped:',error.message); process.exitCode=1; });
