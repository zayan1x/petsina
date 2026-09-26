import {database,AppError} from '@/lib/vet-store';
import {firebaseIdentity} from '@/lib/firebase-identity';
import {accountSnapshot} from '@/lib/mobile-store';
import type {VetData} from '@/lib/vet-data';
import {establishmentCategories,mobileServices,type EstablishmentBooking} from '@/shared/mobile-contract';
import {recordBelongsToUnit} from '@/lib/unit-scope';
import {isCountry} from '@/shared/regions';
import {accessiblePet} from '@/lib/family-care';

export const dynamic='force-dynamic';
type EstablishmentRow={id:string;name:string|null;subtitle:string|null;address:string|null;phone:string|null;payload:string};
const headers={'Cache-Control':'no-store'};
const clean=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';
const roleFor=(service:string)=>/Banho|Tosa|Pet shop/.test(service)?'Banho e tosa':'Veterinário';

export async function GET(request:Request){
 const url=new URL(request.url),tenantId=url.searchParams.get('tenantId')?.trim()||'',q=url.searchParams.get('q')?.trim()||'',country=url.searchParams.get('country')||'BR',categories=(url.searchParams.get('categories')||'').split(',').filter(Boolean);
 if(tenantId)return availability(tenantId,{service:url.searchParams.get('service')||'',unit:url.searchParams.get('unit')||'',professional:url.searchParams.get('professional')||''});
 if(!isCountry(country))return Response.json({error:'Selecione um país válido.'},{status:400,headers});
 if(q.length>80||!q&&categories.length===0)return Response.json({establishments:[]},{headers});
 if(categories.length>establishmentCategories.length||categories.some(category=>!establishmentCategories.some(allowed=>allowed===category)))return Response.json({error:'Tipo de estabelecimento inválido.'},{status:400,headers});
 try{
  const result=await database().prepare(`SELECT id,payload,
   json_extract(payload,'$.settings[0].name') AS name,
   json_extract(payload,'$.settings[0].subtitle') AS subtitle,
   json_extract(payload,'$.settings[0].address') AS address,
   json_extract(payload,'$.settings[0].phone') AS phone
   FROM tenants WHERE status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1
   AND COALESCE(NULLIF(json_extract(payload,'$.settings[0].country'),''),'BR')=?
   AND (${categories.length?`COALESCE(NULLIF(json_extract(payload,'$.settings[0].establishmentType'),''),'Clínica veterinária') IN (${categories.map(()=>'?').join(',')}) AND `:''}(instr(lower(json_extract(payload,'$.settings[0].name')),lower(?))>0
    OR instr(lower(json_extract(payload,'$.settings[0].subtitle')),lower(?))>0
    OR instr(lower(json_extract(payload,'$.settings[0].address')),lower(?))>0))
   ORDER BY name LIMIT 24`).bind(country,...categories,q,q,q).all();
  return Response.json({establishments:(result.results as unknown as EstablishmentRow[]).map(r=>{const d=JSON.parse(r.payload) as VetData;return {id:r.id,name:r.name||'',subtitle:r.subtitle||'',address:r.address||'',phone:r.phone||'',category:d.settings?.[0]?.establishmentType||'Clínica veterinária',hasCatalog:d.settings?.[0]?.establishmentType==='Pet shop'||d.inventory?.some(i=>i.saleVisibility==='Publicado'&&i.archived!==true)}})},{headers});
 }catch(e){return failure(e,'Não foi possível buscar estabelecimentos.');}
}

