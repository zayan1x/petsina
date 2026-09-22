import {mobileContext} from '@/lib/mobile-store';
import {AppError} from '@/lib/vet-store';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 const ctx=await mobileContext(request);if(ctx.access.kind!=='firebase')throw new AppError('Entre na sua conta PetSINA para ativar notificações.',403);
 const raw=await request.text();if(raw.length>3000)throw new AppError('Pedido muito grande.',413);
 let b;try{b=JSON.parse(raw)}catch{throw new AppError('Pedido inválido.')}
 if(typeof b.token!=='string'||b.token.length<20||b.token.length>2048||!/^[\w:.-]+$/.test(b.token))throw new AppError('Dispositivo inválido.');
 if(b.action==='register'){
  await ctx.db.prepare('DELETE FROM mobile_push_devices WHERE uid=? AND updated_at<?').bind(ctx.access.id,Math.floor(Date.now()/1000)-90*86400).run();
  const count=await ctx.db.prepare('SELECT count(*) AS n FROM mobile_push_devices WHERE uid=? AND token<>?').bind(ctx.access.id,b.token).first<{n:number}>();
  if((count?.n||0)>=10)throw new AppError('Limite de dispositivos atingido.',409);
 }
 if(b.action==='remove')await ctx.db.prepare('DELETE FROM mobile_push_devices WHERE token=? AND uid=?').bind(b.token,ctx.access.id).run();
 else if(b.action==='register'){if(!['pt','en','es'].includes(b.locale))throw new AppError('Idioma inválido.');const stamp=Math.floor(Date.now()/1000);await ctx.db.batch([ctx.db.prepare('INSERT INTO mobile_push_devices (token,uid,tenant_id,tutor_id,updated_at,locale) VALUES (?,?,?,?,?,?) ON CONFLICT(token) DO UPDATE SET uid=excluded.uid,tenant_id=excluded.tenant_id,tutor_id=excluded.tutor_id,updated_at=excluded.updated_at,locale=excluded.locale').bind(b.token,ctx.access.id,ctx.tenant.id,ctx.tutorId,stamp,b.locale),ctx.db.prepare('UPDATE mobile_accounts SET locale=?,updated_at=? WHERE uid=?').bind(b.locale,stamp,ctx.access.id)]);}
 else throw new AppError('Operação inválida.');
 return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});
}catch(e){return Response.json({error:e instanceof AppError?e.message:'Não foi possível configurar as notificações.'},{status:e instanceof AppError?e.status:503,headers:{'Cache-Control':'no-store'}})}}
