'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import {useClinic} from '@/lib/vet-context';
import {Choice,Icon,Panel} from './vet-app';
import {Btn,Field} from './ui';

type IntegrationKey={id:string,name:string,prefix:string,scopes:string[],createdAt:number,expiresAt:number,lastUsedAt:number|null,revokedAt:number|null};
const scopeOptions=[
 {value:'pets:read',label:'Pets',description:'Cadastro dos animais',route:'/pets'},
 {value:'tutors:read',label:'Tutores',description:'Cadastro e contato dos responsáveis',route:'/tutors'},
 {value:'appointments:read',label:'Agendamentos',description:'Agenda e status dos atendimentos',route:'/appointments'},
 {value:'units:read',label:'Unidades',description:'Unidades da empresa',route:'/units'},
 {value:'services:read',label:'Serviços',description:'Tipos de serviço disponíveis no plano',route:'/services'},
] as const;
const dateTime=(seconds:number|null)=>seconds?new Date(seconds*1000).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'Ainda não utilizada';

export function IntegrationSettings(){
 const {tenantId,authenticated,user,data}=useClinic();
 const admin=user?.role==='Administrador';
 // Remount when access or company changes so secrets and pending requests never cross companies.
 return <IntegrationSettingsContent key={`${tenantId}:${authenticated}:${admin}`} tenantId={tenantId} authenticated={authenticated} admin={admin} company={data.settings[0]?.name||'sua empresa'}/>;
}

