import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import ts from 'typescript';
import {dictionary,englishSource,translate,setCurrentLocale,localeTag} from '../mobile/src/translations.ts';
for(const [key,values] of Object.entries(dictionary)){assert.equal(values.length,2,key);assert.ok(values.every(value=>typeof value==='string'&&value.trim()),key)}
assert.equal(translate('Primeiro, sua língua.','en'),'First, your language.');
assert.equal(translate('Como podemos chamar você?','es'),'¿Cómo podemos llamarte?');
assert.equal(translate(' Continuar ','en'),' Continue ');
assert.equal(translate('Faltam 12 dias para comemorar.','es'),'Faltan 12 días para celebrar.');
assert.equal(translate('5 anos','en'),'5 years');
assert.equal(translate('Ver perfil de Luna','en'),'View profile of Luna');
assert.equal(translate('Foto de Luna','en'),'Photo of Luna');
assert.equal(translate('Lembrar Consulta veterinária','en'),'Remind me: Veterinary visit');
assert.equal(translate('Luna','es'),'Luna');
assert.equal(translate('Paciente avaliado pela equipe veterinária.','en'),'Paciente avaliado pela equipe veterinária.');
for(const locale of ['en','es','pt']){setCurrentLocale(locale);assert.equal(localeTag(),{pt:'pt-BR',en:'en-US',es:'es-ES'}[locale]);assert.equal(translate('Voltar'),{pt:'Voltar',en:'Back',es:'Volver'}[locale])}
const missing=[];
for(const file of ['mobile/App.tsx',...readdirSync('mobile/src').filter(f=>f.endsWith('.tsx')&&f!=='i18n.tsx').map(f=>'mobile/src/'+f)]){
 const source=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 function walk(node){if(ts.isJsxText(node)){const key=node.text.trim().replace(/\s+/g,' ');if(/[A-Za-zÀ-ú]/.test(key)&&!['PetSINA','· CRMV','kg','de','👋'].includes(key)&&!dictionary[key]&&!englishSource[key]&&translate(key,'en')===key)missing.push(file+': '+key)}ts.forEachChild(node,walk)}walk(source);
}
assert.deepEqual(missing,[],'Every static interface text must have English and Spanish translations');
console.log('PASS interface translation coverage, locale switching, dates, dynamic pet labels and preservation of unknown clinical text.');
