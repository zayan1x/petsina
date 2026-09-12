import {issueAccess,revokeTutor} from '@/lib/mobile-store';
import {AppError} from '@/lib/vet-store';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)throw new AppError('Origem não autorizada.',403);
 const raw=await request.text();if(raw.length>1000)throw new AppError('Pedido muito grande.',413);
 let b;try{b=JSON.parse(raw)}catch{throw new AppError('Pedido inválido.')}
 if(typeof b.tenantId!=='string'||!b.tenantId||typeof b.tutorId!=='string'||!b.tutorId)throw new AppError('Selecione uma clínica e um tutor.');
 if(b.action==='revoke'){await revokeTutor(b.tenantId,b.tutorId);return Response.json({ok:true})}
 if(b.action!=='invite')throw new AppError('Operação inválida.');
 return Response.json(await issueAccess(b.tenantId,b.tutorId),{headers:{'Cache-Control':'no-store'}});
}catch(e){return Response.json({error:e instanceof AppError?e.message:'Não foi possível configurar o acesso.'},{status:e instanceof AppError?e.status:503})}}
