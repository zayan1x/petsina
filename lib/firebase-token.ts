import {createRemoteJWKSet,jwtVerify,type JWTVerifyGetKey} from 'jose';
const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
/** Trust only signed Firebase ID tokens from the configured SINA project. */
export async function verifyFirebaseToken(token:string,projectId:string,key?:JWTVerifyGetKey,requireVerified=true){
 if(!/^[a-z][a-z0-9-]{4,61}[a-z0-9]$/.test(projectId)||!token||token.length>10000)return null;
 try{
  const {payload}=await jwtVerify(token,key||keys,{issuer:'https://securetoken.google.com/'+projectId,audience:projectId,algorithms:['RS256'],requiredClaims:['exp','iat','sub','auth_time']});
  const now=Math.floor(Date.now()/1000);
  if(typeof payload.sub!=='string'||!payload.sub||payload.sub.length>128||typeof payload.iat!=='number'||payload.iat>now||typeof payload.auth_time!=='number'||payload.auth_time>now)return null;
  if((requireVerified&&payload.email_verified!==true)||typeof payload.email!=='string'||!payload.email.includes('@'))return null;
  return {uid:payload.sub,email:payload.email.toLowerCase(),expiresAt:payload.exp!};
 }catch{return null}
}
