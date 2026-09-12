import {spawnSync} from 'node:child_process';
import {loadProduction} from './cloudflare-config.mjs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const check=process.argv.includes('--check');
if(!check)loadProduction();
for(const [script,...args] of [['scripts/build-client.mjs'],['scripts/run-framework.mjs','build']]){
 const result=spawnSync(process.execPath,[path.join(root,script),...args],{cwd:root,stdio:'inherit',env:{...process.env,PETSINA_DEPLOY_TARGET:'cloudflare',PETSINA_CONFIG_CHECK:check?'1':'0'}});
 if(result.error)throw result.error;if(result.status!==0)process.exit(result.status||1);
}
