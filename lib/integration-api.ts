import {database,context,AppError} from './vet-store';
import {newToken,tokenHash} from './opaque-token';
import {services,stages,type VetData,type RecordData} from './vet-data';

export const integrationResources=['pets','tutors','appointments','units','services'] as const;
export type IntegrationResource=typeof integrationResources[number];
export const integrationScopes=integrationResources.map(resource=>`${resource}:read`);
const now=()=>Math.floor(Date.now()/1000);
const rateLimit=120;
const publicHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
type KeyRow={id:string;tenant_id:string;name:string;prefix:string;scopes:string;created_at:number;expires_at:number;last_used_at:number|null;revoked_at:number|null};
type AccessRow=KeyRow&{payload:string;revision:number};
export class IntegrationError extends Error{
 constructor(public code:string,message:string,public status:number,public headers:Record<string,string>={}){super(message)}
}
export function integrationFailure(error:unknown){
 const known=error instanceof IntegrationError;
 return Response.json({error:{code:known?error.code:'service_unavailable',message:known?error.message:'The integration API is temporarily unavailable.'}},{status:known?error.status:503,headers:{...publicHeaders,...(known?error.headers:{})}});
}
export function integrationMethodNotAllowed(){return integrationFailure(new IntegrationError('method_not_allowed','This API version supports read-only GET requests.',405,{Allow:'GET'}))}
function unauthorized(){return new IntegrationError('invalid_api_key','A valid, active API key is required.',401,{'WWW-Authenticate':'Bearer realm="PetSINA"'})}
function metadata(key:KeyRow){return {id:key.id,name:key.name,prefix:key.prefix,scopes:JSON.parse(key.scopes) as string[],createdAt:key.created_at,expiresAt:key.expires_at,lastUsedAt:key.last_used_at,revokedAt:key.revoked_at}}

export async function integrationAdmin(tenantId:unknown){
 if(typeof tenantId!=='string'||!tenantId.trim()||tenantId.length>150)throw new AppError('Selecione a empresa para gerenciar a integração.');
 const ctx=await context(tenantId);
 if(ctx.role!=='Administrador')throw new AppError('Apenas administradores podem gerenciar as chaves de integração.',403);
 return ctx;
}
export async function listIntegrationKeys(ctx:Awaited<ReturnType<typeof integrationAdmin>>){
 const rows=await ctx.db.prepare('SELECT id,tenant_id,name,prefix,scopes,created_at,expires_at,last_used_at,revoked_at FROM integration_api_keys WHERE tenant_id=? ORDER BY (revoked_at IS NOT NULL OR expires_at<=?) ASC,created_at DESC,id DESC LIMIT 100').bind(ctx.tenant.id,now()).all<KeyRow>();
 return {keys:rows.results.map(metadata)};
}
export async function createIntegrationKey(ctx:Awaited<ReturnType<typeof integrationAdmin>>,body:Record<string,unknown>){
 const name=typeof body.name==='string'?body.name.trim():'';
 if(!name||name.length>80)throw new AppError('Dê um nome à integração, com até 80 caracteres.');
 if(!Array.isArray(body.scopes)||!body.scopes.length||body.scopes.length>integrationScopes.length||body.scopes.some(scope=>typeof scope!=='string'||!integrationScopes.includes(scope))||new Set(body.scopes).size!==body.scopes.length)throw new AppError('Escolha as permissões de consulta da integração.');
 const days=body.expiresInDays??90;
 if(typeof days!=='number'||![30,90,365].includes(days))throw new AppError('Escolha uma validade de 30, 90 ou 365 dias.');
 const secret='ps_live_'+newToken(),created=now();
 const key:KeyRow={id:crypto.randomUUID(),tenant_id:ctx.tenant.id,name,prefix:secret.slice(0,16),scopes:JSON.stringify(body.scopes),created_at:created,expires_at:created+days*86400,last_used_at:null,revoked_at:null};
 // Keep the quota check and insert atomic when administrators create keys concurrently.
 const result=await ctx.db.prepare(`INSERT INTO integration_api_keys (id,tenant_id,name,prefix,token_hash,scopes,created_by,created_at,expires_at)
 SELECT ?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM integration_api_keys WHERE tenant_id=? AND revoked_at IS NULL AND expires_at>?)<20`).bind(key.id,key.tenant_id,key.name,key.prefix,await tokenHash(secret),key.scopes,ctx.user.userId,key.created_at,key.expires_at,key.tenant_id,created).run();
 if(result.meta.changes!==1)throw new AppError('A empresa já tem 20 chaves ativas. Revogue uma antes de criar outra.',409);
 return {key:metadata(key),secret};
}
export async function revokeIntegrationKey(ctx:Awaited<ReturnType<typeof integrationAdmin>>,id:unknown){
 if(typeof id!=='string'||!id||id.length>100)throw new AppError('Selecione uma chave válida.');
 const found=await ctx.db.prepare('UPDATE integration_api_keys SET revoked_at=COALESCE(revoked_at,?),revoked_by=COALESCE(revoked_by,?) WHERE id=? AND tenant_id=? RETURNING id').bind(now(),ctx.user.userId,id,ctx.tenant.id).first();
 if(!found)throw new AppError('Chave não encontrada nesta empresa.',404);
 return {ok:true};
}

