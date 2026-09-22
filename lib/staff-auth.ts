import {env} from 'cloudflare:workers';
import {newToken,tokenHash,validToken,cookieToken} from './opaque-token';
import {verifyFirebaseToken} from './firebase-token';
import {seedData} from './vet-data';
import {isCountry,countryZones} from '../shared/regions';
export const staffCookie='__Host-petsina_staff';
const localCookie='petsina_staff_local',sessionSeconds=7*24*60*60;
export class StaffAuthError extends Error{constructor(message:string,public status=400){super(message)}}
function db(){if(!env.DB)throw new StaffAuthError('A conexão está indisponível.',503);return env.DB;}
export function staffToken(cookie:string|null){return cookieToken(cookie,staffCookie);}
export async function readStaffUser(token:string){
 if(!validToken(token))return null;
 const row=await db().prepare("SELECT user_id,email,scope FROM staff_access WHERE token_hash=? AND kind='session' AND expires_at>?").bind(await tokenHash(token),Date.now()).first<{user_id:string,email:string,scope:string}>();
 if(!row)return null;
 return {userId:row.user_id,email:row.email,displayName:row.email,fullName:null,scopeTenant:row.scope==='platform'?undefined:row.scope};
}
export function requestStaffToken(request:Request){const url=new URL(request.url);return cookieToken(request.headers.get('cookie'),isLocal(url)?localCookie:staffCookie);}
function isLocal(url:URL){return ['localhost','127.0.0.1','[::1]'].includes(url.hostname);}
export function staffSessionCookie(request:Request,token:string,clear=false){
 const url=new URL(request.url),local=isLocal(url);
 if(!local&&url.protocol!=='https:')throw new StaffAuthError('Use a conexão HTTPS.',400);
 return `${local?localCookie:staffCookie}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear?0:sessionSeconds}${local?'':'; Secure'}`;
}
export function requireSameOrigin(request:Request){
 if(request.headers.get('origin')!==new URL(request.url).origin)throw new StaffAuthError('Origem não autorizada.',403);
}
export async function redeemStaffCode(code:unknown){
 if(!validToken(code))throw new StaffAuthError('Código inválido, expirado ou já utilizado.',401);
 const token=newToken(),now=Date.now();
 // One atomic update both consumes the invitation and creates its session.
 const result=await db().prepare("UPDATE staff_access SET token_hash=?,kind='session',expires_at=? WHERE token_hash=? AND kind='invite' AND expires_at>? RETURNING id")
 .bind(await tokenHash(token),now+sessionSeconds*1000,await tokenHash(code),now).first();
 if(!result)throw new StaffAuthError('Código inválido, expirado ou já utilizado.',401);
 return token;
}
export async function firebaseStaffSession(idToken:unknown,registration?:{companyName?:unknown;country?:unknown;area?:unknown}){
 if(typeof idToken!=='string')throw new StaffAuthError('Entre com sua conta novamente.',401);
 const identity=await verifyFirebaseToken(idToken,env.FIREBASE_PROJECT_ID||'');
 if(!identity)throw new StaffAuthError('Confirme seu e-mail antes de entrar no painel.',401);
 const email=identity.email.toLowerCase(),owner=env.SINA_OWNER_EMAIL?.trim().toLowerCase();
 let scope='';
 if(email===owner)scope='platform';
 else{
  let member=await db().prepare(`SELECT m.tenant_id FROM memberships m JOIN tenants t ON t.id=m.tenant_id WHERE lower(m.email)=? AND t.status='Ativa' ORDER BY m.rowid LIMIT 1`).bind(email).first<{tenant_id:string}>();
  if(!member&&registration){
   const companyName=typeof registration.companyName==='string'?registration.companyName.trim():'';
   if(companyName.length<2||companyName.length>80)throw new StaffAuthError('Informe o nome da clínica ou pet shop.',400);
   if(!isCountry(registration.country)||typeof registration.area!=='string'||registration.area.trim().length>80)throw new StaffAuthError('Selecione um país e uma região válidos.',400);
   const tenantId='clinic:'+identity.uid,data=seedData();
   for(const key of Object.keys(data))if(!['settings','plans','units'].includes(key))data[key]=[];
   data.settings[0]={...data.settings[0],name:companyName,country:registration.country,area:registration.area.trim(),timeZone:countryZones(registration.country)[0],email,address:'',phone:'',cnpj:'',logo:'',subtitle:'',domain:'',mobileBooking:false,mobileDirectory:false,setupCompleted:false};
   data.units=[{id:'u1',name:'Unidade principal',address:'',active:true}];
   data.team=[{id:'owner',name:email.split('@')[0],role:'Administrador',email,active:true}];
   await db().batch([
    db().prepare("INSERT OR IGNORE INTO tenants(id,owner_id,name,payload,revision,status) VALUES (?,?,?,?,1,'Ativa')").bind(tenantId,'firebase:'+identity.uid,companyName,JSON.stringify(data)),
    db().prepare("INSERT OR IGNORE INTO memberships(id,tenant_id,email,role,tutor_id) VALUES (?,?,?,'Administrador',NULL)").bind(tenantId+':owner',tenantId,email),
   ]);
   member={tenant_id:tenantId};
  }
  if(!member)throw new StaffAuthError('Este e-mail ainda não foi cadastrado na equipe de uma clínica.',403);
  scope=member.tenant_id;
 }
 const token=newToken(),now=Date.now();
 await db().prepare("INSERT INTO staff_access(id,user_id,email,scope,token_hash,kind,created_by,created_at,expires_at) VALUES (?,?,?,?,?,'session','firebase',?,?)")
  .bind(crypto.randomUUID(),'firebase:'+identity.uid,email,scope,await tokenHash(token),now,now+sessionSeconds*1000).run();
 return token;
}
export async function logoutStaff(token:string){if(validToken(token))await db().prepare("DELETE FROM staff_access WHERE token_hash=? AND kind='session'").bind(await tokenHash(token)).run();}
export async function issueStaffCode(email:string,scope:string,createdBy:string){
 const code=newToken(),now=Date.now();
 await db().prepare('INSERT INTO staff_access(id,user_id,email,scope,token_hash,kind,created_by,created_at,expires_at) VALUES (?,?,?,?,?,?,?,?,?)')
 .bind(crypto.randomUUID(),'staff:'+await tokenHash(email),email,scope,await tokenHash(code),'invite',createdBy,now,now+30*60*1000).run();
 return code;
}
export async function revokeStaffCodes(email:string,scope:string){await db().prepare('DELETE FROM staff_access WHERE email=? AND scope=?').bind(email,scope).run();}
