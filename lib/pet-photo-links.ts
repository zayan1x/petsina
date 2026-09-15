import type {RecordData} from './vet-data';

type D1Like={prepare:(query:string)=>any};
type AccountPet={id:string;uid:string;name:string;species:string};

const petKey=(pet:Pick<RecordData,'name'> & {species?:unknown})=>
 String(pet.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('pt-BR')+'\u0000'+
 String(pet.species||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('pt-BR');

export async function reconcileTutorPetPhotos(db:D1Like,tenantId:string,tutorId:string,clinicPets:RecordData[]){
 const personal=(await db.prepare(`SELECT p.id,p.uid,p.name,p.species
  FROM mobile_account_pets p JOIN mobile_firebase_links f ON f.uid=p.uid
  WHERE f.tenant_id=? AND f.tutor_id=?`).bind(tenantId,tutorId).all<AccountPet>()).results as AccountPet[];
 const clinic=clinicPets.filter(p=>p.tutorId===tutorId);
 const byPersonal=new Map<string,AccountPet[]>(),byClinic=new Map<string,RecordData[]>();
 for(const pet of personal){const key=petKey(pet);byPersonal.set(key,[...(byPersonal.get(key)||[]),pet]);}
 for(const pet of clinic){const key=petKey(pet);byClinic.set(key,[...(byClinic.get(key)||[]),pet]);}
 const statements=[];
 for(const [key,accountPets] of byPersonal){
  const clinicMatches=byClinic.get(key)||[];
  if(accountPets.length===1&&clinicMatches.length===1)statements.push(db.prepare(`INSERT OR IGNORE INTO mobile_clinic_pet_links
   (tenant_id,tutor_id,clinic_pet_id,account_pet_id,uid,created_at) VALUES (?,?,?,?,?,?)`).bind(tenantId,tutorId,clinicMatches[0].id,accountPets[0].id,accountPets[0].uid,Math.floor(Date.now()/1000)));
 }
 if(statements.length)await Promise.all(statements.map(statement=>statement.run()));
}

export async function reconcileAccountPetPhotos(db:D1Like,uid:string){
 const links=(await db.prepare('SELECT tenant_id,tutor_id FROM mobile_firebase_links WHERE uid=?').bind(uid).all<{tenant_id:string;tutor_id:string}>()).results as {tenant_id:string;tutor_id:string}[];
 for(const link of links){
  const tenant=await db.prepare('SELECT payload FROM tenants WHERE id=?').bind(link.tenant_id).first<{payload:string}>();
  if(tenant)await reconcileTutorPetPhotos(db,link.tenant_id,link.tutor_id,JSON.parse(tenant.payload).pets||[]);
 }
}

export async function reconcileClinicPetPhotos(db:D1Like,tenantId:string,clinicPets:RecordData[]){
 const tutors=(await db.prepare('SELECT DISTINCT tutor_id FROM mobile_firebase_links WHERE tenant_id=?').bind(tenantId).all<{tutor_id:string}>()).results as {tutor_id:string}[];
 for(const {tutor_id:tutorId} of tutors)await reconcileTutorPetPhotos(db,tenantId,tutorId,clinicPets);
}

export async function addTutorPhotosToClinicSnapshot(db:D1Like,tenantId:string,pets:RecordData[]){
 if(!pets.length)return;
 const links=(await db.prepare(`SELECT l.clinic_pet_id,l.account_pet_id
  FROM mobile_clinic_pet_links l JOIN mobile_account_pets p ON p.id=l.account_pet_id AND p.uid=l.uid
  WHERE l.tenant_id=? AND p.photo<>''`).bind(tenantId).all<{clinic_pet_id:string;account_pet_id:string}>()).results as {clinic_pet_id:string;account_pet_id:string}[];
 const accountPetByClinic=new Map(links.map(link=>[link.clinic_pet_id,link.account_pet_id]));
 for(const pet of pets){const accountPetId=accountPetByClinic.get(pet.id);if(!pet.photo&&accountPetId)pet.photo='/api/files?tenant='+encodeURIComponent(tenantId)+'&accountPet='+encodeURIComponent(accountPetId);}
}
