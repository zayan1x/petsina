import type {VetData} from './vet-data';
import type {MobileSnapshot} from '../shared/mobile-contract';

/** Only records for account pets explicitly linked to this tenant leave its CRM. */
export function linkedPetHistory(data:VetData,tenantId:string,links:{clinic_pet_id:string;account_pet_id:string}[],accessiblePetIds:Set<string>){
 const mapped=new Map(links.filter(link=>accessiblePetIds.has(link.account_pet_id)).map(link=>[link.clinic_pet_id,link.account_pet_id]));
 const name=String(data.settings?.[0]?.name||'Establishment');
 const own=(kind:string)=>Array.isArray(data[kind])?data[kind].filter(row=>mapped.has(String(row.petId))):[];
 const common=(row:any)=>({id:tenantId+':'+String(row.id),petId:mapped.get(String(row.petId))!,establishment:name,unit:String(row.unit||''),origin:'clinic' as const});
 const vaccines:MobileSnapshot['vaccines']=own('vaccines').map(v=>({...common(v),name:String(v.name||''),date:String(v.date||''),next:String(v.next||''),batch:String(v.batch||''),professional:String(v.professional||''),crmv:String(v.crmv||'')}));
 const documents:MobileSnapshot['documents']=own('documents').filter(d=>d.status==='Emitido').map(d=>({...common(d),type:String(d.type||''),date:String(d.date||''),content:String(d.content||''),professional:String(d.professional||''),crmv:String(d.crmv||''),verification:String(d.verification||''),country:String(d.country||data.settings?.[0]?.country||'')}));
 const visits:MobileSnapshot['visits']=own('consultations').filter(c=>c.status==='Finalizado').map(c=>({...common(c),date:String(c.date||''),professional:String(c.professional||''),reason:String(c.reason||''),conduct:String(c.conduct||'')}));
 const weights:MobileSnapshot['weights']=own('weights').filter(w=>Number(w.weight)>0).map(w=>({...common(w),date:String(w.date||''),weight:Number(w.weight)}));
 return {vaccines,documents,visits,weights};
}