async function authenticate(request:Request,resource?:IntegrationResource){
 const value=request.headers.get('authorization')||'';
 const match=/^Bearer (ps_live_[A-Za-z0-9_-]{32})$/i.exec(value);
 if(!match)throw unauthorized();
 const db=database(),instant=now();
 // Tenant selection comes only from the credential, never from the request URL or a staff cookie.
 const key=await db.prepare(`SELECT k.id,k.tenant_id,k.name,k.prefix,k.scopes,k.created_at,k.expires_at,k.last_used_at,k.revoked_at,t.payload,t.revision
 FROM integration_api_keys k JOIN tenants t ON t.id=k.tenant_id
 WHERE k.token_hash=? AND k.revoked_at IS NULL AND k.expires_at>? AND t.status='Ativa'`).bind(await tokenHash(match[1]),instant).first<AccessRow>();
 if(!key)throw unauthorized();
 const window=Math.floor(instant/60)*60;
 const accepted=await db.prepare(`UPDATE integration_api_keys SET request_count=CASE WHEN window_start=? THEN request_count+1 ELSE 1 END,window_start=?,last_used_at=?
 WHERE id=? AND revoked_at IS NULL AND expires_at>? AND (window_start<>? OR request_count<?) RETURNING id`).bind(window,window,instant,key.id,instant,window,rateLimit).first();
 if(!accepted){
  const active=await db.prepare('SELECT id FROM integration_api_keys WHERE id=? AND revoked_at IS NULL AND expires_at>?').bind(key.id,instant).first();
  if(!active)throw unauthorized();
  throw new IntegrationError('rate_limit_exceeded','This key has reached 120 requests per minute. Retry after the indicated delay.',429,{'Retry-After':String(60-instant%60)});
 }
 if(resource&&!(JSON.parse(key.scopes) as string[]).includes(resource+':read'))throw new IntegrationError('insufficient_scope','This key does not allow reading '+resource+'.',403);
 return key;
}
export async function authorizeIntegrationKey(request:Request){await authenticate(request)}

