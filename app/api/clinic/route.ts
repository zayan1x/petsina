import {context,snapshot,mutate,AppError} from '@/lib/vet-store';
import {getChatGPTUser} from '@/app/chatgpt-auth';
import {seedData} from '@/lib/vet-data';
export const dynamic='force-dynamic';
const reply=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){try{if(!await getChatGPTUser())return reply({data:seedData(),authenticated:false,revision:0});return reply(await snapshot(await context(new URL(request.url).searchParams.get('tenant'))));}catch(e){console.error('Clinic read',e);return reply({error:e instanceof AppError?e.message:'Não foi possível carregar os dados.',},e instanceof AppError?e.status:503)}}
export async function POST(request:Request){try{if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)throw new AppError('Origem não autorizada.',403);if(Number(request.headers.get('content-length'))>180000)throw new AppError('Registro muito grande.',413);const raw=await request.text();if(raw.length>180000)throw new AppError('Registro muito grande.',413);const body:any=JSON.parse(raw);const ctx=await context(body.tenantId);const result=await mutate(ctx,body);return reply({...await snapshot(await context(body.tenantId)),...result});}catch(e){console.error('Clinic write',e);return reply({error:e instanceof AppError?e.message:'Não foi possível salvar. Seus dados continuam no formulário.'},e instanceof AppError?e.status:503)}}


