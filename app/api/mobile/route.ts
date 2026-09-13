import {AppError} from '@/lib/vet-store';
import {mobileContext,mobileSnapshot,redeemAccess,book,slots,savePetPreferences} from '@/lib/mobile-store';
export const dynamic='force-dynamic';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:unknown)=>reply({error:error instanceof AppError?error.message:'Não foi possível conectar à clínica. Tente novamente.'},error instanceof AppError?error.status:503);
export async function GET(request:Request){try{
 const ctx=await mobileContext(request),url=new URL(request.url);
 if(url.searchParams.get('action')==='slots')return reply({slots:slots(ctx,url.searchParams.get('date')||'',url.searchParams.get('professional')||'',url.searchParams.get('service')||'',url.searchParams.get('unit')||'')});
 return reply(mobileSnapshot(ctx));
}catch(e){return fail(e)}}
export async function POST(request:Request){try{
 if(Number(request.headers.get('content-length'))>5000)throw new AppError('Pedido muito grande.',413);
 const raw=await request.text();if(raw.length>5000)throw new AppError('Pedido muito grande.',413);
 let body;try{body=JSON.parse(raw)}catch{throw new AppError('Pedido inválido.')}
 if(body.action==='redeem')return reply(await redeemAccess(body.code,body.tenantId));
 const ctx=await mobileContext(request);
 if(body.action==='pet-profile'){await savePetPreferences(ctx,body);return reply(mobileSnapshot(await mobileContext(request)));}
 if(body.action!=='book')throw new AppError('Operação inválida.');
 await book(ctx,body);return reply(mobileSnapshot(await mobileContext(request)));
}catch(e){return fail(e)}}
export async function DELETE(request:Request){try{
 const ctx=await mobileContext(request);
 // Deleting access affects this device only; clinical records remain at the clinic.
 await ctx.db.prepare('DELETE FROM mobile_access WHERE id=?').bind(ctx.access.id).run();return reply({ok:true});
}catch(e){return fail(e)}}
