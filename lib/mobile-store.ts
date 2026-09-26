import {AppError,context,database,mutate} from './vet-store';
import {firebaseIdentity} from './firebase-identity';
import type {VetData} from './vet-data';
import {mobileServices,type MobileSnapshot,type Booking,type PersonalPetInput,type PetPreferences} from '../shared/mobile-contract';
import {reconcileAccountPetPhotos,reconcileTutorPetPhotos} from './pet-photo-links';
import {familyPets,familySnapshot} from './family-care';
import {linkedPetHistory} from './pet-history';
import {isCountry} from '../shared/regions';

const now=()=>Math.floor(Date.now()/1000);
export const mobileHash=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const secret=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
type Access={id:string;tenant_id:string;tutor_id:string;token_hash:string;kind:string;expires_at:number};
export async function issueAccess(tenantId:string,tutorId:string){
 const ctx=await context(tenantId);
 if(!['Administrador','Recepcionista'].includes(ctx.role))throw new AppError('Somente a administração ou recepção pode liberar o app.',403);
 if(!ctx.data.tutors.some(t=>t.id===tutorId))throw new AppError('Tutor não encontrado.',404);
 const code=secret(),expiresAt=now()+1800;
 await ctx.db.batch([
  ctx.db.prepare("DELETE FROM mobile_access WHERE tenant_id=? AND tutor_id=? AND kind='invite'").bind(tenantId,tutorId),
  ctx.db.prepare('INSERT INTO mobile_access (id,tenant_id,tutor_id,token_hash,kind,created_by,created_at,expires_at) VALUES (?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),tenantId,tutorId,await mobileHash(code),'invite',ctx.user.userId,now(),expiresAt),
  ctx.db.prepare('DELETE FROM mobile_access WHERE expires_at<?').bind(now()),
 ]);
 return {code,expiresAt};
}
export async function revokeTutor(tenantId:string,tutorId:string){
 const ctx=await context(tenantId);
 if(!['Administrador','Recepcionista'].includes(ctx.role))throw new AppError('Acesso não autorizado.',403);
 await ctx.db.prepare('DELETE FROM mobile_access WHERE tenant_id=? AND tutor_id=?').bind(tenantId,tutorId).run();
 await ctx.db.batch([ctx.db.prepare('DELETE FROM mobile_push_devices WHERE tenant_id=? AND tutor_id=?').bind(tenantId,tutorId),ctx.db.prepare('DELETE FROM mobile_clinic_pet_links WHERE tenant_id=? AND tutor_id=?').bind(tenantId,tutorId),ctx.db.prepare('DELETE FROM mobile_firebase_links WHERE tenant_id=? AND tutor_id=?').bind(tenantId,tutorId)]);
}
export async function redeemAccess(code:unknown,selectedTenant?:unknown){
 if(typeof code!=='string'||!/^[-\w]{32}$/.test(code))throw new AppError('Código inválido ou expirado.',401);
 const db=database(),token=secret(),hash=await mobileHash(code);
 const access=await db.prepare("SELECT * FROM mobile_access WHERE token_hash=? AND kind='invite' AND expires_at>?").bind(hash,now()).first<Access>();
 if(!access)throw new AppError('Código inválido, expirado ou já utilizado.',401);
 if(selectedTenant!==undefined&&(typeof selectedTenant!=='string'||selectedTenant!==access.tenant_id))throw new AppError('Este código pertence a outro estabelecimento. Confira a clínica selecionada.',409);
 await accessContext(access);
 // One conditional update consumes the invitation and creates the session atomically.
 const row=await db.prepare("UPDATE mobile_access SET token_hash=?,kind='session',expires_at=? WHERE id=? AND token_hash=? AND kind='invite' AND expires_at>? RETURNING id").bind(await mobileHash(token),now()+30*86400,access.id,hash,now()).first();
 if(!row)throw new AppError('Este código já foi utilizado. Solicite outro à clínica.',401);
 return {token};
}
async function accessContext(access:Access){
 const db=database(),tenant=await db.prepare('SELECT * FROM tenants WHERE id=?').bind(access.tenant_id).first<any>();
 if(!tenant||tenant.status!=='Ativa')throw new AppError('Acesso à clínica indisponível.',403);
 const data=JSON.parse(tenant.payload) as VetData,tutor=data.tutors.find(t=>t.id===access.tutor_id);
 if(!tutor||tutor.active===false)throw new AppError('Acesso do tutor indisponível.',403);
 const profiles=(await db.prepare('SELECT pet_id,food,activities,personality,birth FROM mobile_pet_preferences WHERE tenant_id=? AND tutor_id=?').bind(tenant.id,tutor.id).all<any>()).results;
 return {db,tenant,data,profiles,role:'Tutor',isSina:false,tutorId:tutor.id,
  user:{userId:'mobile:'+tenant.id+':'+tutor.id,displayName:tutor.name,email:tutor.email||'',fullName:tutor.name},access};
}
export async function mobileContext(request:Request){
 const bearer=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1];
 if(bearer&&bearer.includes('.')){
  const identity=await firebaseIdentity(request);
  const link=await database().prepare('SELECT tenant_id,tutor_id FROM mobile_firebase_links WHERE uid=? ORDER BY created_at DESC LIMIT 1').bind(identity.uid).first<{tenant_id:string;tutor_id:string}>();
  if(!link)throw new AppError('Conecte sua conta à clínica com um código de acesso.',428);
  return accessContext({id:identity.uid,...link,token_hash:'',kind:'firebase',expires_at:identity.expiresAt});
 }
 const token=request.headers.get('authorization')?.match(/^Bearer ([-\w]{32})$/)?.[1];
 if(!token)throw new AppError('Entre com o código enviado pela clínica.',401);
 const access=await database().prepare("SELECT * FROM mobile_access WHERE token_hash=? AND kind='session' AND expires_at>?").bind(await mobileHash(token),now()).first<Access>();
 if(!access)throw new AppError('Seu acesso expirou. Solicite um novo código à clínica.',401);
 return accessContext(access);
}
type MobileContext=Awaited<ReturnType<typeof mobileContext>>;
const clean=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';
export async function accountSnapshot(request:Request):Promise<MobileSnapshot>{
 const identity=await firebaseIdentity(request),db=database(),stamp=now();
 const fallback=identity.email.split('@')[0].replace(/[._-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).slice(0,80)||'Tutor';
 await db.prepare('INSERT INTO mobile_accounts(uid,email,name,created_at,updated_at) VALUES (?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET email=excluded.email,updated_at=excluded.updated_at').bind(identity.uid,identity.email,fallback,stamp,stamp).run();
 const account=await db.prepare('SELECT name,email,country,area,time_zone AS timeZone,locale FROM mobile_accounts WHERE uid=?').bind(identity.uid).first<{name:string;email:string;country:string;area:string;timeZone:string;locale:'pt'|'en'|'es'}>();
 const pets=await familyPets(identity.uid);
 const care=await familySnapshot(identity.uid,pets.map(p=>p.id));
 const links=(await db.prepare('SELECT tenant_id,clinic_pet_id,account_pet_id FROM mobile_clinic_pet_links WHERE uid=?').bind(identity.uid).all<{tenant_id:string;clinic_pet_id:string;account_pet_id:string}>()).results;
 // Family access includes appointments for the shared pet; clinical history remains owner-scoped below.
 const sharedOwners=new Map(pets.filter(pet=>pet.uid!==identity.uid).map(pet=>[pet.id,pet.uid]));
 const sharedLinks=sharedOwners.size?(await db.prepare(`SELECT uid,tenant_id,clinic_pet_id,account_pet_id FROM mobile_clinic_pet_links WHERE account_pet_id IN (${[...sharedOwners].map(()=>'?').join(',')})`).bind(...sharedOwners.keys()).all<{uid:string;tenant_id:string;clinic_pet_id:string;account_pet_id:string}>()).results.filter(link=>sharedOwners.get(link.account_pet_id)===link.uid):[];
 const appointments:MobileSnapshot['appointments']=[];
 const vaccines:MobileSnapshot['vaccines']=[],documents:MobileSnapshot['documents']=[],visits:MobileSnapshot['visits']=[],weights:MobileSnapshot['weights']=[];
 const accessiblePetIds=new Set(pets.map(p=>p.id));
 for(const tenantId of [...new Set([...links,...sharedLinks].map(link=>link.tenant_id))]){
  const tenant=await db.prepare('SELECT payload,status FROM tenants WHERE id=?').bind(tenantId).first<{payload:string;status:string}>();if(!tenant)continue;
  const data=JSON.parse(tenant.payload) as VetData,brand=data.settings[0],tenantLinks=links.filter(link=>link.tenant_id===tenantId&&accessiblePetIds.has(link.account_pet_id)),appointmentLinks=[...tenantLinks,...sharedLinks.filter(link=>link.tenant_id===tenantId)],petIds=new Map(appointmentLinks.map(link=>[link.clinic_pet_id,link.account_pet_id]));
  if(tenant.status==='Ativa')for(const a of data.appointments){const accountPetId=petIds.get(String(a.petId));if(accountPetId)appointments.push({id:String(a.id),petId:accountPetId,date:String(a.date),time:String(a.time),service:String(a.service),professional:String(a.professional),status:String(a.status),unit:String(a.unit),establishment:String(brand.name||'Estabelecimento'),tenantId});}
  const history=linkedPetHistory(data,tenantId,tenantLinks,accessiblePetIds);vaccines.push(...history.vaccines);documents.push(...history.documents);visits.push(...history.visits);weights.push(...history.weights);
 }
 appointments.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 vaccines.sort((a,b)=>b.date.localeCompare(a.date));documents.sort((a,b)=>b.date.localeCompare(a.date));visits.sort((a,b)=>b.date.localeCompare(a.date));weights.sort((a,b)=>b.date.localeCompare(a.date));
 const latestWeight=new Map<string,number>();for(const row of weights)if(!latestWeight.has(row.petId))latestWeight.set(row.petId,row.weight);
 return {tenantId:'personal',revision:1,clinic:{name:'PetSINA',subtitle:'Seu espaço de cuidado',color:'#8885ee',phone:'',email:'',address:'',showSina:true,bookingEnabled:false,clinicalEnabled:true},tutor:{id:identity.uid,name:account?.name||fallback,email:account?.email||identity.email,country:account?.country||'',area:account?.area||'',timeZone:account?.timeZone||'',locale:account?.locale||'en'},pets:pets.map(p=>({id:p.id,name:p.name,species:p.species,breed:p.breed,sex:p.sex,birth:p.birth||'',weight:latestWeight.get(p.id)||0,allergies:'',photo:p.photo,ownerUid:p.uid,foodRestrictions:p.food_restrictions,preferences:{food:p.food,activities:p.activities,personality:p.personality,birth:p.birth||''}})),appointments,vaccines,documents,visits,weights,units:[],professionals:[],care};
}
export async function saveAccountRegion(request:Request,country:unknown,area:unknown,timeZone:unknown){
 const identity=await firebaseIdentity(request);
 if(!isCountry(country)||typeof area!=='string'||area.trim().length>80||typeof timeZone!=='string'||timeZone.length>80)throw new AppError('Selecione um país e informe uma região válida.',400);
 try{new Intl.DateTimeFormat('en',{timeZone}).format()}catch{throw new AppError('Fuso horário inválido.',400)}
 const db=database(),stamp=now();
 await db.prepare('INSERT INTO mobile_accounts(uid,email,name,country,area,time_zone,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET country=excluded.country,area=excluded.area,time_zone=excluded.time_zone,updated_at=excluded.updated_at').bind(identity.uid,identity.email,identity.email.split('@')[0],country,area.trim(),timeZone,stamp,stamp).run();
 return accountSnapshot(request);
}
export async function saveAccountLanguage(request:Request,locale:unknown){
 const identity=await firebaseIdentity(request);
 if(!['pt','en','es'].includes(String(locale)))throw new AppError('Select a valid language.',400);
 const selected=String(locale) as 'pt'|'en'|'es',db=database(),stamp=now();
 await db.batch([
  db.prepare('INSERT INTO mobile_accounts(uid,email,name,locale,created_at,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET locale=excluded.locale,updated_at=excluded.updated_at').bind(identity.uid,identity.email,identity.email.split('@')[0],selected,stamp,stamp),
  db.prepare('UPDATE mobile_push_devices SET locale=?,updated_at=? WHERE uid=?').bind(selected,stamp,identity.uid),
 ]);
 return accountSnapshot(request);
}
export async function saveAccountPet(request:Request,input:PersonalPetInput){
 const identity=await firebaseIdentity(request),name=clean(input?.name,80),species=clean(input?.species,30),breed=clean(input?.breed,80),sex=clean(input?.sex,20),photo=clean(input?.photo,500);
 if(!name||!['Canina','Felina','Outra'].includes(species)||!breed||!['Macho','Fêmea'].includes(sex))throw new AppError('Preencha nome, espécie, raça e sexo do pet.');
 if(!photo.startsWith('/api/mobile/file?key='))throw new AppError('Adicione uma foto do pet.');
 let key='';try{key=new URL(photo,'https://local').searchParams.get('key')||''}catch{}
 if(!key.startsWith('accounts/'+identity.uid+'/'))throw new AppError('Foto inválida.',403);
 const id=input.id&&/^[-\w]{16,64}$/.test(input.id)?input.id:crypto.randomUUID(),stamp=now(),db=database();
 const existing=await db.prepare('SELECT uid FROM mobile_account_pets WHERE id=?').bind(id).first<{uid:string}>();if(existing&&existing.uid!==identity.uid)throw new AppError('Pet não encontrado.',404);
 await db.prepare('INSERT INTO mobile_account_pets(id,uid,name,species,breed,sex,photo,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,species=excluded.species,breed=excluded.breed,sex=excluded.sex,photo=excluded.photo,updated_at=excluded.updated_at WHERE mobile_account_pets.uid=excluded.uid').bind(id,identity.uid,name,species,breed,sex,photo,stamp,stamp).run();
 await reconcileAccountPetPhotos(db,identity.uid);
 return accountSnapshot(request);
}
export async function saveAccountPetPreferences(request:Request,petId:unknown,preferences:PetPreferences){
 const identity=await firebaseIdentity(request),values=['food','activities','personality'].map(key=>(preferences as any)?.[key]);
 if(typeof petId!=='string'||values.some(v=>typeof v!=='string'||v.length>240))throw new AppError('Preencha o perfil com até 240 caracteres por campo.');
 const birth=clean(preferences?.birth,10);if(birth&&!validBirth(birth))throw new AppError('Informe uma data de nascimento válida.');
 const result=await database().prepare('UPDATE mobile_account_pets SET food=?,activities=?,personality=?,birth=?,updated_at=? WHERE id=? AND uid=?').bind(...values,birth,now(),petId,identity.uid).run();
 if(result.meta.changes!==1)throw new AppError('Pet não encontrado.',404);
 return accountSnapshot(request);
}
export async function linkFirebase(request:Request,code:unknown,selectedTenant?:unknown){
 const identity=await firebaseIdentity(request);
 if(typeof code!=='string'||!/^[-\w]{32}$/.test(code))throw new AppError('Código inválido ou expirado.',401);
 const db=database(),hash=await mobileHash(code);
 const access=await db.prepare("SELECT * FROM mobile_access WHERE token_hash=? AND kind='invite' AND expires_at>?").bind(hash,now()).first<Access>();
 if(!access)throw new AppError('Código inválido, expirado ou já utilizado.',401);
 if(selectedTenant!==undefined&&selectedTenant!==access.tenant_id)throw new AppError('Este código pertence a outro estabelecimento. Confira a clínica selecionada.',409);
 const ctx=await accessContext(access);
 // A verified account and the one-use clinic invitation are both required. No email matching grants access.
 const existing=await db.prepare('SELECT tutor_id FROM mobile_firebase_links WHERE uid=? AND tenant_id=?').bind(identity.uid,access.tenant_id).first<{tutor_id:string}>();
 if(existing&&existing.tutor_id!==access.tutor_id)throw new AppError('Esta conta já está vinculada a outro cadastro nesta clínica.',409);
 const results=await db.batch([
  db.prepare("INSERT INTO mobile_firebase_links (uid,tenant_id,tutor_id,created_at) SELECT ?,tenant_id,tutor_id,? FROM mobile_access WHERE id=? AND token_hash=? AND kind='invite' AND expires_at>? ON CONFLICT(uid,tenant_id) DO UPDATE SET created_at=excluded.created_at WHERE mobile_firebase_links.tutor_id=excluded.tutor_id").bind(identity.uid,now(),access.id,hash,now()),
  db.prepare("DELETE FROM mobile_access WHERE id=? AND token_hash=? AND kind='invite'").bind(access.id,hash),
 ]);
 if(!results[0].meta.changes)throw new AppError('Este código já foi utilizado. Solicite outro à clínica.',409);
 await reconcileTutorPetPhotos(db,ctx.tenant.id,ctx.tutorId,ctx.data.pets);
 return {ok:true,tenantId:ctx.tenant.id};
}
export async function savePetPreferences(ctx:MobileContext,body:any){
 if(!ctx.data.pets.some(p=>p.id===body.petId&&p.tutorId===ctx.tutorId))throw new AppError('Selecione um dos seus pets.',403);
 const values=['food','activities','personality'].map(key=>body.preferences?.[key]);
 if(values.some(v=>typeof v!=='string'||v.length>240))throw new AppError('Preencha o perfil com até 240 caracteres por campo.');
 const birth=clean(body.preferences?.birth,10);if(birth&&!validBirth(birth))throw new AppError('Informe uma data de nascimento válida.');
 await ctx.db.prepare('INSERT INTO mobile_pet_preferences (tenant_id,tutor_id,pet_id,food,activities,personality,birth) VALUES (?,?,?,?,?,?,?) ON CONFLICT(tenant_id,tutor_id,pet_id) DO UPDATE SET food=excluded.food,activities=excluded.activities,personality=excluded.personality,birth=excluded.birth').bind(ctx.tenant.id,ctx.tutorId,body.petId,...values,birth).run();
}
export function mobileSnapshot(ctx:MobileContext):MobileSnapshot{
 const d=ctx.data,b=d.settings[0],t=d.tutors.find(t=>t.id===ctx.tutorId)!;
 const pets=d.pets.filter(p=>p.tutorId===ctx.tutorId),ids=new Set(pets.map(p=>p.id));
 const s=(v:unknown)=>String(v??''),n=(v:unknown)=>Number(v)||0,clinical=b.plan!=='Essencial';
 const own=(kind:string)=>d[kind].filter(r=>ids.has(r.petId));
 return {tenantId:ctx.tenant.id,revision:ctx.tenant.revision,
  clinic:{name:s(b.name),subtitle:s(b.subtitle),color:/^#[a-f\d]{6}$/i.test(b.color)?b.color:'#087f65',logo:s(b.logo),phone:s(b.phone),email:s(b.email),address:s(b.address),instagram:s(b.instagram),facebook:s(b.facebook),website:s(b.website),whatsapp:s(b.whatsapp),showSina:!!b.showSina,bookingEnabled:b.mobileBooking===true,clinicalEnabled:clinical},
  tutor:{id:t.id,name:s(t.name),email:s(t.email)},
  pets:pets.map(p=>{const profile=ctx.profiles.find(r=>r.pet_id===p.id),birth=s(profile?.birth)||s(p.birth);return {id:p.id,name:s(p.name),species:s(p.species),breed:s(p.breed),sex:s(p.sex),birth,weight:n(p.weight),allergies:s(p.allergies),photo:s(p.photo),preferences:profile?{food:s(profile.food),activities:s(profile.activities),personality:s(profile.personality),birth}:undefined}}),
  appointments:own('appointments').map(a=>({id:a.id,petId:s(a.petId),date:s(a.date),time:s(a.time),service:s(a.service),professional:s(a.professional),status:s(a.status),unit:s(a.unit)})),
  vaccines:clinical?own('vaccines').map(v=>({id:v.id,petId:s(v.petId),name:s(v.name),date:s(v.date),next:s(v.next),batch:s(v.batch),professional:s(v.professional),crmv:s(v.crmv)})):[],
  documents:clinical?own('documents').filter(d=>d.status==='Emitido').map(d=>({id:d.id,petId:s(d.petId),type:s(d.type),date:s(d.date),content:s(d.content),professional:s(d.professional),crmv:s(d.crmv),verification:s(d.verification)})):[],
  visits:clinical?own('consultations').filter(c=>c.status==='Finalizado').map(c=>({id:c.id,petId:s(c.petId),date:s(c.date),professional:s(c.professional),reason:s(c.reason),conduct:s(c.conduct)})):[],
  weights:clinical?own('weights').map(w=>({id:w.id,petId:s(w.petId),date:s(w.date),weight:n(w.weight)})):[],
  units:d.units.filter(u=>u.active!==false).map(u=>({id:u.id,name:s(u.name)})),
  professionals:d.team.filter(p=>p.active!==false&&['Veterinário','Banho e tosa'].includes(p.role)).map(p=>({id:p.id,name:s(p.name),role:s(p.role)})),
 };
}
function validBirth(value:string){const date=new Date(value+'T12:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value&&date<=new Date()}
const clinicNow=(timeZone='America/Sao_Paulo')=>new Intl.DateTimeFormat('sv-SE',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
export function slots(ctx:MobileContext,date:string,professional:string,service:string,unit:string){
 const b=ctx.data.settings[0];if(b.mobileBooking!==true)return [];
 const stamp=clinicNow(String(b.timeZone||'America/Sao_Paulo')),today=stamp.slice(0,10);
 const candidate=new Date(date+'T12:00:00Z');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(candidate.getTime())||candidate.toISOString().slice(0,10)!==date||date<today||candidate.getTime()>Date.now()+90*86400000)throw new AppError('Escolha uma data nos próximos 90 dias.');
 if(Array.isArray(b.mobileDays)&&!b.mobileDays.includes(candidate.getUTCDay()))return [];
 if(!ctx.data.units.some(u=>u.name===unit&&u.active!==false))throw new AppError('Selecione uma unidade.');
 if(!mobileServices.includes(service))throw new AppError('Selecione um serviço.');
 const role=/Banho|Tosa|Pet shop/.test(service)?'Banho e tosa':'Veterinário';
 if(!ctx.data.team.some(p=>p.name===professional&&p.role===role&&p.active!==false))throw new AppError('Selecione um profissional para este serviço.');
 const toMin=(v:string)=>Number(v.slice(0,2))*60+Number(v.slice(3));
 const open=toMin(b.mobileOpen||'09:00'),close=toMin(b.mobileClose||'18:00');
 const unavailable=ctx.data.appointments.filter(a=>a.date===date&&a.professional===professional&&!['Cancelado','Faltou'].includes(a.status)).map(a=>[toMin(a.time),toMin(a.time)+Number(a.duration||30)]);
 unavailable.push(...ctx.data.blocks.filter(b=>b.date===date&&(b.professional===professional||b.professional==='Todos os profissionais')).map(b=>[toMin(b.time),toMin(b.end)]));
 const result:string[]=[];for(let m=open;m+30<=close;m+=30){const time=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(date===today&&time<=stamp.slice(11,16))continue;if(!unavailable.some(([a,b])=>m<b&&m+30>a))result.push(time);}return result;
}
export async function book(ctx:MobileContext,body:{revision:number;record:Booking}){
 const a=body.record;
 if(!a||typeof a.id!=='string'||!/^[-\w]{16,64}$/.test(a.id)||String(a.notes||'').length>1000)throw new AppError('Agendamento inválido.');
 if(!ctx.data.pets.some(p=>p.id===a.petId&&p.tutorId===ctx.tutorId))throw new AppError('Selecione um dos seus pets.',403);
 const previous=ctx.data.appointments.find(p=>p.id===a.id);
 if(previous){if(previous.petId!==a.petId||previous.date!==a.date||previous.time!==a.time||previous.service!==a.service||previous.professional!==a.professional||previous.unit!==a.unit)throw new AppError('Identificador já utilizado.',409);return;}
 if(!slots(ctx,a.date,a.professional,a.service,a.unit).includes(a.time))throw new AppError('Este horário não está mais disponível. Atualize a agenda.',409);
 await mutate(ctx,{action:'save',kind:'appointments',revision:body.revision,record:a});
}
export async function cancelCodeBooking(ctx:MobileContext,appointmentId:unknown,petId:unknown){
 const id=clean(appointmentId,64),selectedPet=clean(petId,64);
 if(!/^[-\w:]{1,64}$/.test(id)||!/^[-\w:]{1,64}$/.test(selectedPet))throw new AppError('Agendamento inválido.',400);
 for(let attempt=0;attempt<3;attempt++){
  const current=await ctx.db.prepare("SELECT payload,revision FROM tenants WHERE id=? AND status='Ativa'").bind(ctx.tenant.id).first<{payload:string;revision:number}>();
  if(!current)throw new AppError('Estabelecimento indisponível.',404);
  const data=JSON.parse(current.payload) as VetData,pet=data.pets.find(value=>value.id===selectedPet&&value.tutorId===ctx.tutorId),appointment=data.appointments.find(value=>value.id===id&&value.petId===pet?.id);
  if(!appointment)throw new AppError('Agendamento não encontrado.',404);
  if(appointment.status==='Cancelado')return;
  if(!['Agendado','Confirmado'].includes(appointment.status))throw new AppError('Este atendimento não pode mais ser cancelado pelo aplicativo.',409);
  const stamp=new Intl.DateTimeFormat('sv-SE',{timeZone:String(data.settings[0]?.timeZone||'America/Sao_Paulo'),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
  if(`${appointment.date} ${appointment.time}`<=stamp)throw new AppError('O horário já começou. Entre em contato com o estabelecimento.',409);
  const before={...appointment};appointment.status='Cancelado';
  data.audit.unshift({id:crypto.randomUUID(),at:new Date().toISOString(),actor:ctx.user.displayName,action:'Cancelamento pelo aplicativo',kind:'appointments',recordId:id,before,after:{...appointment}});
  const result=await ctx.db.prepare('UPDATE tenants SET payload=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(data),ctx.tenant.id,current.revision).run();
  if(result.meta.changes===1)return;
 }
 throw new AppError('A agenda mudou. Tente novamente.',409);
}
