import {env} from 'cloudflare:workers';
import {AppError} from '@/lib/vet-store';
import {mobileContext} from '@/lib/mobile-store';
export const dynamic='force-dynamic';
export async function GET(request:Request){try{
 const ctx=await mobileContext(request),key=new URL(request.url).searchParams.get('key')||'';
 if(!key.startsWith(ctx.tenant.id+'/'))throw new AppError('Arquivo não encontrado.',404);
 const paths=[ctx.data.settings[0]?.logo,...ctx.data.pets.filter(p=>p.tutorId===ctx.tutorId).map(p=>p.photo)].filter(p=>typeof p==='string');
 if(!paths.some(p=>{try{return new URL(p,'https://local').searchParams.get('key')===key}catch{return false}}))throw new AppError('Arquivo não encontrado.',404);
 const file=await env.BUCKET?.get(key);if(!file)throw new AppError('Arquivo não encontrado.',404);
 return new Response(file.body,{headers:{'Content-Type':file.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}catch(e){return Response.json({error:e instanceof AppError?e.message:'Arquivo indisponível.'},{status:e instanceof AppError?e.status:503})}}
