'use client';
import {useEffect,useState,type FormEvent} from 'react';
import {ArrowRight,Building2,Eye,EyeOff,KeyRound,LockKeyhole,Mail,PawPrint} from 'lucide-react';
import {staffEmailCreate,staffEmailLogin,staffFirebaseEnabled,staffGoogleLogin,staffGoogleResult,staffPasswordReset} from './staff-firebase';
import {countries,countryLabel} from '@/shared/regions';
import {CrmEnglish} from './crm-english';

type LoginMethod='account'|'code';
const googleIntentKey='petsina.crm.google-intent';

function GoogleMark(){
 return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"/><path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.42l-3.24-2.51c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.39 13.9A6.02 6.02 0 0 1 6.08 12c0-.66.11-1.3.31-1.9V7.5H3.04A10 10 0 0 0 2 12c0 1.61.38 3.14 1.04 4.5l3.35-2.6Z"/><path fill="#EA4335" d="M12 5.97c1.47 0 2.79.51 3.83 1.5l2.87-2.88A9.64 9.64 0 0 0 12 2a10 10 0 0 0-8.96 5.5l3.35 2.6C7.18 7.73 9.39 5.97 12 5.97Z"/></svg>;
}

export default function StaffLogin(){
 const [mode,setMode]=useState<'login'|'create'>('login');
 const [method,setMethod]=useState<LoginMethod>('account');
 const [companyName,setCompanyName]=useState('');
 const [country,setCountry]=useState('');
 const [area,setArea]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [showPassword,setShowPassword]=useState(false);
 const [code,setCode]=useState('');
 const [pending,setPending]=useState(false);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 useEffect(()=>{const intent=sessionStorage.getItem(googleIntentKey);if(!intent)return;sessionStorage.removeItem(googleIntentKey);let active=true;setPending(true);void staffGoogleResult().then(async token=>{if(!active)return;if(!token)throw new Error('O Google não concluiu o acesso. Tente novamente.');const saved=JSON.parse(intent) as {register:boolean;companyName:string;country:string;area:string};const response=await fetch('/api/staff/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token,register:saved.register,companyName:saved.companyName,country:saved.country,area:saved.area})});const result=await response.json() as {error?:string};if(!response.ok)throw new Error(result.error||'Não foi possível entrar.');window.location.replace('/clinica')}).catch(e=>{if(active){setError(e instanceof Error?e.message:'Não foi possível entrar com Google.');setPending(false)}});return()=>{active=false}},[]);

 async function finish(idToken?:string,register=false){
  const response=await fetch('/api/staff/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(idToken?{idToken,register,companyName,country,area}:{code:code.trim()})});
  const data=await response.json() as {error?:string};
  if(!response.ok)throw new Error(data.error||'Não foi possível entrar.');
  window.location.replace('/clinica');
 }
 async function action(run:()=>Promise<void>){
  setPending(true);setError('');setNotice('');
  try{await run()}catch(e){setError(e instanceof Error?e.message:'Não foi possível entrar.');setPending(false)}
 }
 function submitAccount(event:FormEvent){
  event.preventDefault();
  void action(async()=>{
   if(mode==='login')return finish(await staffEmailLogin(email,password));
   if(!country)throw new Error('Selecione o país onde sua empresa atende.');
   const created=await staffEmailCreate(email,password);
   if(created.needsVerification){setNotice('Enviamos um link de confirmação. Confirme seu e-mail e toque novamente em Criar minha clínica.');setPending(false);return}
   await finish(created.token,true);
  });
 }
 function submitCode(event:FormEvent){event.preventDefault();void action(()=>finish())}
 function changeMode(next:'login'|'create'){
  setMode(next);setMethod('account');setError('');setNotice('');
 }
 function chooseMethod(next:LoginMethod){setMethod(next);setError('');setNotice('')}

 const creating=mode==='create';
 return <main className="staff-login-page"><CrmEnglish/>
  <div className="staff-aurora" aria-hidden="true"><i/><i/><i/><i/></div>
  <section className="staff-auth-shell">
   <header className="staff-auth-brand"><span><PawPrint size={19}/></span><b>PetSINA</b><small>CRM <em>por SINA</em></small></header>
   <div className="staff-auth-content">
    <p className="staff-auth-kicker">{creating?'COMECE SUA OPERAÇÃO':'GESTÃO FEITA PARA CUIDAR'}</p>
    <h1>{creating?'Crie sua clínica no PetSINA.':'Bem-vindo de volta.'}</h1>
    <p className="staff-auth-lead">{creating?'Um espaço conectado para sua equipe, unidades, clientes e pacientes.':'Acesse o painel da sua clínica e continue cuidando de cada detalhe.'}</p>

    {staffFirebaseEnabled&&<>
     {creating&&<><div className="staff-company-field"><Building2 size={18}/><input aria-label="Nome da clínica ou pet shop" value={companyName} onChange={e=>setCompanyName(e.target.value)} autoComplete="organization" required minLength={2} maxLength={80} placeholder="Nome da clínica ou pet shop"/></div><label className="staff-company-field"><span>País de atendimento</span><select aria-label="País de atendimento" required value={country} onChange={e=>setCountry(e.target.value)} style={{minWidth:0,flex:1,padding:11,borderRadius:12,background:'#fff',color:'#20302c'}}><option value="">Selecione um país</option>{countries.map(([code])=><option key={code} value={code}>{countryLabel(code)}</option>)}</select></label><div className="staff-company-field"><input aria-label="Estado, província ou região" value={area} onChange={e=>setArea(e.target.value)} maxLength={80} placeholder="Estado, província ou região (opcional)"/></div></>}
     <div className="staff-provider-row">
      <button className="staff-provider" disabled={pending} onClick={()=>void action(async()=>{
       if(creating&&companyName.trim().length<2)throw new Error('Informe o nome da clínica antes de continuar com o Google.');
       if(creating&&!country)throw new Error('Selecione o país onde sua empresa atende.');
       sessionStorage.setItem(googleIntentKey,JSON.stringify({register:creating,companyName:companyName.trim(),country,area:area.trim()}));
       try{await staffGoogleLogin()}catch(e){sessionStorage.removeItem(googleIntentKey);throw e}
      })}><GoogleMark/><span>{creating?'Criar com Google':'Google'}</span></button>
      {!creating&&<button className={`staff-provider ${method==='code'?'active':''}`} disabled={pending} onClick={()=>chooseMethod(method==='code'?'account':'code')}><KeyRound size={18}/><span>Código de acesso</span></button>}
     </div>

     {method==='account'&&<>
      <div className="staff-auth-divider"><span>{creating?'ou crie com e-mail':'ou entre com e-mail'}</span></div>
      <form className="staff-account-form" onSubmit={submitAccount}>
       <label className="staff-glass-field" htmlFor="staff-email"><Mail size={19}/><input id="staff-email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required placeholder="E-mail profissional"/></label>
       <label className="staff-glass-field" htmlFor="staff-password"><LockKeyhole size={19}/><input id="staff-password" type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={creating?'new-password':'current-password'} minLength={6} required placeholder={creating?'Crie uma senha':'Sua senha'}/><button type="button" aria-label={showPassword?'Ocultar senha':'Mostrar senha'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></label>
       <button className="staff-primary-action" disabled={pending||!email.trim()||password.length<6||creating&&(companyName.trim().length<2||!country)} type="submit"><span>{pending?'Aguarde...':creating?'Criar minha clínica':'Entrar no painel'}</span><ArrowRight size={19}/></button>
       {!creating&&<button className="staff-reset" type="button" disabled={pending} onClick={()=>void action(async()=>{if(!email.trim())throw new Error('Digite seu e-mail para recuperar a senha.');await staffPasswordReset(email);setNotice('Enviamos as instruções de recuperação para seu e-mail.');setPending(false)})}>Esqueci minha senha</button>}
      </form>
     </>}
    </>}

    {!creating&&method==='code'&&<div className="staff-code-panel"><div><span><KeyRound size={20}/></span><div><b>Primeiro acesso da equipe</b><p>Use o código enviado pela administração da clínica.</p></div></div><form onSubmit={submitCode}><label className="staff-glass-field" htmlFor="staff-code"><KeyRound size={19}/><input id="staff-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={40} required placeholder="Cole seu código aqui"/></label><button className="staff-primary-action" disabled={pending||!code.trim()} type="submit"><span>{pending?'Entrando...':'Usar código de acesso'}</span><ArrowRight size={19}/></button></form></div>}

    {error&&<p className="staff-auth-message error" role="alert">{error}</p>}
    {notice&&<p className="staff-auth-message success" role="status">{notice}</p>}
    <div className="staff-auth-switch"><span>{creating?'Já administra uma clínica?':'Sua clínica ainda não está no PetSINA?'}</span><button onClick={()=>changeMode(creating?'login':'create')}>{creating?'Entrar na minha conta':'Criar conta da clínica'}</button></div>
    <p className="staff-session-note">Seu acesso fica salvo com segurança por 7 dias.</p>
   </div>
  </section>
 </main>;
}
