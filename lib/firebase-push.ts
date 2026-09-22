import {env} from 'cloudflare:workers';
import {importPKCS8,SignJWT} from 'jose';
import {database} from './vet-store';
import {translate,type Locale} from '../mobile/src/translations';
let cached:{token:string;until:number;project:string}|null=null;
async function accessToken(project:string,email:string,privateKey:string){
 const now=Math.floor(Date.now()/1000);if(cached&&cached.project===project&&cached.until>now+60)return cached.token;
 const assertion=await new SignJWT({scope:'https://www.googleapis.com/auth/firebase.messaging'}).setProtectedHeader({alg:'RS256'}).setIssuer(email).setAudience('https://oauth2.googleapis.com/token').setIssuedAt(now).setExpirationTime(now+3600).sign(await importPKCS8(privateKey.replace(/\\n/g,'\n'),'RS256'));
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw new Error('FCM authentication unavailable');const result=await response.json() as {access_token:string;expires_in:number};
 cached={token:result.access_token,until:now+Math.min(result.expires_in,3600),project};return result.access_token;
}
/** Lock-screen text contains no pet names, dates or clinical details. */
export async function sendCarePush(tenantId:string,tutorId:string){
 const config=env as unknown as Record<string,string>,project=config.FIREBASE_PROJECT_ID,email=config.FIREBASE_CLIENT_EMAIL,key=config.FIREBASE_PRIVATE_KEY;
 if(!project||!email||!key)return {configured:false,sent:0};
 const db=database(),devices=(await db.prepare("SELECT d.token,COALESCE(NULLIF(a.locale,''),d.locale,'en') AS locale FROM mobile_push_devices d JOIN mobile_firebase_links l ON l.uid=d.uid AND l.tenant_id=d.tenant_id AND l.tutor_id=d.tutor_id LEFT JOIN mobile_accounts a ON a.uid=d.uid WHERE d.tenant_id=? AND d.tutor_id=? AND d.updated_at>? LIMIT 20").bind(tenantId,tutorId,Math.floor(Date.now()/1000)-90*86400).all<{token:string;locale:Locale}>()).results;
 if(!devices.length)return {configured:true,sent:0};
 const bearer=await accessToken(project,email,key);let sent=0;
 await Promise.allSettled(devices.map(async device=>{
  const response=await fetch('https://fcm.googleapis.com/v1/projects/'+encodeURIComponent(project)+'/messages:send',{method:'POST',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},body:JSON.stringify({message:{token:device.token,notification:{title:'PetSINA',body:translate('Abra o PetSINA para conferir os detalhes.',device.locale)},data:{screen:'agenda'},android:{notification:{channel_id:'cuidados'}},apns:{payload:{aps:{sound:'default'}}}}}),signal:AbortSignal.timeout(5000)});
  if(response.ok)sent++;else {const result=await response.json() as {error?:{details?:{errorCode?:string}[]}};if(result.error?.details?.some(d=>d.errorCode==='UNREGISTERED'))await db.prepare('DELETE FROM mobile_push_devices WHERE token=?').bind(device.token).run();}
 }));
 return {configured:true,sent};
}
