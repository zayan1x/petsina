import {readIntegrationResource,integrationMethodNotAllowed} from '@/lib/integration-api';
import specification from '@/public/openapi.json';

export const dynamic='force-dynamic';
export async function GET(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params;
 if(path.length===1&&path[0]==='openapi.json')return Response.json(specification,{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 return readIntegrationResource(request,path);
}
export const POST=integrationMethodNotAllowed;
export const PUT=integrationMethodNotAllowed;
export const PATCH=integrationMethodNotAllowed;
export const DELETE=integrationMethodNotAllowed;
export const OPTIONS=integrationMethodNotAllowed;
export const HEAD=integrationMethodNotAllowed;
