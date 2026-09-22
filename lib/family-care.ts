import {AppError,database} from './vet-store';
import {firebaseIdentity} from './firebase-identity';

const stamp=()=>Math.floor(Date.now()/1000);
const today=(timeZone='America/Sao_Paulo')=>new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const clean=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';
const hash=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
const secret=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
type Identity={uid:string;email:string};
type PetRow={id:string;uid:string;name:string;species:string;breed:string;sex:string;photo:string;food:string;activities:string;personality:string;birth:string;food_restrictions:string};
export async function familyIdentity(request:Request){return firebaseIdentity(request)}
export async function accessiblePet(uid:string,petId:unknown,ownerOnly=false){
 if(typeof petId!=='string'||!/^[-\w]{16,64}$/.test(petId))throw new AppError('Pet inválido.',400);
 const pet=await database().prepare('SELECT * FROM mobile_account_pets WHERE id=?').bind(petId).first<PetRow>();
 if(!pet||pet.uid!==uid&&(ownerOnly||!await database().prepare('SELECT 1 AS allowed FROM mobile_pet_family WHERE pet_id=? AND owner_uid=? AND member_uid=?').bind(pet.id,pet.uid,uid).first()))throw new AppError('Pet não encontrado.',404);
 return pet;
}
export async function familyPets(uid:string){return (await database().prepare('SELECT p.* FROM mobile_account_pets p WHERE p.uid=? OR EXISTS (SELECT 1 FROM mobile_pet_family f WHERE f.pet_id=p.id AND f.owner_uid=p.uid AND f.member_uid=?) ORDER BY p.created_at LIMIT 100').bind(uid,uid).all<PetRow>()).results}
export async function familySnapshot(uid:string,petIds:string[]){
 const db=database();if(!petIds.length)return {routines:[],completions:[],memories:[],family:[]};
 const placeholders=petIds.map(()=>'?').join(',');
 const [routines,completions,memories,family,zones]=await Promise.all([
  db.prepare(`SELECT id,pet_id AS petId,kind,title,time,brand,quantity,notes,enabled FROM mobile_care_routines WHERE pet_id IN (${placeholders}) ORDER BY time,title`).bind(...petIds).all(),
  db.prepare(`SELECT c.id,c.pet_id AS petId,c.routine_id AS routineId,c.care_date AS date,c.completed_by AS completedBy,c.completed_at AS completedAt,COALESCE(a.name,'Family member') AS memberName FROM mobile_care_completions c LEFT JOIN mobile_accounts a ON a.uid=c.completed_by WHERE c.pet_id IN (${placeholders}) ORDER BY c.completed_at DESC LIMIT 500`).bind(...petIds).all(),
  db.prepare(`SELECT m.id,m.pet_id AS petId,m.creator_uid AS creatorUid,m.title,m.kind,m.note,m.photo,m.memory_date AS date,m.created_at AS createdAt,COALESCE(a.name,'Family member') AS memberName FROM mobile_pet_memories m LEFT JOIN mobile_accounts a ON a.uid=m.creator_uid WHERE m.pet_id IN (${placeholders}) ORDER BY m.memory_date DESC,m.created_at DESC LIMIT 200`).bind(...petIds).all(),
  db.prepare(`SELECT f.pet_id AS petId,f.member_uid AS memberUid,COALESCE(a.name,'Family member') AS name FROM mobile_pet_family f LEFT JOIN mobile_accounts a ON a.uid=f.member_uid WHERE f.pet_id IN (${placeholders}) ORDER BY f.created_at`).bind(...petIds).all(),
  db.prepare(`SELECT p.id AS petId,COALESCE(NULLIF(a.time_zone,''),'America/Sao_Paulo') AS timeZone FROM mobile_account_pets p LEFT JOIN mobile_accounts a ON a.uid=p.uid WHERE p.id IN (${placeholders})`).bind(...petIds).all<{petId:string;timeZone:string}>(),
 ]);
 return {routines:routines.results,completions:completions.results,memories:memories.results,family:family.results,petTimeZones:Object.fromEntries(zones.results.map(row=>[row.petId,row.timeZone]))};
}
export async function familyAction(request:Request,body:any){
 const identity:Identity=await familyIdentity(request),db=database(),action=body?.action;
 if(action==='join'){
  const code=clean(body.code,80);if(!/^[-\w]{32}$/.test(code))throw new AppError('Código de convite inválido.');
  const invite=await db.prepare('SELECT pet_id,owner_uid FROM mobile_family_invites WHERE token_hash=? AND expires_at>? AND redeemed_at IS NULL').bind(await hash(code),stamp()).first<{pet_id:string;owner_uid:string}>();
  if(!invite)throw new AppError('Convite vencido ou já usado.',409);
  if(invite.owner_uid===identity.uid)throw new AppError('Você já é responsável por este pet.');
  await accessiblePet(invite.owner_uid,invite.pet_id,true);
  const updated=await db.prepare('UPDATE mobile_family_invites SET redeemed_at=? WHERE token_hash=? AND expires_at>? AND redeemed_at IS NULL RETURNING pet_id').bind(stamp(),await hash(code),stamp()).first();
  if(!updated)throw new AppError('Este convite já foi usado.',409);
  await db.prepare('INSERT OR IGNORE INTO mobile_pet_family(pet_id,owner_uid,member_uid,role,created_at) VALUES (?,?,?,?,?)').bind(invite.pet_id,invite.owner_uid,identity.uid,'caregiver',stamp()).run();
  return {ok:true};
 }
 const pet=await accessiblePet(identity.uid,body?.petId,action==='invite'||action==='remove-member'||action==='restrictions');
 const owner=await db.prepare('SELECT time_zone AS timeZone FROM mobile_accounts WHERE uid=?').bind(pet.uid).first<{timeZone:string}>(),petToday=today(owner?.timeZone||'America/Sao_Paulo');
 if(action==='invite'){
  const code=secret();await db.prepare('INSERT INTO mobile_family_invites(id,pet_id,owner_uid,token_hash,expires_at,created_at) VALUES (?,?,?,?,?,?)').bind(crypto.randomUUID(),pet.id,identity.uid,await hash(code),stamp()+1800,stamp()).run();return {code,expiresAt:stamp()+1800};
 }
 if(action==='remove-member'){
  if(body.memberUid===identity.uid)throw new AppError('Use a opção Sair da família.');
  await db.prepare('DELETE FROM mobile_pet_family WHERE pet_id=? AND owner_uid=? AND member_uid=?').bind(pet.id,identity.uid,clean(body.memberUid,128)).run();return {ok:true};
 }
 if(action==='leave'){await db.prepare('DELETE FROM mobile_pet_family WHERE pet_id=? AND member_uid=?').bind(pet.id,identity.uid).run();return {ok:true}}
 if(action==='restrictions'){
  const value=clean(body.restrictions,500);await db.prepare('UPDATE mobile_account_pets SET food_restrictions=?,updated_at=? WHERE id=? AND uid=?').bind(value,stamp(),pet.id,identity.uid).run();return {ok:true};
 }
 if(action==='routine'){
  const kind=body.kind,title=clean(body.title,80),time=clean(body.time,5),brand=clean(body.brand,80),quantity=clean(body.quantity,40),notes=clean(body.notes,300);
  if(!['food','play'].includes(kind)||!title||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw new AppError('Informe tipo, nome e horário do cuidado.');
  if(kind==='food'&&(!brand||!quantity))throw new AppError('Informe marca e quantidade da alimentação.');
  const count=await db.prepare('SELECT count(*) AS n FROM mobile_care_routines WHERE pet_id=? AND enabled=1').bind(pet.id).first<{n:number}>();if((count?.n||0)>=12)throw new AppError('Limite de 12 cuidados ativos por pet.');
  await db.prepare('INSERT INTO mobile_care_routines(id,pet_id,owner_uid,kind,title,time,brand,quantity,notes,created_at) VALUES (?,?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),pet.id,pet.uid,kind,title,time,brand,quantity,notes,stamp()).run();return {ok:true};
 }
 if(action==='remove-routine'){
  const routine=await db.prepare('SELECT owner_uid FROM mobile_care_routines WHERE id=? AND pet_id=?').bind(body.id,pet.id).first<{owner_uid:string}>();if(!routine||routine.owner_uid!==identity.uid)throw new AppError('Somente o responsável principal pode remover este cuidado.',403);
  await db.prepare('UPDATE mobile_care_routines SET enabled=0 WHERE id=? AND pet_id=?').bind(body.id,pet.id).run();return {ok:true};
 }
 if(action==='complete'){
  const routine=await db.prepare('SELECT id FROM mobile_care_routines WHERE id=? AND pet_id=? AND enabled=1').bind(body.id,pet.id).first();if(!routine)throw new AppError('Cuidado não encontrado.',404);
  const result=await db.prepare('INSERT OR IGNORE INTO mobile_care_completions(id,routine_id,pet_id,care_date,completed_by,completed_at) VALUES (?,?,?,?,?,?)').bind(crypto.randomUUID(),body.id,pet.id,petToday,identity.uid,stamp()).run();if(!result.meta.changes)throw new AppError('Alguém da família já registrou este cuidado hoje.',409);return {ok:true};
 }
 if(action==='memory'){
  const title=clean(body.title,80),kind=clean(body.kind,20),note=clean(body.note,300),date=clean(body.date,10),photo=clean(body.photo,500);
  const parsed=new Date(date+'T12:00:00Z');
  if(!title||!['birthday','grooming','milestone','other'].includes(kind)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date||date>petToday)throw new AppError('Informe título, tipo e uma data válida para a memória.');
  const key=new URL(photo,'https://local').searchParams.get('key')||'';
  if(!photo.startsWith('/api/mobile/file?key=')||!key.startsWith('accounts/'+identity.uid+'/'))throw new AppError('Escolha uma foto da sua conta.',403);
  if(!await db.prepare('SELECT 1 AS uploaded FROM uploads WHERE key=?').bind(key).first())throw new AppError('Foto não encontrada.',404);
  await db.prepare('INSERT INTO mobile_pet_memories(id,pet_id,owner_uid,creator_uid,title,kind,note,photo,memory_date,created_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(crypto.randomUUID(),pet.id,pet.uid,identity.uid,title,kind,note,photo,date,stamp()).run();return {ok:true};
 }
 throw new AppError('Ação inválida.');
}
