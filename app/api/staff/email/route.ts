import {env} from 'cloudflare:workers';
import {requireSameOrigin,StaffAuthError} from '@/lib/staff-auth';
import {verifyFirebaseToken} from '@/lib/firebase-token';
import {sendStaffVerification,staffEmailConfigured} from '@/lib/staff-email';

export const dynamic='force-dynamic';

export async function POST(request:Request){
 try{
  requireSameOrigin(request);
  if(!staffEmailConfigured())throw new StaffAuthError('O envio personalizado ainda não está configurado.',503);
  if(!request.headers.get('content-type')?.includes('application/json'))throw new StaffAuthError('Pedido inválido.',400);
  const raw=await request.text();if(raw.length>12000)throw new StaffAuthError('Pedido inválido.',413);
  const body=JSON.parse(raw) as {idToken?:unknown;type?:unknown};
  if(body.type!=='verify'||typeof body.idToken!=='string')throw new StaffAuthError('Pedido inválido.',400);
  const identity=await verifyFirebaseToken(body.idToken,env.FIREBASE_PROJECT_ID||'',undefined,false);
  if(!identity)throw new StaffAuthError('Entre novamente para confirmar o e-mail.',401);
  await sendStaffVerification(identity.email,new URL('/clinica',request.url).toString());
  return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});
 }catch(error){
  if(!(error instanceof StaffAuthError))console.error('Staff email failure',error instanceof Error?error.message:'Unknown error');
  return Response.json({error:error instanceof StaffAuthError?error.message:'Não foi possível enviar o e-mail agora.'},{status:error instanceof StaffAuthError?error.status:503,headers:{'Cache-Control':'no-store'}});
 }
}
