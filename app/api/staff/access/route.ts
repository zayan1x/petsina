import {env} from 'cloudflare:workers';
import {usesStaffCodes} from '@/app/chatgpt-auth';
import {context,AppError} from '@/lib/vet-store';
import {issueStaffCode,revokeStaffCodes,requireSameOrigin,StaffAuthError} from '@/lib/staff-auth';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 if(!usesStaffCodes())throw new AppError('Códigos da equipe estão disponíveis na hospedagem gratuita.',404);
 requireSameOrigin(request);
 const raw=await request.text();if(raw.length>1500)throw new AppError('Pedido inválido.',413);
 const body=JSON.parse(raw),ctx=await context(body.tenantId);
 if(ctx.role!=='Administrador')throw new AppError('Apenas administradores podem liberar a equipe.',403);
 const email=String(body.email||'').trim().toLowerCase(),owner=env.SINA_OWNER_EMAIL?.trim().toLowerCase();
 const platform=ctx.isSina&&email===owner;
 if(!platform&&(email===owner||!ctx.data.team.some(t=>t.active!==false&&t.email?.toLowerCase()===email&&t.role!=='Tutor')))throw new AppError('Escolha um profissional ativo desta clínica.',403);
 const scope=platform?'platform':ctx.tenant.id;
 if(body.action==='revoke'){await revokeStaffCodes(email,scope);return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});}
 if(body.action!=='invite')throw new AppError('Pedido inválido.');
 const code=await issueStaffCode(email,scope,ctx.user.userId);
 return Response.json({code,expiresInMinutes:30},{headers:{'Cache-Control':'no-store'}});
}catch(e){return Response.json({error:e instanceof Error?e.message:'Acesso indisponível.'},{status:e instanceof AppError||e instanceof StaffAuthError?e.status:503,headers:{'Cache-Control':'no-store'}})}}
