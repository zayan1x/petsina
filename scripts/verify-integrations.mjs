import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {Miniflare,createFetchMock} from 'miniflare';
import {newToken,tokenHash} from '../lib/opaque-token.ts';
import {seedData} from '../lib/vet-data.ts';

// This suite intentionally runs only against the check build and an in-memory DB.
const config=JSON.parse(readFileSync('dist/server/wrangler.json','utf8'));
assert.equal(config.vars.AUTH_MODE,'staff-codes');
assert.equal(config.vars.SINA_OWNER_EMAIL,'owner@example.com');
assert.equal(config.d1_databases[0].database_id,'00000000-0000-4000-8000-000000000000');
const root=path.resolve('dist/server'),origin='http://127.0.0.1:8788';
const files=readdirSync(root,{recursive:true}).filter(p=>/\.(m?js)$/.test(p)&&p!=='index.js');
const fetchMock=createFetchMock();fetchMock.disableNetConnect();
const mf=new Miniflare({modulesRoot:root,modules:['index.js',...files].map(p=>({type:'ESModule',path:path.join(root,p)})),compatibilityDate:config.compatibility_date,compatibilityFlags:config.compatibility_flags,bindings:config.vars,fetchMock,d1Databases:{DB:'isolated-integration-api-test'},cf:false});
const db=await mf.getD1Database('DB');
const a='integration-clinic-a',b='integration-clinic-b';
const scopes=['pets:read','tutors:read','appointments:read','units:read','services:read'];
const call=async(path,{method='GET',body,cookie,secret,headers={}}={})=>{
 const response=await mf.dispatchFetch(origin+path,{method,headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),...(secret?{Authorization:'Bearer '+secret}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined,redirect:'manual'});
 const text=await response.text();let data;try{data=JSON.parse(text);}catch{data=text;}
 return {response,status:response.status,data};
};
const expectStatus=(result,status)=>assert.equal(result.status,status,JSON.stringify(result.data));
const create=async(cookie,tenantId,requested=scopes,name='Test integration',expiresInDays=30)=>{
 const result=await call('/api/integrations/keys',{method:'POST',cookie,body:{tenantId,action:'create',name,scopes:requested,expiresInDays}});
 expectStatus(result,201);return result.data;
};
const listKeys=(cookie,tenantId)=>call('/api/integrations/keys?tenantId='+tenantId,{cookie});
const revoke=(cookie,tenantId,id)=>call('/api/integrations/keys',{method:'POST',cookie,body:{tenantId,action:'revoke',id}});

