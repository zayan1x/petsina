import {chatGPTSignInPath} from '@/app/chatgpt-auth';
export const dynamic='force-dynamic';
export function GET(request:Request){return Response.redirect(new URL(chatGPTSignInPath('/clinica'),request.url),303)}
