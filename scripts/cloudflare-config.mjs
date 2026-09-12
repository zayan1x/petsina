import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
export const productionPath=fileURLToPath(new URL('../.cloudflare/production.json',import.meta.url));
export function validateConfig(c){
 const fail=()=>{throw new Error('Complete .cloudflare/production.json com os recursos reais e o acesso protegido. Consulte CLOUDFLARE.md.');};
 if(!/^[a-f0-9]{32}$/i.test(c.account_id||'')||!c.name||c.vars?.AUTH_MODE!=='cloudflare-access')fail();
 const db=c.d1_databases?.find(d=>d.binding==='DB'),bucket=c.r2_buckets?.find(b=>b.binding==='BUCKET');
 if(!/^[a-f0-9-]{36}$/i.test(db?.database_id||'')||db.database_id==='00000000-0000-4000-8000-000000000000'||!db.database_name||!bucket?.bucket_name||bucket.bucket_name==='site-creator-r2')fail();
 if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com\/?$/i.test(c.vars.CF_ACCESS_TEAM_DOMAIN||'')||!/^[a-f0-9]{64}$/i.test(c.vars.CF_ACCESS_AUD||'')||!/^\S+@\S+\.\S+$/.test(c.vars.SINA_OWNER_EMAIL||''))fail();
 if(db.migrations_dir!=='../drizzle'||c.workers_dev!==true)fail();
 return c;
}
export function loadProduction(){
 let config;
 try{config=JSON.parse(readFileSync(productionPath,'utf8'));}catch{throw new Error('Vincule sua conta em .cloudflare/production.json seguindo CLOUDFLARE.md.');}
 return validateConfig(config);
}