const stringValue=(record:RecordData,key:string)=>typeof record[key]==='string'?record[key]:'';
const numberValue=(record:RecordData,key:string)=>Number.isFinite(Number(record[key]))?Number(record[key]):0;
function selectStrings(record:RecordData,fields:string[]){return Object.fromEntries(fields.map(field=>[field,stringValue(record,field)])) as RecordData}
function resourceRows(data:VetData,resource:IntegrationResource):RecordData[]{
 switch(resource){
  case 'pets':return (data.pets||[]).map(p=>selectStrings(p,['id','name','tutorId','species','breed','sex','birth']));
  case 'tutors':return (data.tutors||[]).map(t=>selectStrings(t,['id','name','email','phone']));
  case 'units':return (data.units||[]).map(u=>selectStrings(u,['id','name','address']));
  case 'appointments':return (data.appointments||[]).map(a=>({...selectStrings(a,['id','petId','date','time','service','professional','unit','status','source']),duration:numberValue(a,'duration'),price:numberValue(a,'price')}));
  case 'services':{
   const ids=['consultation','follow-up','vaccination','exam','grooming','bath','haircut','pet-shop'];
   return services.map((name,index)=>({id:ids[index],name})).filter((_,index)=>data.settings?.[0]?.plan==='Clínico'||index>=4);
  }
 }
}
function positiveInteger(params:URLSearchParams,name:string,fallback:number,max=Number.MAX_SAFE_INTEGER){
 const value=params.get(name);
 if(value===null)return fallback;
 if(!/^[1-9]\d*$/.test(value)||!Number.isSafeInteger(Number(value))||Number(value)>max)throw new IntegrationError('invalid_parameter',name+' must be an integer between 1 and '+max+'.',400);
 return Number(value);
}
function dateParameter(params:URLSearchParams,name:string){
 const value=params.get(name);if(value===null)return '';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value+'T00:00:00Z'))||new Date(value+'T00:00:00Z').toISOString().slice(0,10)!==value)throw new IntegrationError('invalid_parameter',name+' must be a valid date in YYYY-MM-DD format.',400);
 return value;
}
export async function readIntegrationResource(request:Request,path:string[]){
 try{
  const url=new URL(request.url);
  if(url.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw new IntegrationError('https_required','Use HTTPS to access this API.',400);
  if(path.length<1||path.length>2||!integrationResources.includes(path[0] as IntegrationResource))throw new IntegrationError('resource_not_found','Unknown API resource.',404);
  const resource=path[0] as IntegrationResource,key=await authenticate(request,resource),params=url.searchParams;
  const allowed=path.length===2?['revision']:['page','limit','revision',...(resource==='pets'?['tutorId']:resource==='appointments'?['from','to','status','petId','unit']:[])];
  for(const name of params.keys()){
   if(!allowed.includes(name)||params.getAll(name).length!==1||!params.get(name)||params.get(name)!.length>150)throw new IntegrationError('invalid_parameter','Unknown, repeated or invalid query parameter: '+name+'.',400);
  }
  const revision=positiveInteger(params,'revision',key.revision);
  if(revision!==key.revision)throw new IntegrationError('snapshot_changed','Company data changed. Restart pagination using the latest revision.',409);
  const meta={apiVersion:'v1',tenantId:key.tenant_id,revision:key.revision};
  let rows=resourceRows(JSON.parse(key.payload) as VetData,resource);
  if(path.length===2){
   const item=rows.find(row=>row.id===path[1]);
   if(!item)throw new IntegrationError('record_not_found','Record not found.',404);
   return Response.json({data:item,meta},{headers:publicHeaders});
  }
  const page=positiveInteger(params,'page',1),limit=positiveInteger(params,'limit',50,100);
  if(!Number.isSafeInteger((page-1)*limit))throw new IntegrationError('invalid_parameter','Page exceeds the supported range.',400);
  if(resource==='pets'&&params.has('tutorId'))rows=rows.filter(row=>row.tutorId===params.get('tutorId'));
  if(resource==='appointments'){
   const from=dateParameter(params,'from'),to=dateParameter(params,'to'),status=params.get('status');
   if(from&&to&&from>to)throw new IntegrationError('invalid_parameter','from must be on or before to.',400);
   if(status&&!stages.includes(status))throw new IntegrationError('invalid_parameter','Unknown appointment status.',400);
   rows=rows.filter(row=>(!from||row.date>=from)&&(!to||row.date<=to)&&(!status||row.status===status)&&(!params.has('petId')||row.petId===params.get('petId'))&&(!params.has('unit')||row.unit===params.get('unit')));
  }
  rows.sort((a,b)=>{const left=resource==='appointments'?a.date+a.time+a.id:a.id,right=resource==='appointments'?b.date+b.time+b.id:b.id;return left<right?-1:left>right?1:0});
  return Response.json({data:rows.slice((page-1)*limit,page*limit),meta:{...meta,page,limit,total:rows.length,totalPages:Math.ceil(rows.length/limit)}},{headers:publicHeaders});
 }catch(error){return integrationFailure(error)}
}
