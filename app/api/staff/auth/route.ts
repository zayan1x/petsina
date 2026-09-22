import {usesStaffCodes} from '@/app/chatgpt-auth';
import {firebaseStaffSession,redeemStaffCode,staffSessionCookie,requireSameOrigin,StaffAuthError} from '@/lib/staff-auth';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 if(!usesStaffCodes())throw new StaffAuthError('Este tipo de acesso não está habilitado.',404);
 requireSameOrigin(request);
 if(!request.headers.get('content-type')?.includes('application/json'))throw new StaffAuthError('Pedido inválido.',400);
 const raw=await request.text();if(raw.length>12000)throw new StaffAuthError('Pedido inválido.',413);
 const body=JSON.parse(raw),token=body.idToken?await firebaseStaffSession(body.idToken,body.register?{companyName:body.companyName,country:body.country,area:body.area}:undefined):await redeemStaffCode(body.code);
 return Response.json({ok:true},{headers:{'Set-Cookie':staffSessionCookie(request,token),'Cache-Control':'no-store'}});
}catch(e){if(!(e instanceof StaffAuthError))console.error("Staff login failure",e instanceof Error?e.message:"Unknown error");return Response.json({error:e instanceof StaffAuthError?e.message:'Não foi possível entrar.'},{status:e instanceof StaffAuthError?e.status:503,headers:{'Cache-Control':'no-store'}})}}
