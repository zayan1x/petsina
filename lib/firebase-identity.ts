import {env} from 'cloudflare:workers';
import {verifyFirebaseToken} from './firebase-token';
import {AppError} from './vet-store';
export async function firebaseIdentity(request:Request){
 const projectId=(env as unknown as Record<string,string>).FIREBASE_PROJECT_ID||'';
 if(!projectId)throw new AppError('O login por conta ainda não está disponível.',503);
 const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]||'';
 const identity=await verifyFirebaseToken(token,projectId);
 if(!identity)throw new AppError('Entre na sua conta e confirme seu e-mail.',401);
 return identity;
}
