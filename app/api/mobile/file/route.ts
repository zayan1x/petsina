import {boundedFormData,getFile,maxUploadBytes,putFile} from '@/lib/file-storage';
import {AppError,database} from '@/lib/vet-store';
import {mobileContext} from '@/lib/mobile-store';
import {firebaseIdentity} from '@/lib/firebase-identity';
import {accessiblePet} from '@/lib/family-care';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const key=new URL(request.url).searchParams.get('key')||'';
 if(key.startsWith('accounts/')){const identity=await firebaseIdentity(request),db=database(),photo='/api/mobile/file?key='+encodeURIComponent(key);const owner=await db.prepare('SELECT id FROM mobile_account_pets WHERE photo=?').bind(photo).first<{id:string}>();const memory=owner?null:await db.prepare('SELECT pet_id AS petId FROM mobile_pet_memories WHERE photo=?').bind(photo).first<{petId:string}>();if(!owner&&!memory)throw new AppError('Arquivo não encontrado.',404);await accessiblePet(identity.uid,owner?.id||memory!.petId);const file=await getFile(key);if(!file)throw new AppError('Arquivo não encontrado.',404);return new Response(file.body,{headers:{'Content-Type':file.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})}
 const ctx=await mobileContext(request);
 if(!key.startsWith(ctx.tenant.id+'/'))throw new AppError('Arquivo não encontrado.',404);
 const paths=[ctx.data.settings[0]?.logo,...ctx.data.pets.filter(p=>p.tutorId===ctx.tutorId).map(p=>p.photo)].filter(p=>typeof p==='string');
 if(!paths.some(p=>{try{return new URL(p,'https://local').searchParams.get('key')===key}catch{return false}}))throw new AppError('Arquivo não encontrado.',404);
 const file=await getFile(key);if(!file)throw new AppError('Arquivo não encontrado.',404);
 return new Response(file.body,{headers:{'Content-Type':file.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}catch(e){if(!(e instanceof AppError))console.error('Mobile file read failed',e);return Response.json({error:e instanceof AppError?e.message:'Arquivo indisponível.'},{status:e instanceof AppError?e.status:503})}}
export async function POST(request:Request){try{
 const identity=await firebaseIdentity(request),origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)throw new AppError('Origem não autorizada.',403);
 const form=await boundedFormData(request),file=form.get('file');if(!(file instanceof File)||file.size>maxUploadBytes())throw new AppError('Use uma foto de até '+maxUploadBytes()/1024/1024+' MB.',413);if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw new AppError('Envie uma foto PNG, JPG ou WebP.');
 const key='accounts/'+identity.uid+'/'+crypto.randomUUID();await putFile(key,file);return Response.json({url:'/api/mobile/file?key='+encodeURIComponent(key)});
}catch(e){return Response.json({error:e instanceof Error?e.message:'Falha no envio da foto.'},{status:e instanceof AppError?e.status:503})}}
