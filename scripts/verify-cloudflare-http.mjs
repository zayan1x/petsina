import assert from 'node:assert/strict';
const origin=process.env.PETSINA_VERIFY_URL||'http://127.0.0.1:8787';
const get=path=>fetch(origin+path);
const home=await get('/');assert.equal(home.status,200);const html=await home.text();assert.ok(html.includes('Sou cliente'));assert.ok(html.includes('Sou da clínica'));
const client=await get('/cliente');assert.equal(client.status,200);assert.ok((await client.text()).includes('/app-cliente/index.html'));
const embedded=await get('/app-cliente/index.html');assert.equal(embedded.status,200);const app=await embedded.text();
const script=app.match(/src="(\/app-cliente\/_expo\/[^\"]+\.js)"/);assert.ok(script,'Expo script uses same-origin /app-cliente prefix');assert.equal((await get(script[1])).status,200);
for(const headers of [{},{'oai-authenticated-user-id':'forged-owner','oai-authenticated-user-email':'owner@example.com'},{'cf-access-jwt-assertion':'forged.jwt.token'},{Cookie:'CF_Authorization=forged.jwt.token'}]){
 const r=await fetch(origin+'/api/clinic',{headers});assert.equal(r.status,200);assert.equal((await r.json()).authenticated,false);
 const write=await fetch(origin+'/api/clinic',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({action:'save',kind:'tutors',record:{name:'Must not be saved'}})});assert.equal(write.status,401);
 const invite=await fetch(origin+'/api/mobile/access',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({action:'invite',tenantId:'invalid',tutorId:'invalid'})});assert.equal(invite.status,401);
}
assert.equal((await get('/api/mobile')).status,401);
assert.equal((await get('/api/files?key=private')).status,401);
assert.equal((await get('/api/mobile/file?key=private')).status,401);
const login=await fetch(origin+'/api/auth/start',{redirect:'manual'});assert.equal(login.status,303);assert.equal(new URL(login.headers.get('location'),origin).pathname,'/clinica');
console.log('PASS both entrances and bundled client assets; anonymous/forged identities cannot write, issue invitations or read private files; login points to clinic.');
