import {spawnSync} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {loadProduction,productionPath} from './cloudflare-config.mjs';
import {newToken,tokenHash} from '../lib/opaque-token.ts';
const root=fileURLToPath(new URL('../',import.meta.url)),config=loadProduction();
const email=config.vars.SINA_OWNER_EMAIL.trim().toLowerCase(),quote=v=>"'"+String(v).replaceAll("'","''")+"'";
function execute(sql){
 const r=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--remote','--config',productionPath,'--command',sql,'--json'],{cwd:root,encoding:'utf8'});
 if(r.error)throw r.error;if(r.status!==0)throw new Error(r.stderr||'Falha ao preparar o acesso.');return JSON.parse(r.stdout);
}
if(process.argv.includes('--if-needed')){
 const result=execute(`SELECT id FROM staff_access WHERE email=${quote(email)} AND scope='platform' AND expires_at>${Date.now()} LIMIT 1`);
 if(result[0]?.results?.length){console.log('A administração já tem um acesso ativo.');process.exit(0);}
}
const code=newToken(),now=Date.now(),expires=now+30*60*1000;
execute(`INSERT INTO staff_access(id,user_id,email,scope,token_hash,kind,created_by,created_at,expires_at) VALUES (${quote(randomUUID())},${quote('staff:'+await tokenHash(email))},${quote(email)},'platform',${quote(await tokenHash(code))},'invite','cloudflare-operator',${now},${expires})`);
const directory=path.join(root,'.cloudflare');mkdirSync(directory,{recursive:true});
writeFileSync(path.join(directory,'acesso-administrador.txt'),`PetSINA — acesso da administração SINA\n\nConta: ${email}\nCódigo de uso único: ${code}\nVálido até: ${new Date(expires).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})} (Brasília)\n\nCole o código na entrada Sou da clínica. Não compartilhe este arquivo.\nDepois de entrar, gere novos códigos em Configurações → Acesso da equipe.\n`);
console.log('Código de 30 minutos salvo apenas em .cloudflare/acesso-administrador.txt (fora do Git).');
