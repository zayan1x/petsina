import {context,snapshot,mutate,AppError} from '@/lib/vet-store';
import {getChatGPTUser} from '@/app/chatgpt-auth';
import {seedData} from '@/lib/vet-data';
export const dynamic='force-dynamic';
const reply=(data:any,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:Request){try{const url=new URL(request.url),revisionOnly=url.searchParams.get('check')==='revision';if(!await getChatGPTUser())return reply(revisionOnly?{tenantId:'',authenticated:false,revision:0}:{data:seedData(),authenticated:false,revision:0});const ctx=await context(url.searchParams.get('tenant'));if(revisionOnly)return reply({tenantId:ctx.tenant.id,authenticated:true,revision:ctx.tenant.revision});return reply(await snapshot(ctx));}catch(e){console.error('Clinic read',e);return reply({error:e instanceof AppError?e.message:'Não foi possível carregar os dados.',},e instanceof AppError?e.status:503)}}
export async function POST(request:Request){try{if(request.headers.get('origin')&&request.headers.get('origin')!==new URL(request.url).origin)throw new AppError('Origem não autorizada.',403);if(Number(request.headers.get('content-length'))>180000)throw new AppError('Registro muito grande.',413);const raw=await request.text();if(raw.length>180000)throw new AppError('Registro muito grande.',413);const body:any=JSON.parse(raw);const ctx=await context(body.tenantId);const result=await mutate(ctx,body);return reply({...await snapshot(await context(body.tenantId)),...result});}catch(e){console.error('Clinic write',e);return reply({error:e instanceof AppError?e.message:'Não foi possível salvar. Seus dados continuam no formulário.'},e instanceof AppError?e.status:503)}}


