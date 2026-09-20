import {AppError} from '@/lib/vet-store';
import {requireSameOrigin,StaffAuthError} from '@/lib/staff-auth';
import {integrationAdmin,listIntegrationKeys,createIntegrationKey,revokeIntegrationKey} from '@/lib/integration-api';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function failure(error:unknown){return Response.json({error:error instanceof AppError||error instanceof StaffAuthError?error.message:'Não foi possível gerenciar as chaves. Tente novamente.'},{status:error instanceof AppError||error instanceof StaffAuthError?error.status:503,headers})}
export async function GET(request:Request){
 try{return Response.json(await listIntegrationKeys(await integrationAdmin(new URL(request.url).searchParams.get('tenantId'))),{headers})}
 catch(error){return failure(error)}
}
async function readBody(request:Request):Promise<Record<string,unknown>>{
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw new AppError('Envie os dados em JSON.',415);
 const reader=request.body?.getReader();if(!reader)throw new AppError('Pedido inválido.');
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();throw new AppError('Pedido muito grande.',413)}chunks.push(value)}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 let value:unknown;try{value=JSON.parse(new TextDecoder().decode(bytes))}catch{throw new AppError('JSON inválido.')}
 if(!value||typeof value!=='object'||Array.isArray(value))throw new AppError('Pedido inválido.');
 return value as Record<string,unknown>;
}
export async function POST(request:Request){
 try{
  requireSameOrigin(request);
  const body=await readBody(request),ctx=await integrationAdmin(body.tenantId);
  if(body.action==='create')return Response.json(await createIntegrationKey(ctx,body),{status:201,headers});
  if(body.action==='revoke')return Response.json(await revokeIntegrationKey(ctx,body.id),{headers});
  throw new AppError('Operação inválida.');
 }catch(error){return failure(error)}
}
