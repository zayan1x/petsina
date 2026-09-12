import {context,filtered,AppError} from '@/lib/vet-store';
import {getFile,putFile,maxUploadBytes,boundedFormData} from '@/lib/file-storage';
export async function POST(request:Request){try{
 if(request.headers.get('origin')!==new URL(request.url).origin)throw new AppError('Origem não autorizada.',403);
 const params=new URL(request.url).searchParams,ctx=await context(params.get('tenant'));
 if(!['Administrador','Veterinário','Banho e tosa'].includes(ctx.role))throw new AppError('Sem permissão para anexar arquivos.',403);
 const f=await boundedFormData(request),file=f.get('file');
 if(!(file instanceof File)||file.size>maxUploadBytes())throw new AppError('Use um arquivo de até '+maxUploadBytes()/1024/1024+' MB.',413);
 if(!['image/png','image/jpeg','image/webp','application/pdf'].includes(file.type))throw new AppError('Envie PNG, JPG, WebP ou PDF.');
 const key=ctx.tenant.id+'/'+crypto.randomUUID();await putFile(key,file);
 return Response.json({url:'/api/files?tenant='+ctx.tenant.id+'&key='+encodeURIComponent(key),name:file.name});
}catch(e){return Response.json({error:e instanceof Error?e.message:'Falha no upload'},{status:e instanceof AppError?e.status:503})}}
export async function GET(request:Request){try{
 const p=new URL(request.url).searchParams,ctx=await context(p.get('tenant')),key=p.get('key')||'';
 if(!key.startsWith(ctx.tenant.id+'/'))throw new AppError('Arquivo não encontrado.',404);
 if(ctx.role!=='Administrador'&&!JSON.stringify(filtered(ctx)).includes(encodeURIComponent(key)))throw new AppError('Sem permissão para acessar o arquivo.',403);
 const f=await getFile(key);if(!f)throw new AppError('Arquivo não encontrado.',404);
 return new Response(f.body,{headers:{'Content-Type':f.httpMetadata.contentType||'application/octet-stream','Content-Disposition':'inline','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'}});
}catch(e){return Response.json({error:e instanceof Error?e.message:'Arquivo indisponível'},{status:e instanceof AppError?e.status:503})}}
