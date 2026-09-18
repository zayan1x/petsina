'use client';
import {getApps,initializeApp} from 'firebase/app';
import {browserLocalPersistence,browserPopupRedirectResolver,createUserWithEmailAndPassword,getAuth,getRedirectResult,GoogleAuthProvider,initializeAuth,sendEmailVerification,sendPasswordResetEmail,signInWithEmailAndPassword,signInWithRedirect} from 'firebase/auth';

const crmHost='petsina-crm.josuefreire922.workers.dev';
const config={apiKey:process.env.EXPO_PUBLIC_FIREBASE_API_KEY,authDomain:typeof window!=='undefined'&&window.location.hostname===crmHost?crmHost:process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,projectId:process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,appId:process.env.EXPO_PUBLIC_FIREBASE_APP_ID};
export const staffFirebaseEnabled=Object.values(config).every(Boolean);
function auth(){
 if(!staffFirebaseEnabled)throw new Error('O login por conta ainda não está disponível.');
 const existing=getApps()[0];
 if(existing)return getAuth(existing);
 return initializeAuth(initializeApp(config),{persistence:browserLocalPersistence});
}
export async function staffEmailLogin(email:string,password:string){const result=await signInWithEmailAndPassword(auth(),email.trim(),password);return result.user.getIdToken(true)}
export async function staffEmailCreate(email:string,password:string){
 const a=auth();let result;
 try{result=await createUserWithEmailAndPassword(a,email.trim(),password)}catch(error:any){
  if(error?.code!=='auth/email-already-in-use')throw error;
  result=await signInWithEmailAndPassword(a,email.trim(),password);
 }
 await result.user.reload();
 if(!result.user.emailVerified){
  const response=await fetch('/api/staff/email',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:await result.user.getIdToken(true),type:'verify'})});
  if(!response.ok)await sendEmailVerification(result.user);
  return {needsVerification:true as const};
 }
 return {needsVerification:false as const,token:await result.user.getIdToken(true)};
}
export async function staffGoogleLogin(){const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await signInWithRedirect(auth(),provider,browserPopupRedirectResolver)}
export async function staffGoogleResult(){const result=await getRedirectResult(auth(),browserPopupRedirectResolver);return result?.user.getIdToken(true)||null}
export async function staffPasswordReset(email:string){if(!email.trim())throw new Error('Informe seu e-mail primeiro.');await sendPasswordResetEmail(auth(),email.trim())}
