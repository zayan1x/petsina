import {chatGPTSignOutPath} from '@/app/chatgpt-auth';
export const dynamic='force-dynamic';
export function GET(request:Request){return Response.redirect(new URL(chatGPTSignOutPath('/'),request.url),303)}