export async function POST(request:Request){
 try{
  if(Number(request.headers.get('content-length'))>6000)throw new AppError('Pedido muito grande.',413);
  const identity=await firebaseIdentity(request),body=await request.json() as {action?:unknown;record?:Partial<EstablishmentBooking>;tenantId?:unknown;petId?:unknown;appointmentId?:unknown};
  if(body.action==='cancel')return await cancelBooking(request,identity,body);
  if(body.action!=='book')throw new AppError('Operação inválida.',400);
  const a=body.record||{},tenantId=clean(a.tenantId,64),accountPetId=clean(a.accountPetId,64),service=clean(a.service,80),unit=clean(a.unit,100),professional=clean(a.professional,100),date=clean(a.date,10),time=clean(a.time,5),notes=clean(a.notes,1000),id=clean(a.id,64);
  if(!/^[\w:-]{16,64}$/.test(tenantId)||!/^[-\w]{16,64}$/.test(accountPetId)||!/^[-\w]{16,64}$/.test(id)||!mobileServices.includes(service)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new AppError('Revise os dados do agendamento.',400);
  const db=database(),personalPet=await accessiblePet(identity.uid,accountPetId),caregiver=personalPet.uid!==identity.uid;
  const [account,ownerAccount,tutorLink,petLink]=await Promise.all([
   db.prepare('SELECT name,email FROM mobile_accounts WHERE uid=?').bind(identity.uid).first<{name:string;email:string}>(),
   db.prepare('SELECT name,email FROM mobile_accounts WHERE uid=?').bind(personalPet.uid).first<{name:string;email:string}>(),
   db.prepare('SELECT tutor_id FROM mobile_firebase_links WHERE uid=? AND tenant_id=?').bind(personalPet.uid,tenantId).first<{tutor_id:string}>(),
   db.prepare('SELECT tutor_id,clinic_pet_id FROM mobile_clinic_pet_links WHERE uid=? AND tenant_id=? AND account_pet_id=?').bind(personalPet.uid,tenantId,accountPetId).first<{tutor_id:string;clinic_pet_id:string}>(),
  ]);
  const tutorId=tutorLink?.tutor_id||petLink?.tutor_id||crypto.randomUUID(),clinicPetId=petLink?.clinic_pet_id||crypto.randomUUID(),created=Math.floor(Date.now()/1000);
  for(let attempt=0;attempt<3;attempt++){
   await accessiblePet(identity.uid,accountPetId);
   const tenant=await db.prepare("SELECT id,payload,revision FROM tenants WHERE id=? AND status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1").bind(tenantId).first<{id:string;payload:string;revision:number}>();
   if(!tenant)throw new AppError('Estabelecimento não encontrado.',404);
   const data=JSON.parse(tenant.payload) as VetData,b=data.settings[0];
   if(b.mobileBooking!==true)throw new AppError('Este estabelecimento ainda não liberou reservas pelo aplicativo.',409);
   if(!data.units.some(value=>value.active!==false&&value.name===unit))throw new AppError('Selecione uma unidade disponível.',400);
   if(!data.team.some(value=>value.active!==false&&value.name===professional&&value.role===roleFor(service)&&recordBelongsToUnit(data,'team',value,unit)))throw new AppError('Selecione um profissional disponível para esta unidade.',400);
   if(!publicSlots(data,date,professional,unit,service).includes(time))throw new AppError('Este horário não está mais disponível. Escolha outro.',409);
   if(data.appointments.some(value=>value.id===id))return Response.json(await accountSnapshot(request),{headers});
   if(!data.tutors.some(value=>value.id===tutorId))data.tutors.unshift({id:tutorId,name:ownerAccount?.name||ownerAccount?.email?.split('@')[0]||'Tutor PetSINA',email:ownerAccount?.email||'',phone:'',address:'',notes:'Cadastro criado pelo aplicativo',active:true,unit});
   if(!data.pets.some(value=>value.id===clinicPetId))data.pets.unshift({id:clinicPetId,name:personalPet.name,species:personalPet.species,breed:personalPet.breed,sex:personalPet.sex,birth:personalPet.birth||'',weight:0,color:'',size:'',tutorId,neutered:'',allergies:'',conditions:'',medications:'',behavior:'',microchip:'',photo:'',unit});
   const bookingNotes=caregiver?`Agendado por cuidador: ${account?.name||identity.email.split('@')[0]}.${notes?'\n'+notes:''}`:notes;
   data.appointments.unshift({id,petId:clinicPetId,date,time,service,professional,unit,status:'Agendado',duration:30,notes:bookingNotes,price:0,source:'PetSINA'});
   data.audit.unshift({id:crypto.randomUUID(),at:new Date().toISOString(),actor:account?.name||identity.email,action:caregiver?'Criação por cuidador no aplicativo':'Criação pelo aplicativo',kind:'appointments',recordId:id,before:null,after:data.appointments[0]});
   const results=await db.batch([
    db.prepare('UPDATE tenants SET payload=?,name=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(data),b.name,tenantId,tenant.revision),
    db.prepare('INSERT INTO mobile_firebase_links(uid,tenant_id,tutor_id,created_at) VALUES (?,?,?,?) ON CONFLICT(uid,tenant_id) DO UPDATE SET created_at=excluded.created_at').bind(personalPet.uid,tenantId,tutorId,created),
    db.prepare('INSERT OR IGNORE INTO mobile_clinic_pet_links(tenant_id,tutor_id,clinic_pet_id,account_pet_id,uid,created_at) VALUES (?,?,?,?,?,?)').bind(tenantId,tutorId,clinicPetId,accountPetId,personalPet.uid,created),
   ]);
   if(results[0].meta.changes===1)return Response.json(await accountSnapshot(request),{headers});
  }
  throw new AppError('A agenda mudou enquanto você confirmava. Escolha o horário novamente.',409);
 }catch(e){return failure(e,'Não foi possível confirmar o agendamento.');}
}

async function cancelBooking(request:Request,identity:{uid:string;email:string},body:{tenantId?:unknown;petId?:unknown;appointmentId?:unknown}){
 const tenantId=clean(body.tenantId,64),petId=clean(body.petId,64),appointmentId=clean(body.appointmentId,64);
 if(!/^[\w:-]{16,64}$/.test(tenantId)||!/^[-\w]{16,64}$/.test(petId)||!/^[-\w:]{1,64}$/.test(appointmentId))throw new AppError('Agendamento inválido.',400);
 const db=database();
 for(let attempt=0;attempt<3;attempt++){
  const personalPet=await accessiblePet(identity.uid,petId);
  const link=await db.prepare('SELECT clinic_pet_id FROM mobile_clinic_pet_links WHERE uid=? AND tenant_id=? AND account_pet_id=?').bind(personalPet.uid,tenantId,petId).first<{clinic_pet_id:string}>();
  if(!link)throw new AppError('Agendamento não encontrado.',404);
  const tenant=await db.prepare("SELECT payload,revision FROM tenants WHERE id=? AND status='Ativa'").bind(tenantId).first<{payload:string;revision:number}>();
  if(!tenant)throw new AppError('Estabelecimento não encontrado.',404);
  const data=JSON.parse(tenant.payload) as VetData,appointment=data.appointments.find(value=>value.id===appointmentId&&value.petId===link.clinic_pet_id);
  if(!appointment)throw new AppError('Agendamento não encontrado.',404);
  if(appointment.status==='Cancelado')return Response.json(await accountSnapshot(request),{headers});
  if(!['Agendado','Confirmado'].includes(appointment.status))throw new AppError('Este atendimento não pode mais ser cancelado pelo aplicativo.',409);
  const zone=String(data.settings[0]?.timeZone||'America/Sao_Paulo');
  const now=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
  if(`${appointment.date} ${appointment.time}`<=now)throw new AppError('O horário já começou. Entre em contato com o estabelecimento.',409);
  const before={...appointment};appointment.status='Cancelado';
  data.audit.unshift({id:crypto.randomUUID(),at:new Date().toISOString(),actor:identity.email,action:personalPet.uid===identity.uid?'Cancelamento pelo tutor no aplicativo':'Cancelamento por cuidador no aplicativo',kind:'appointments',recordId:appointmentId,before,after:{...appointment}});
  const updated=await db.prepare('UPDATE tenants SET payload=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(data),tenantId,tenant.revision).run();
  if(updated.meta.changes===1)return Response.json(await accountSnapshot(request),{headers});
 }
 throw new AppError('A agenda mudou. Tente novamente.',409);
}

async function availability(tenantId:string,selection:{service:string;unit:string;professional:string}){
 try{
  if(!/^[\w:-]{16,64}$/.test(tenantId))throw new AppError('Estabelecimento inválido.',400);
  const tenant=await database().prepare("SELECT id,payload FROM tenants WHERE id=? AND status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1").bind(tenantId).first<{id:string;payload:string}>();
  if(!tenant)throw new AppError('Estabelecimento não encontrado.',404);
  const data=JSON.parse(tenant.payload) as VetData,b=data.settings[0],units=data.units.filter(value=>value.active!==false).map(value=>({id:value.id,name:String(value.name)}));
  const establishment={id:tenant.id,name:String(b.name||''),subtitle:String(b.subtitle||''),address:String(b.address||''),phone:String(b.phone||''),category:b.establishmentType||'Clínica veterinária'};
  const unit=selection.unit||units[0]?.name||'',professionals=data.team.filter(value=>value.active!==false&&['Veterinário','Banho e tosa'].includes(value.role)&&recordBelongsToUnit(data,'team',value,unit)).map(value=>({id:value.id,name:String(value.name),role:String(value.role)}));
  const services=mobileServices.filter(service=>professionals.some(value=>value.role===roleFor(service)));
  const service=selection.service||services[0]||'',professional=selection.professional||professionals.find(value=>value.role===roleFor(service))?.name||'';
  const valid=services.includes(service)&&units.some(value=>value.name===unit)&&professionals.some(value=>value.name===professional&&value.role===roleFor(service));
  if(b.mobileBooking!==true||!valid)return Response.json({establishment,bookingEnabled:b.mobileBooking===true,units,professionals,services,dates:[]},{headers});
  const zone=String(b.timeZone||'America/Sao_Paulo'),localToday=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dates=Array.from({length:30},(_,index)=>{const day=new Date(localToday+'T12:00:00Z');day.setUTCDate(day.getUTCDate()+index);const date=day.toISOString().slice(0,10);return {date,slots:publicSlots(data,date,professional,unit,service)}}).filter(value=>value.slots.length);
  return Response.json({establishment,bookingEnabled:true,units,professionals,services,dates},{headers});
 }catch(e){return failure(e,'Não foi possível consultar a agenda.');}
}

function publicSlots(data:VetData,date:string,professional:string,unit:string,service:string){
 const b=data.settings[0],schedule=b.unitSchedules?.[unit]||b,stamp=new Intl.DateTimeFormat('sv-SE',{timeZone:String(b.timeZone||'America/Sao_Paulo'),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()),today=stamp.slice(0,10),candidate=new Date(date+'T12:00:00Z');
 if(!mobileServices.includes(service)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(candidate.getTime())||candidate.toISOString().slice(0,10)!==date||date<today||candidate.getTime()>Date.now()+90*86400000)return [];
 if(Array.isArray(schedule.mobileDays)&&!schedule.mobileDays.includes(candidate.getUTCDay()))return [];
 const toMin=(value:string)=>Number(value.slice(0,2))*60+Number(value.slice(3)),open=toMin(schedule.mobileOpen||'09:00'),close=toMin(schedule.mobileClose||'18:00');
 const unavailable=data.appointments.filter(value=>value.unit===unit&&value.date===date&&value.professional===professional&&!['Cancelado','Faltou'].includes(value.status)).map(value=>[toMin(value.time),toMin(value.time)+Number(value.duration||30)]);
 unavailable.push(...data.blocks.filter(value=>(value.unit||data.units[0]?.name)===unit&&value.date===date&&(value.professional===professional||value.professional==='Todos os profissionais')).map(value=>[toMin(value.time),toMin(value.end)]));
 const result:string[]=[];for(let minute=open;minute+30<=close;minute+=30){const slot=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');if(date===today&&slot<=stamp.slice(11,16))continue;if(!unavailable.some(([start,end])=>minute<end&&minute+30>start))result.push(slot)}return result;
}

function failure(error:unknown,fallback:string){return Response.json({error:error instanceof AppError?error.message:fallback},{status:error instanceof AppError?error.status:503,headers});}
