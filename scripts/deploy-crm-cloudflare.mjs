import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadProduction,productionPath} from './cloudflare-config.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const source=loadProduction();
const crmName=`${source.name}-crm`;
const crmUrl=`https://${crmName}.josuefreire922.workers.dev`;
const mobileUrl=`https://${source.name}.josuefreire922.workers.dev`;

function run(args){
 const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}

run(['scripts/build-cloudflare.mjs']);
const builtPath=fileURLToPath(new URL('../dist/server/wrangler.json',import.meta.url));
const crmPath=fileURLToPath(new URL('../dist/server/wrangler.crm.json',import.meta.url));
const built=JSON.parse(readFileSync(builtPath,'utf8'));
if(built.account_id!==source.account_id||built.d1_databases?.[0]?.database_id!==source.d1_databases[0].database_id){
 throw new Error('O CRM não está ligado ao mesmo banco de produção do aplicativo.');
}
built.name=crmName;
built.vars={...built.vars,APP_SURFACE:'crm',MOBILE_URL:mobileUrl,RESEND_FROM_EMAIL:'admin@plataformagoenem.com.br'};
writeFileSync(crmPath,JSON.stringify(built,null,2));

const wrangler=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js'];
run([...wrangler,'d1','migrations','apply','DB','--remote','--config',productionPath]);
run([...wrangler,'deploy','--config',crmPath]);
console.log(`CRM publicado separadamente em ${crmUrl}`);
