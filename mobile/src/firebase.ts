// Browser mirror: authentication only. Native services live in firebase.native.ts.
import {getApps,initializeApp} from 'firebase/app';
import {getAuth,initializeAuth,browserLocalPersistence,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendEmailVerification,sendPasswordResetEmail,signOut,reauthenticateWithCredential,EmailAuthProvider,GoogleAuthProvider,signInWithPopup,browserPopupRedirectResolver} from 'firebase/auth';
export const firebaseEnabled=process.env.EXPO_PUBLIC_FIREBASE_ENABLED==='true'&&!!process.env.EXPO_PUBLIC_FIREBASE_API_KEY&&!!process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID&&!!process.env.EXPO_PUBLIC_FIREBASE_APP_ID;
function auth(){
 if(!firebaseEnabled)throw new Error('O login por conta ainda não está disponível.');
 const existing=getApps()[0];if(existing)return getAuth(existing);
 const app=initializeApp({apiKey:process.env.EXPO_PUBLIC_FIREBASE_API_KEY,authDomain:process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,projectId:process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,appId:process.env.EXPO_PUBLIC_FIREBASE_APP_ID});
 return initializeAuth(app,{persistence:browserLocalPersistence});
}
export async function accountToken(){if(!firebaseEnabled)return null;const a=auth();await a.authStateReady();if(!a.currentUser)return null;await a.currentUser.reload();return a.currentUser.emailVerified?a.currentUser.getIdToken(true):null}
export async function accountLogin(email:string,password:string,create=false){const a=auth();const result=await (create?createUserWithEmailAndPassword(a,email.trim(),password):signInWithEmailAndPassword(a,email.trim(),password));if(!result.user.emailVerified)await sendEmailVerification(result.user);return result.user.getIdToken()}
export async function accountGoogleLogin(){const result=await signInWithPopup(auth(),new GoogleAuthProvider(),browserPopupRedirectResolver);return result.user.getIdToken()}
export async function accountVerify(){const user=auth().currentUser;if(!user)return null;await user.reload();return user.emailVerified?user.getIdToken(true):null}
export async function accountResendVerification(){const user=auth().currentUser;if(!user)throw new Error('Entre novamente para reenviar a confirmação.');await sendEmailVerification(user)}
export async function accountReset(email:string){await sendPasswordResetEmail(auth(),email.trim())}
export async function accountLogout(){if(firebaseEnabled)await signOut(auth())}
export async function enablePush():Promise<string>{throw new Error('As notificações ficam disponíveis no aplicativo instalado no celular.')}
export async function disablePush(){}
export async function storedPushToken():Promise<string|null>{return null}
export async function diagnosticsEnabled(){return false}
export async function setDiagnostics(_enabled:boolean){}
export async function accountDelete(password?:string){const user=auth().currentUser;if(user){if(password&&user.email)await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,password));await user.delete()}}
export async function watchPush(_onToken:(token:string)=>void,_onMessage:()=>void){return ()=>{}}