try{
 const schema=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort().map(f=>readFileSync('drizzle/'+f,'utf8')).join('\n').replace(/^-->.*$/gm,'');
 for(const statement of schema.split(';').filter(s=>s.trim()))await db.prepare(statement).run();
 async function fixture(tenantId,label){
  const data=seedData();
  data.tutors=[{id:'tutor-shared',name:label+' Tutor',email:label.toLowerCase()+'@example.com',phone:'000',cpf:'private-cpf',address:'private-address',notes:'private-tutor-notes'}];
  data.pets=[{id:'pet-shared',name:label+' Pet',tutorId:'tutor-shared',species:'Canina',breed:'SRD',sex:'Macho',birth:'2020-02-29',photo:'/api/files?key=private',allergies:'private-allergy',conditions:'private-condition'}, {id:'pet-2',name:label+' Second',tutorId:'tutor-shared'}, {id:'pet-3',name:label+' Third',tutorId:'tutor-other'}];
  data.appointments=[{id:'appointment-1',petId:'pet-shared',date:'2027-01-15',time:'09:00',duration:30,service:'Consulta veterinária',professional:'Professional A',unit:'Main',status:'Agendado',price:125,source:'PetSINA',notes:'private-appointment-note'}, {id:'appointment-2',petId:'pet-2',date:'2027-01-16',time:'10:00',duration:60,service:'Banho',professional:'Professional B',unit:'Other',status:'Confirmado',price:70}];
  data.units=[{id:'unit-main',name:'Main',address:'Public address',active:true,privateField:'private-unit'}, {id:'unit-other',name:'Other',address:'Other address',active:true}];
  data.team=[{id:'admin',name:label+' Admin',email:label.toLowerCase()+'-admin@example.com',role:'Administrador',active:true},{id:'reception',name:label+' Reception',email:label.toLowerCase()+'-reception@example.com',role:'Recepcionista',active:true}];
  await db.prepare("INSERT INTO tenants(id,owner_id,name,payload,revision,status) VALUES (?,?,?,?,1,'Ativa')").bind(tenantId,'owner-'+tenantId,label,JSON.stringify(data)).run();
  async function session(role){
   const member=data.team.find(t=>t.id===role),token=newToken();
   await db.prepare("INSERT INTO staff_access(id,user_id,email,scope,token_hash,kind,created_by,created_at,expires_at) VALUES (?,?,?,?,?,'session','isolated-test',?,?)").bind(tenantId+role,'staff-'+tenantId+role,member.email,tenantId,await tokenHash(token),Date.now(),Date.now()+3600000).run();
   return 'petsina_staff_local='+token;
  }
  return {admin:await session('admin'),reception:await session('reception'),data};
 }
 const clinicA=await fixture(a,'Alpha'),clinicB=await fixture(b,'Beta');
 expectStatus(await listKeys(undefined,a),401);
 expectStatus(await listKeys(clinicA.reception,a),403);
 expectStatus(await listKeys(clinicA.admin,b),403);
 expectStatus(await call('/api/integrations/keys',{method:'POST',cookie:clinicA.reception,body:{tenantId:a,action:'create',name:'Forbidden',scopes,expiresInDays:30}}),403);
 expectStatus(await call('/api/integrations/keys',{method:'POST',cookie:clinicA.admin,headers:{Origin:'https://untrusted.example'},body:{tenantId:a,action:'create',name:'Forbidden',scopes,expiresInDays:30}}),403);
 const issued=await create(clinicA.admin,a),other=await create(clinicB.admin,b);
 assert.match(issued.secret,/^ps_live_[A-Za-z0-9_-]{32}$/);
 assert.equal(issued.key.name,'Test integration');assert.deepEqual([...issued.key.scopes].sort(),[...scopes].sort());
 assert.ok(Math.abs(issued.key.createdAt-Math.floor(Date.now()/1000))<10);
 assert.equal(issued.key.expiresAt-issued.key.createdAt,30*86400);
 const stored=await db.prepare('SELECT * FROM integration_api_keys WHERE id=?').bind(issued.key.id).first();
 assert.equal(stored.token_hash,await tokenHash(issued.secret));
 assert.ok(!JSON.stringify(stored).includes(issued.secret));
 const keys=await listKeys(clinicA.admin,a);expectStatus(keys,200);
 assert.ok(!JSON.stringify(keys.data).includes(issued.secret));
 assert.ok(!JSON.stringify(keys.data).includes(stored.token_hash));
 assert.equal(keys.data.keys.length,1);assert.equal(keys.data.keys[0].id,issued.key.id);
 expectStatus(await revoke(clinicA.admin,b,other.key.id),403);
 const crossRevoke=await revoke(clinicA.admin,a,other.key.id);assert.ok([403,404].includes(crossRevoke.status),JSON.stringify(crossRevoke.data));
 expectStatus(await call('/api/v1/pets',{secret:other.secret}),200);
 console.log('PASS administrator-only same-origin key management, one-time secrets, hash-only storage and cross-clinic revocation protection.');

 expectStatus(await call('/api/v1/openapi.json'),401);
 expectStatus(await call('/api/v1/openapi.json',{cookie:clinicA.admin}),200);
 expectStatus(await call('/api/v1/openapi.json',{secret:issued.secret}),200);
 expectStatus(await call('/openapi.json'),404);
 console.log('PASS API documentation requires a CRM session or an active panel-issued key and has no public static route.');

 for(const options of [{},{cookie:clinicA.admin},{secret:'ps_live_'+newToken()},{secret:newToken()},{headers:{Authorization:'Bearer forged.firebase.token'}},{headers:{Authorization:'Basic abc'}},{headers:{'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'owner@example.com'}}])expectStatus(await call('/api/v1/pets',options),401);
 const petOnly=await create(clinicA.admin,a,['pets:read'],'Pets export');
 expectStatus(await call('/api/v1/pets',{secret:petOnly.secret}),200);
 for(const resource of ['tutors','appointments','units','services'])expectStatus(await call('/api/v1/'+resource,{secret:petOnly.secret}),403);
 for(const query of ['tenant='+b,'tenantId='+b,'tenantId='+a])expectStatus(await call('/api/v1/pets?'+query,{secret:issued.secret}),400);
 const pets=await call('/api/v1/pets',{secret:issued.secret});expectStatus(pets,200);
 assert.equal(pets.response.headers.get('cache-control'),'no-store');
 assert.deepEqual(pets.data.meta,{apiVersion:'v1',tenantId:a,revision:1,page:1,limit:50,total:3,totalPages:1});
 assert.ok(pets.data.data.every(p=>p.name.startsWith('Alpha')));
 const pet=await call('/api/v1/pets/pet-shared',{secret:issued.secret});expectStatus(pet,200);
 assert.equal(pet.data.data.name,'Alpha Pet');assert.equal(pet.data.meta.tenantId,a);
 assert.deepEqual(Object.keys(pet.data.data).sort(),['id','name','tutorId','species','breed','sex','birth'].sort());
 const betaPet=await call('/api/v1/pets/pet-shared',{secret:other.secret});assert.equal(betaPet.data.data.name,'Beta Pet');
 expectStatus(await call('/api/v1/pets/missing',{secret:issued.secret}),404);
 const fieldLists={tutors:['id','name','email','phone'],appointments:['id','petId','date','time','duration','service','professional','unit','status','price','source'],units:['id','name','address'],services:['id','name']};
 for(const [resource,fields] of Object.entries(fieldLists)){
  const result=await call('/api/v1/'+resource,{secret:issued.secret});expectStatus(result,200);
  assert.ok(result.data.data.length>0);assert.ok(!JSON.stringify(result.data).includes('private-'));
  for(const record of result.data.data)assert.deepEqual(Object.keys(record).sort(),[...fields].sort());
  const detail=await call('/api/v1/'+resource+'/'+encodeURIComponent(result.data.data[0].id),{secret:issued.secret});expectStatus(detail,200);assert.deepEqual(detail.data.data,result.data.data[0]);
 }
 const serviceList=await call('/api/v1/services',{secret:issued.secret});assert.deepEqual(serviceList.data.data.map(item=>item.id).sort(),['consultation','follow-up','vaccination','exam','grooming','bath','haircut','pet-shop'].sort());
 await db.prepare("UPDATE tenants SET status='Bloqueada' WHERE id=?").bind(a).run();
 const blocked=await call('/api/v1/pets',{secret:issued.secret});assert.ok([401,403].includes(blocked.status));
 await db.prepare("UPDATE tenants SET status='Ativa' WHERE id=?").bind(a).run();
 console.log('PASS mandatory API credentials, per-resource scopes, tenant isolation, suspension and explicit public field allowlists.');

 const pageOne=await call('/api/v1/pets?limit=2&page=1',{secret:issued.secret});expectStatus(pageOne,200);assert.equal(pageOne.data.data.length,2);assert.equal(pageOne.data.meta.totalPages,2);
 const pageTwo=await call('/api/v1/pets?limit=2&page=2&revision=1',{secret:issued.secret});expectStatus(pageTwo,200);assert.equal(pageTwo.data.data.length,1);
 assert.equal(new Set([...pageOne.data.data,...pageTwo.data.data].map(p=>p.id)).size,3);
 const filtered=await call('/api/v1/pets?tutorId=tutor-shared',{secret:issued.secret});assert.equal(filtered.data.data.length,2);
 const appointments=await call('/api/v1/appointments?from=2027-01-15&to=2027-01-15&petId=pet-shared&unit=Main&status=Agendado',{secret:issued.secret});expectStatus(appointments,200);assert.equal(appointments.data.data.length,1);assert.equal(appointments.data.data[0].id,'appointment-1');
 for(const query of ['page=0','page=1.5','page=-1','limit=0','limit=101','limit=x','page=1&page=2','unknown=yes','revision=0','revision=x'])expectStatus(await call('/api/v1/pets?'+query,{secret:issued.secret}),400);
 for(const query of ['from=2027-02-29','to=2027-13-01','from=2027-02-10&to=2027-01-01','status=Inventado','from=2027-01-01&from=2027-01-02'])expectStatus(await call('/api/v1/appointments?'+query,{secret:issued.secret}),400);
 await db.prepare('UPDATE tenants SET revision=revision+1 WHERE id=?').bind(a).run();
 expectStatus(await call('/api/v1/pets?revision=1',{secret:issued.secret}),409);
 expectStatus(await call('/api/v1/pets?revision=2',{secret:issued.secret}),200);
 expectStatus(await call('/api/v1/unknown',{secret:issued.secret}),404);
 const before=await db.prepare('SELECT payload,revision FROM tenants WHERE id=?').bind(a).first();
 for(const method of ['POST','PUT','PATCH','DELETE'])expectStatus(await call('/api/v1/pets',{method,secret:issued.secret,body:{name:'Must not be saved'}}),405);
 assert.deepEqual(await db.prepare('SELECT payload,revision FROM tenants WHERE id=?').bind(a).first(),before);
 console.log('PASS pagination, revision guards, appointment filters, invalid input rejection and read-only HTTP methods.');

 const expired=await create(clinicA.admin,a,['pets:read'],'Expired');
 await db.prepare('UPDATE integration_api_keys SET expires_at=? WHERE id=?').bind(Math.floor(Date.now()/1000)-1,expired.key.id).run();
 expectStatus(await call('/api/v1/pets',{secret:expired.secret}),401);
 expectStatus(await revoke(clinicA.admin,a,petOnly.key.id),200);
 expectStatus(await call('/api/v1/pets',{secret:petOnly.secret}),401);
 const revokedList=await listKeys(clinicA.admin,a);assert.ok(revokedList.data.keys.find(key=>key.id===petOnly.key.id).revokedAt);
 const rate=await create(clinicA.admin,a,['pets:read'],'Rate test');
 expectStatus(await call('/api/v1/pets',{secret:rate.secret}),200);
 await db.prepare('UPDATE integration_api_keys SET request_count=119 WHERE id=?').bind(rate.key.id).run();
 const raced=await Promise.all([call('/api/v1/pets',{secret:rate.secret}),call('/api/v1/pets',{secret:rate.secret})]);
 assert.deepEqual(raced.map(result=>result.status).sort(),[200,429]);
 const limited=raced.find(result=>result.status===429);assert.ok(Number(limited.response.headers.get('retry-after'))>=1);assert.ok(limited.data.error.code);
 await db.prepare('UPDATE integration_api_keys SET window_start=0 WHERE id=?').bind(rate.key.id).run();
 expectStatus(await call('/api/v1/pets',{secret:rate.secret}),200);
 const used=(await listKeys(clinicA.admin,a)).data.keys.find(key=>key.id===rate.key.id);assert.ok(used.lastUsedAt>0);
 const revoked=(await db.prepare('SELECT revoked_at FROM integration_api_keys WHERE id=?').bind(petOnly.key.id).first()).revoked_at;assert.ok(revoked>0);
 const activeCount=(await db.prepare('SELECT COUNT(*) AS count FROM integration_api_keys WHERE tenant_id=? AND revoked_at IS NULL AND expires_at>?').bind(a,Math.floor(Date.now()/1000)).first()).count;
 for(let n=activeCount;n<20;n++)await create(clinicA.admin,a,['pets:read'],'Quota '+n);
 const overQuota=await call('/api/integrations/keys',{method:'POST',cookie:clinicA.admin,body:{tenantId:a,action:'create',name:'Over quota',scopes:['pets:read'],expiresInDays:30}});assert.ok([409,429].includes(overQuota.status),JSON.stringify(overQuota.data));
 console.log('PASS immediate revocation, expiry, concurrent persistent rate limit/reset, last use tracking and active-key quota.');

 const spec=JSON.parse(readFileSync('lib/integration-openapi.json','utf8'));
 assert.equal(spec.openapi,'3.0.3');
 for(const resource of ['pets','tutors','appointments','units','services'])assert.ok(spec.paths['/'+resource]?.get);
 assert.deepEqual(spec.paths['/openapi.json'].get.security,[{ApiKeyAuth:[]}]);
 console.log('PASS integration OpenAPI JSON includes every documented resource.');
}finally{await mf.dispose();}
