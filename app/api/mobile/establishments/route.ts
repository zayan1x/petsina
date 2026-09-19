import {database,AppError} from '@/lib/vet-store';
export const dynamic='force-dynamic';
type EstablishmentRow={id:string;name:string|null;subtitle:string|null;address:string|null;phone:string|null};
export async function GET(request:Request){
 const q=new URL(request.url).searchParams.get('q')?.trim()||'';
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
