import {authorizeIntegrationKey,integrationFailure,readIntegrationResource,integrationMethodNotAllowed} from '@/lib/integration-api';
import specification from '@/lib/integration-openapi.json';
import {getChatGPTUser} from '@/app/chatgpt-auth';

export const dynamic='force-dynamic';
export async function GET(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params;
 if(path.length===1&&path[0]==='openapi.json'){try{if(!await getChatGPTUser())await authorizeIntegrationKey(request);return Response.json(specification,{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}catch(error){return integrationFailure(error)}}
 return readIntegrationResource(request,path);
}
export const POST=integrationMethodNotAllowed;
export const PUT=integrationMethodNotAllowed;
export const PATCH=integrationMethodNotAllowed;
export const DELETE=integrationMethodNotAllowed;
export const OPTIONS=integrationMethodNotAllowed;
export const HEAD=integrationMethodNotAllowed;
