import {env} from 'cloudflare:workers';
import {importPKCS8,SignJWT} from 'jose';

let cached:{token:string;until:number}|null=null;

function config(){
 const value=env as unknown as Record<string,string|undefined>;
 return {project:value.FIREBASE_PROJECT_ID,email:value.FIREBASE_CLIENT_EMAIL,key:value.FIREBASE_PRIVATE_KEY,resend:value.RESEND_API_KEY,from:value.RESEND_FROM_EMAIL};
}

async function googleAccessToken(email:string,privateKey:string){
 const now=Math.floor(Date.now()/1000);
 if(cached&&cached.until>now+60)return cached.token;
 const assertion=await new SignJWT({scope:'https://www.googleapis.com/auth/cloud-platform'})
  .setProtectedHeader({alg:'RS256'}).setIssuer(email).setAudience('https://oauth2.googleapis.com/token').setIssuedAt(now).setExpirationTime(now+3600)
  .sign(await importPKCS8(privateKey.replace(/\\n/g,'\n'),'RS256'));
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(7000)});
 if(!response.ok)throw new Error('Firebase email authentication unavailable');
 const result=await response.json() as {access_token:string;expires_in:number};
 cached={token:result.access_token,until:now+Math.min(result.expires_in,3600)};
 return result.access_token;
}

async function verificationLink(recipient:string,continueUrl:string){
 const {project,email,key}=config();
 if(!project||!email||!key)throw new Error('Firebase email service is not configured');
 const bearer=await googleAccessToken(email,key);
 const response=await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(project)}/accounts:sendOobCode`,{method:'POST',headers:{Authorization:`Bearer ${bearer}`,'Content-Type':'application/json'},body:JSON.stringify({requestType:'VERIFY_EMAIL',email:recipient,continueUrl,returnOobLink:true,targetProjectId:project}),signal:AbortSignal.timeout(7000)});
 const result=await response.json() as {oobLink?:string;error?:{message?:string}};
 if(!response.ok||!result.oobLink)throw new Error(`Firebase email link unavailable: ${result.error?.message||response.status}`);
 return result.oobLink;
}

function escapeHtml(value:string){return value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!));}

export function staffEmailConfigured(){const {project,email,key,resend,from}=config();return Boolean(project&&email&&key&&resend&&from)}

export async function sendStaffVerification(recipient:string,continueUrl:string){
 const {resend,from}=config();
 if(!staffEmailConfigured()||!resend||!from)throw new Error('Custom email is not configured');
 const link=await verificationLink(recipient,continueUrl);
 const safeLink=escapeHtml(link);
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${resend}`,'Content-Type':'application/json'},body:JSON.stringify({from:`PetSINA <${from}>`,to:[recipient],subject:'Confirme seu e-mail no PetSINA',html:`<!doctype html><html lang="pt-BR"><body style="margin:0;background:#eef5f1;font-family:Arial,sans-serif;color:#17392f"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:40px 16px"><table role="presentation" width="100%" style="max-width:560px;background:#fff;border-radius:24px;border:1px solid #dbe8e1;overflow:hidden"><tr><td style="padding:34px 38px 18px"><div style="font-size:22px;font-weight:700;color:#087f65">🐾 PetSINA</div><h1 style="font-size:30px;line-height:1.15;margin:34px 0 14px;color:#17392f">Confirme seu e-mail</h1><p style="font-size:16px;line-height:1.65;color:#5d766a;margin:0 0 28px">Falta só confirmar que este endereço pertence a você. Depois disso, sua clínica poderá acessar o painel PetSINA.</p><a href="${safeLink}" style="display:block;text-align:center;background:#087f65;color:#fff;text-decoration:none;font-weight:700;padding:16px 22px;border-radius:14px">Confirmar meu e-mail</a><p style="font-size:12px;line-height:1.55;color:#82948c;margin:24px 0 0">Se você não criou esta conta, ignore esta mensagem.</p></td></tr><tr><td style="padding:20px 38px 30px;color:#9aa9a2;font-size:11px">PetSINA · desenvolvido pela SINA</td></tr></table></td></tr></table></body></html>`}),signal:AbortSignal.timeout(7000)});
 if(!response.ok){const message=await response.text();throw new Error(`Resend unavailable: ${response.status} ${message.slice(0,160)}`)}
}
