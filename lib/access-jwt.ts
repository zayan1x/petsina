import {createRemoteJWKSet,jwtVerify,type JWTVerifyGetKey} from 'jose';
const keys=new Map<string,ReturnType<typeof createRemoteJWKSet>>();
export function accessIssuer(value:string){
 const url=new URL(value);
 if(url.protocol!=='https:'||!url.hostname.endsWith('.cloudflareaccess.com')||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw new Error('Domínio de acesso inválido.');
 return url.origin;
}
export async function verifyAccess(token:string,teamDomain:string,audience:string,key?:JWTVerifyGetKey){
 const issuer=accessIssuer(teamDomain);if(!audience||!token||token.length>16000)return null;
 if(!keys.has(issuer))keys.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs')));
 try{
  const {payload}=await jwtVerify(token,key||keys.get(issuer)!,{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email'],clockTolerance:5});
  if(typeof payload.sub!=='string'||!payload.sub||typeof payload.email!=='string'||!payload.email.includes('@'))return null;
  return {userId:'cf-access:'+payload.sub,email:payload.email.toLowerCase(),displayName:typeof payload.name==='string'?payload.name:payload.email,fullName:typeof payload.name==='string'?payload.name:null};
 }catch{return null}
}
