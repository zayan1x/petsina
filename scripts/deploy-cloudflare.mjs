import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadProduction,productionPath} from './cloudflare-config.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const source=loadProduction();
function run(args){const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
// Rebuild with real bindings; local --check artifacts must never reach production.
run(['scripts/build-cloudflare.mjs']);
const built=JSON.parse(readFileSync(new URL('../dist/server/wrangler.json',import.meta.url),'utf8'));
if(built.account_id!==source.account_id||built.vars?.AUTH_MODE!=='staff-codes'||built.vars?.FILE_STORAGE!=='d1'||built.r2_buckets?.length||built.d1_databases?.[0]?.database_id!==source.d1_databases[0].database_id)throw new Error('A configuração compilada difere da produção gratuita. Publicação interrompida.');
const wrangler=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js'];
run([...wrangler,'d1','migrations','apply','DB','--remote','--config',productionPath]);
run([...wrangler,'deploy','--config','dist/server/wrangler.json']);
run(['--experimental-strip-types','scripts/create-owner-code.mjs','--if-needed']);
