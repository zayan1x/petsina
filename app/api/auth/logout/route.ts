import {chatGPTSignOutPath,usesStaffCodes} from '@/app/chatgpt-auth';
import {logoutStaff,requestStaffToken,staffSessionCookie} from '@/lib/staff-auth';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 if(usesStaffCodes()){
  await logoutStaff(requestStaffToken(request));
  return new Response(null,{status:303,headers:{Location:new URL('/',request.url).href,'Set-Cookie':staffSessionCookie(request,'',true),'Cache-Control':'no-store'}});
 }
 return Response.redirect(new URL(chatGPTSignOutPath('/'),request.url),303);
}