function IntegrationSettingsContent({tenantId,authenticated,admin,company}:{tenantId:string,authenticated:boolean,admin:boolean,company:string}){
 const canManage=authenticated&&admin&&!!tenantId;
 const [keys,setKeys]=useState<IntegrationKey[]>([]),[name,setName]=useState(''),[scopes,setScopes]=useState<string[]>([]),[expiresInDays,setExpiresInDays]=useState('90');
 const [secret,setSecret]=useState(''),[secretName,setSecretName]=useState(''),[pending,setPending]=useState(false),[loading,setLoading]=useState(canManage),[error,setError]=useState(''),[feedback,setFeedback]=useState(''),[confirmId,setConfirmId]=useState(''),[baseUrl,setBaseUrl]=useState('/api/v1');
 const lifecycle=useRef<AbortController|null>(null),inFlight=useRef(false);

 const loadKeys=useCallback(async(signal:AbortSignal)=>{
  setLoading(true);setError('');
  try{
   const response=await fetch(`/api/integrations/keys?tenantId=${encodeURIComponent(tenantId)}`,{cache:'no-store',signal});
   const result=await response.json() as {keys?:IntegrationKey[],error?:string};
   if(!response.ok)throw new Error(result.error||'Não foi possível carregar as chaves.');
   if(!signal.aborted)setKeys(result.keys||[]);
  }catch(cause){if(!signal.aborted)setError(cause instanceof Error?cause.message:'Não foi possível carregar as chaves.');}
  finally{if(!signal.aborted)setLoading(false);}
 },[tenantId]);

 useEffect(()=>{
  const controller=new AbortController();lifecycle.current=controller;
  setBaseUrl(`${window.location.origin}/api/v1`);
  if(canManage)void loadKeys(controller.signal);
  return()=>{controller.abort();lifecycle.current=null;};
 },[canManage,loadKeys]);

 async function mutate(action:'create'|'revoke',id?:string){
  const controller=lifecycle.current;
  if(!canManage||inFlight.current||loading||!controller||controller.signal.aborted)return;
  inFlight.current=true;setPending(true);setError('');setFeedback('');
  try{
   const response=await fetch('/api/integrations/keys',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(action==='create'?{tenantId,action,name:name.trim(),scopes,expiresInDays:Number(expiresInDays)}:{tenantId,action,id})});
   const result=await response.json() as {key?:IntegrationKey,secret?:string,ok?:boolean,error?:string};
   if(!response.ok)throw new Error(result.error||'Não foi possível alterar esta integração.');
   if(controller.signal.aborted)return;
   if(action==='create'){
    if(!result.key||!result.secret)throw new Error('A chave foi processada, mas não foi possível exibi-la. Atualize a lista para verificar o cadastro antes de tentar novamente.');
    const created=result.key;setKeys(current=>[created,...current]);setSecret(result.secret);setSecretName(created.name);setName('');
   }else{
    setKeys(current=>current.map(key=>key.id===id?{...key,revokedAt:Math.floor(Date.now()/1000)}:key));setConfirmId('');setFeedback('Chave revogada. Esta integração não pode mais consultar os dados.');
   }
  }catch(cause){if(!controller.signal.aborted)setError(cause instanceof Error?cause.message:'Não foi possível alterar esta integração.');}
  finally{if(!controller.signal.aborted){inFlight.current=false;setPending(false);}}
 }

 async function copySecret(){
  const controller=lifecycle.current;
  try{await navigator.clipboard.writeText(secret);if(controller&&!controller.signal.aborted)setFeedback('Chave copiada.');}
  catch{if(controller&&!controller.signal.aborted)setFeedback('Não foi possível copiar automaticamente. Selecione a chave e copie o texto.');}
 }

 const formDisabled=!canManage||pending||loading||!!secret;
 return <div className="integration-settings">
  <div className="api-intro"><div className="api-intro-icon"><Icon name="Cable" size={23}/></div><div><div className="api-intro-title"><h2>Conecte os dados do PetSINA</h2><span className="api-readonly"><Icon name="Eye" size={13}/>Somente consulta</span></div><p>Crie uma chave para cada sistema e escolha quais dados de {company} ele pode consultar.</p></div></div>
  {!authenticated?<div className="notice"><Icon name="Info" size={18}/><span>Você está no demonstrador. Entre com a conta de administrador da empresa para criar e gerenciar integrações.</span></div>:!admin?<div className="notice"><Icon name="LockKeyhole" size={18}/><span>O administrador da empresa pode criar e revogar as chaves de integração.</span></div>:null}
  {error&&<div role="alert" className="api-message api-message-error"><Icon name="CircleAlert" size={18}/><span>{error}</span></div>}
  <div role="status" aria-live="polite">{feedback&&<p className="api-message"><Icon name="Check" size={17}/><span>{feedback}</span></p>}</div>
  {secret&&<section className="api-secret" aria-labelledby="api-secret-title"><div><Icon name="KeyRound" size={21}/><div><h3 id="api-secret-title">Chave de {secretName}</h3><p>Copie agora e configure no servidor do outro sistema. A chave completa só aparece nesta etapa.</p></div></div><code tabIndex={0} aria-label="Chave completa da integração">{secret}</code><div className="actions"><Btn primary icon="Copy" onClick={()=>void copySecret()}>Copiar chave</Btn><Btn icon="Check" onClick={()=>{setSecret('');setSecretName('');setFeedback('');}}>Já guardei, ocultar chave</Btn></div></section>}
  <div className="api-setup-grid">
   <Panel title="Nova integração" subtitle="A chave permite apenas a leitura dos dados selecionados."><div className="api-panel-body"><fieldset disabled={formDisabled} className="api-form"><Field label="Nome da integração" value={name} onChange={setName} required placeholder="Ex.: Relatórios da empresa" disabled={formDisabled}/><fieldset className="api-scopes"><legend>Dados que o sistema pode consultar</legend>{scopeOptions.map(scope=><label className="api-scope" key={scope.value}><input type="checkbox" checked={scopes.includes(scope.value)} onChange={event=>setScopes(current=>event.target.checked?[...current,scope.value]:current.filter(value=>value!==scope.value))}/><span><b>{scope.label}</b><small>{scope.description}</small></span></label>)}</fieldset><div className="field"><span>Validade da chave</span><Choice label="Validade da chave" value={expiresInDays} onChange={setExpiresInDays} options={[{value:'30',label:'30 dias'},{value:'90',label:'90 dias'},{value:'365',label:'1 ano'}]}/></div><Btn primary icon="KeyRound" disabled={formDisabled||!name.trim()||name.trim().length>80||!scopes.length} onClick={()=>void mutate('create')}>{pending?'Salvando...':'Criar chave de consulta'}</Btn></fieldset>{name.trim().length>80&&<p className="form-hint">Use um nome com até 80 caracteres.</p>}{secret&&<p className="form-hint">Guarde e oculte a chave acima antes de criar outra integração.</p>}</div></Panel>
   <Panel title="Como conectar" subtitle="Compartilhe estas informações com quem desenvolve a integração."><div className="api-panel-body api-docs"><div><h3>Endereço da API</h3><code className="api-base-url">{baseUrl}</code></div><div><h3>Rotas disponíveis</h3><ul>{scopeOptions.map(scope=><li key={scope.value}><code><span>GET</span> {scope.route}</code><span>{scope.label}</span></li>)}</ul></div><div><h3>Exemplo de consulta</h3><pre><code>{`curl "${baseUrl}/pets?limit=25" \\\n  -H "Authorization: Bearer SUA_CHAVE"`}</code></pre><p>A chave identifica a empresa. Os resultados respeitam as permissões escolhidas para a integração.</p></div><a className="text-btn" href="/api/v1/openapi.json" target="_blank" rel="noreferrer"><Icon name="FileCode2" size={16}/>Documentação OpenAPI<Icon name="ArrowUpRight" size={14}/></a></div></Panel>
  </div>
  <Panel title="Chaves de integração" subtitle="Acompanhe os acessos e encerre uma conexão quando precisar." action={<Btn icon="RefreshCw" disabled={!canManage||loading||pending} onClick={()=>{const controller=lifecycle.current;if(controller)void loadKeys(controller.signal);}}>Atualizar</Btn>}>
   <div className="api-keys" aria-busy={loading}>{loading?<p className="api-empty" role="status">Carregando integrações...</p>:!keys.length?<div className="api-empty"><Icon name="KeyRound" size={25}/><b>Nenhuma chave cadastrada</b><p>{canManage?'Crie uma integração acima para liberar a primeira consulta.':'As integrações da empresa aparecerão aqui após o acesso do administrador.'}</p></div>:keys.map(key=>{
    const revoked=!!key.revokedAt,expired=key.expiresAt<=Date.now()/1000,active=!revoked&&!expired;
    return <article className="api-key" key={key.id}><div className="api-key-heading"><div><h3>{key.name}</h3><code>{key.prefix}••••••••</code></div><span className={`api-key-status ${active?'active':''}`}>{revoked?'Revogada':expired?'Expirada':'Ativa'}</span></div><div className="api-key-scopes">{key.scopes.map(scope=><span key={scope}>{scopeOptions.find(option=>option.value===scope)?.label||scope}</span>)}</div><dl className="api-key-dates"><div><dt>Criada em</dt><dd>{dateTime(key.createdAt)}</dd></div><div><dt>Expira em</dt><dd>{dateTime(key.expiresAt)}</dd></div><div><dt>Último uso</dt><dd>{dateTime(key.lastUsedAt)}</dd></div></dl>{!revoked&&(confirmId===key.id?<div className="api-revoke-confirm"><p>Revogar a chave de <b>{key.name}</b>? O acesso por esta chave será encerrado imediatamente.</p><div className="actions"><Btn icon="" disabled={pending} onClick={()=>setConfirmId('')}>Cancelar</Btn><Btn icon="Unplug" disabled={pending} onClick={()=>void mutate('revoke',key.id)}>{pending?'Revogando...':'Confirmar revogação'}</Btn></div></div>:<button className="text-btn api-revoke" disabled={!canManage||pending||loading} onClick={()=>{setConfirmId(key.id);setFeedback('');}}><Icon name="Unplug" size={15}/>Revogar chave</button>)}</article>;
   })}</div>
  </Panel>
 </div>;
}
