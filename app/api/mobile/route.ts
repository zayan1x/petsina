import {AppError} from '@/lib/vet-store';
import {firebaseIdentity} from '@/lib/firebase-identity';
import {database} from '@/lib/vet-store';
import {mobileContext,mobileSnapshot,redeemAccess,book,cancelCodeBooking,slots,savePetPreferences,linkFirebase,accountSnapshot,saveAccountPet,saveAccountPetPreferences,saveAccountRegion,saveAccountLanguage} from '@/lib/mobile-store';
export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:unknown)=>reply({error:error instanceof AppError?error.message:'Não foi possível conectar à clínica. Tente novamente.'},error instanceof AppError?error.status:503);
export async function GET(request:Request){try{
 const url=new URL(request.url),bearer=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]||'';
 if(bearer.includes('.')&&!url.searchParams.get('action'))return reply(await accountSnapshot(request));
 const ctx=await mobileContext(request);
 if(url.searchParams.get('action')==='slots')return reply({slots:slots(ctx,url.searchParams.get('date')||'',url.searchParams.get('professional')||'',url.searchParams.get('service')||'',url.searchParams.get('unit')||'')});
 return reply(mobileSnapshot(ctx));
}catch(e){return fail(e)}}
export async function POST(request:Request){try{
 if(Number(request.headers.get('content-length'))>5000)throw new AppError('Pedido muito grande.',413);
 const raw=await request.text();if(raw.length>5000)throw new AppError('Pedido muito grande.',413);
 let body;try{body=JSON.parse(raw)}catch{throw new AppError('Pedido inválido.')}
 if(body.action==='redeem')return reply(await redeemAccess(body.code,body.tenantId));
 if(body.action==='firebase-link')return reply(await linkFirebase(request,body.code,body.tenantId));
 if(body.action==='account-region')return reply(await saveAccountRegion(request,body.country,body.area,body.timeZone));
 if(body.action==='account-language')return reply(await saveAccountLanguage(request,body.locale));
 const bearer=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]||'';
 if(bearer.includes('.')&&body.action==='personal-pet')return reply(await saveAccountPet(request,body.pet));
 if(bearer.includes('.')&&body.action==='pet-profile')return reply(await saveAccountPetPreferences(request,body.petId,body.preferences));
 const ctx=await mobileContext(request);
 if(body.action==='pet-profile'){await savePetPreferences(ctx,body);return reply(mobileSnapshot(await mobileContext(request)));}
 if(body.action==='cancel-booking'){await cancelCodeBooking(ctx,body.appointmentId,body.petId);return reply(mobileSnapshot(await mobileContext(request)));}
 if(body.action!=='book')throw new AppError('Operação inválida.');
 await book(ctx,body);return reply(mobileSnapshot(await mobileContext(request)));
}catch(e){return fail(e)}}
export async function DELETE(request:Request){try{
 if(new URL(request.url).searchParams.get('action')==='account-links'){
  const identity=await firebaseIdentity(request),db=database();
  await db.batch([
   db.prepare('DELETE FROM mobile_care_completions WHERE pet_id IN (SELECT id FROM mobile_account_pets WHERE uid=?) OR completed_by=?').bind(identity.uid,identity.uid),
   db.prepare('DELETE FROM mobile_pet_memories WHERE pet_id IN (SELECT id FROM mobile_account_pets WHERE uid=?) OR creator_uid=?').bind(identity.uid,identity.uid),
   db.prepare('DELETE FROM mobile_care_routines WHERE pet_id IN (SELECT id FROM mobile_account_pets WHERE uid=?)').bind(identity.uid),
   db.prepare('DELETE FROM mobile_family_invites WHERE owner_uid=?').bind(identity.uid),
   db.prepare('DELETE FROM mobile_pet_family WHERE owner_uid=? OR member_uid=?').bind(identity.uid,identity.uid),
   db.prepare('DELETE FROM mobile_push_devices WHERE uid=?').bind(identity.uid),db.prepare('DELETE FROM mobile_clinic_pet_links WHERE uid=?').bind(identity.uid),db.prepare('DELETE FROM mobile_firebase_links WHERE uid=?').bind(identity.uid),db.prepare('DELETE FROM mobile_account_pets WHERE uid=?').bind(identity.uid),db.prepare('DELETE FROM mobile_accounts WHERE uid=?').bind(identity.uid)]);return reply({ok:true});
 }
 const ctx=await mobileContext(request);
 // Deleting access affects this device only; clinical records remain at the clinic.
 if(ctx.access.kind==='firebase'){
  await ctx.db.batch([ctx.db.prepare('DELETE FROM mobile_push_devices WHERE uid=? AND tenant_id=?').bind(ctx.access.id,ctx.tenant.id),ctx.db.prepare('DELETE FROM mobile_clinic_pet_links WHERE uid=? AND tenant_id=?').bind(ctx.access.id,ctx.tenant.id),ctx.db.prepare('DELETE FROM mobile_firebase_links WHERE uid=? AND tenant_id=?').bind(ctx.access.id,ctx.tenant.id)]);
  return reply({ok:true});
 }
 await ctx.db.prepare('DELETE FROM mobile_access WHERE id=?').bind(ctx.access.id).run();return reply({ok:true});
}catch(e){return fail(e)}}
