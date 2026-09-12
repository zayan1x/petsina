import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
export const productionPath=fileURLToPath(new URL('../.cloudflare/production.json',import.meta.url));
export function validateConfig(c){
 const fail=()=>{throw new Error('Complete .cloudflare/production.json com os recursos reais e o acesso protegido. Consulte CLOUDFLARE.md.');};
 if(!/^[a-f0-9]{32}$/i.test(c.account_id||'')||!c.name||c.vars?.AUTH_MODE!=='staff-codes'||c.vars?.FILE_STORAGE!=='d1')fail();
 const db=c.d1_databases?.find(d=>d.binding==='DB');
 if(!/^[a-f0-9-]{36}$/i.test(db?.database_id||'')||db.database_id==='00000000-0000-4000-8000-000000000000'||!db.database_name||c.r2_buckets?.length)fail();
 if(!/^\S+@\S+\.\S+$/.test(c.vars.SINA_OWNER_EMAIL||''))fail();
 if(db.migrations_dir!=='../drizzle'||c.workers_dev!==true)fail();
 return c;
}
export function loadProduction(){
 let config;
 try{config=JSON.parse(readFileSync(productionPath,'utf8'));}catch{throw new Error('Vincule sua conta em .cloudflare/production.json seguindo CLOUDFLARE.md.');}
 return validateConfig(config);
}
