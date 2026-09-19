import {database,AppError} from '@/lib/vet-store';
import type {VetData} from '@/lib/vet-data';
export const dynamic='force-dynamic';
type EstablishmentRow={id:string;name:string|null;subtitle:string|null;address:string|null;phone:string|null};
export async function GET(request:Request){
 const url=new URL(request.url),tenantId=url.searchParams.get('tenantId')?.trim()||'',q=url.searchParams.get('q')?.trim()||'';
 if(tenantId)return availability(tenantId);
 if(q.length<1||q.length>80)return Response.json({establishments:[]},{headers:{'Cache-Control':'no-store'}});
 try{
  const result=await database().prepare(`SELECT id,
   json_extract(payload,'$.settings[0].name') AS name,
   json_extract(payload,'$.settings[0].subtitle') AS subtitle,
   json_extract(payload,'$.settings[0].address') AS address,
   json_extract(payload,'$.settings[0].phone') AS phone
   FROM tenants WHERE status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1
   AND (instr(lower(json_extract(payload,'$.settings[0].name')),lower(?))>0
    OR instr(lower(json_extract(payload,'$.settings[0].subtitle')),lower(?))>0
    OR instr(lower(json_extract(payload,'$.settings[0].address')),lower(?))>0)
   ORDER BY name LIMIT 12`).bind(q,q,q).all();
  return Response.json({establishments:(result.results as unknown as EstablishmentRow[]).map(r=>({id:r.id,name:r.name||'',subtitle:r.subtitle||'',address:r.address||'',phone:r.phone||''}))},{headers:{'Cache-Control':'no-store'}});
 }catch(e){return Response.json({error:'Não foi possível buscar estabelecimentos.'},{status:e instanceof AppError?e.status:503,headers:{'Cache-Control':'no-store'}})}
}

async function availability(tenantId:string){
 const headers={'Cache-Control':'no-store'};
 try{
  if(!/^[-\w]{16,64}$/.test(tenantId))throw new AppError('Estabelecimento inválido.',400);
  const tenant=await database().prepare("SELECT id,payload FROM tenants WHERE id=? AND status='Ativa' AND json_extract(payload,'$.settings[0].mobileDirectory')=1").bind(tenantId).first<{id:string;payload:string}>();
  if(!tenant)throw new AppError('Estabelecimento não encontrado.',404);
  const data=JSON.parse(tenant.payload) as VetData,b=data.settings[0],unit=data.units.find(value=>value.active!==false)?.name||'',professional=data.team.find(value=>value.active!==false&&value.role==='Veterinário')?.name||'';
  const establishment={id:tenant.id,name:String(b.name||''),subtitle:String(b.subtitle||''),address:String(b.address||''),phone:String(b.phone||'')};
  if(b.mobileBooking!==true||!unit||!professional)return Response.json({establishment,bookingEnabled:false,unit,professional,service:'Consulta veterinária',dates:[]},{headers});
  const dates=Array.from({length:14},(_,index)=>{const day=new Date();day.setUTCHours(12,0,0,0);day.setUTCDate(day.getUTCDate()+index);const date=day.toISOString().slice(0,10);return {date,slots:publicSlots(data,date,professional,unit)}}).filter(value=>value.slots.length);
  return Response.json({establishment,bookingEnabled:true,unit,professional,service:'Consulta veterinária',dates},{headers});
 }catch(e){return Response.json({error:e instanceof AppError?e.message:'Não foi possível consultar a agenda.'},{status:e instanceof AppError?e.status:503,headers});}
}

function publicSlots(data:VetData,date:string,professional:string,unit:string){
 const b=data.settings[0],stamp=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date()),today=stamp.slice(0,10);
 if(Array.isArray(b.mobileDays)&&!b.mobileDays.includes(new Date(date+'T12:00:00Z').getUTCDay()))return [];
 const toMin=(value:string)=>Number(value.slice(0,2))*60+Number(value.slice(3)),open=toMin(b.mobileOpen||'09:00'),close=toMin(b.mobileClose||'18:00');
 const unavailable=data.appointments.filter(value=>value.date===date&&value.professional===professional&&value.unit===unit&&!['Cancelado','Faltou'].includes(value.status)).map(value=>[toMin(value.time),toMin(value.time)+Number(value.duration||30)]);
 unavailable.push(...data.blocks.filter(value=>value.date===date&&(value.professional===professional||value.professional==='Todos os profissionais')).map(value=>[toMin(value.time),toMin(value.end)]));
 const result:string[]=[];for(let minute=open;minute+30<=close;minute+=30){const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');if(date===today&&time<=stamp.slice(11,16))continue;if(!unavailable.some(([start,end])=>minute<end&&minute+30>start))result.push(time)}return result;
}
