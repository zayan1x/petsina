import {env} from 'cloudflare:workers';
import {AppError} from './vet-store';
export const maxUploadBytes=()=>env.FILE_STORAGE==='d1'?1024*1024:5*1024*1024;
export async function putFile(key:string,file:File){
 const content=await file.arrayBuffer();
 if(env.FILE_STORAGE==='d1'){
  if(!env.DB)throw new AppError('Armazenamento indisponível.',503);
  // Atomic quota leaves room for clinic records within the Workers Free database.
  const r=await env.DB.prepare('INSERT INTO uploads (key,mime,name,size,data) SELECT ?,?,?,?,? WHERE (SELECT COALESCE(SUM(size),0) FROM uploads)+?<=104857600')
  .bind(key,file.type,file.name.slice(0,200),file.size,content,file.size).run();
  if(r.meta.changes!==1)throw new AppError('O espaço gratuito para anexos está cheio (100 MB). Fale com a SINA para organizar os arquivos.',409);
 }else{
  if(!env.BUCKET)throw new AppError('Armazenamento indisponível.',503);
  await env.BUCKET.put(key,content,{httpMetadata:{contentType:file.type},customMetadata:{name:file.name}});
 }
}
export async function getFile(key:string):Promise<{body:BodyInit,httpMetadata:{contentType?:string}}|null>{
 if(env.FILE_STORAGE!=='d1'){const f=await env.BUCKET?.get(key);return f?{body:f.body,httpMetadata:f.httpMetadata||{}}:null;}
 const row=await env.DB?.prepare('SELECT mime,data FROM uploads WHERE key=?').bind(key).first<{mime:string,data:number[]|ArrayBuffer}>();
 if(!row)return null;
 return {body:new Uint8Array(row.data).buffer,httpMetadata:{contentType:row.mime}};
}
export async function boundedFormData(request:Request){
 const limit=maxUploadBytes()+65536;
 if(Number(request.headers.get('content-length'))>limit)throw new AppError(`Use um arquivo de até ${maxUploadBytes()/1024/1024} MB.`,413);
 const reader=request.body?.getReader();if(!reader)throw new AppError('Envie um arquivo.');
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>limit){await reader.cancel();throw new AppError(`Use um arquivo de até ${maxUploadBytes()/1024/1024} MB.`,413);}chunks.push(r.value);}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
 return new Response(bytes,{headers:{'Content-Type':request.headers.get('content-type')||''}}).formData();
}
