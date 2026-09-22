import {AppError} from '@/lib/vet-store';
import {familyAction} from '@/lib/family-care';
import {accountSnapshot} from '@/lib/mobile-store';
export const dynamic='force-dynamic';
export async function POST(request:Request){try{
 if(Number(request.headers.get('content-length'))>4000)throw new AppError('Pedido grande demais.',413);
 const raw=await request.text();if(raw.length>4000)throw new AppError('Pedido grande demais.',413);
 const body=JSON.parse(raw);const result=await familyAction(request,body);return Response.json({...await accountSnapshot(request),invite:body.action==='invite'?result:undefined},{headers:{'Cache-Control':'no-store'}});
}catch(error){return Response.json({error:error instanceof AppError?error.message:'Não foi possível salvar o cuidado.'},{status:error instanceof AppError?error.status:503,headers:{'Cache-Control':'no-store'}})}}
export async function GET(request:Request){try{return Response.json(await accountSnapshot(request),{headers:{'Cache-Control':'no-store'}})}catch(error){return Response.json({error:error instanceof AppError?error.message:'Não foi possível carregar os cuidados.'},{status:error instanceof AppError?error.status:503})}}
