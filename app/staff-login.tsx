'use client';
import {useState,type FormEvent} from 'react';
import {PawPrint,ArrowLeft,KeyRound,Mail,LockKeyhole} from 'lucide-react';
import {staffEmailLogin,staffFirebaseEnabled,staffGoogleLogin,staffPasswordReset} from './staff-firebase';

export default function StaffLogin(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[code,setCode]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 async function finish(idToken?:string){
  const response=await fetch('/api/staff/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(idToken?{idToken}:{code:code.trim()})});
  const data=await response.json() as {error?:string};
  if(!response.ok)throw new Error(data.error||'Não foi possível entrar.');
  window.location.replace('/clinica');
 }
 async function action(run:()=>Promise<void>){setPending(true);setError('');setNotice('');try{await run()}catch(e){setError(e instanceof Error?e.message:'Não foi possível entrar.');setPending(false)}}
 function submitAccount(event:FormEvent){event.preventDefault();void action(async()=>finish(await staffEmailLogin(email,password)))}
 function submitCode(event:FormEvent){event.preventDefault();void action(()=>finish())}
 return <main className="entry-page"><section className="entry-wrap staff-login"><header className="entry-brand"><span><PawPrint size={28}/></span><b>PetSINA</b><small>CRM por SINA</small></header><p className="entry-kicker">ACESSO DA EQUIPE</p><h1>Vamos cuidar juntos.</h1><p>Entre com sua conta profissional. O e-mail precisa estar cadastrado pela administração da clínica.</p>
  {staffFirebaseEnabled&&<><button className="google-login" disabled={pending} onClick={()=>void action(async()=>finish(await staffGoogleLogin()))}><b>G</b> Continuar com Google</button><div className="login-divider"><span>ou use e-mail e senha</span></div><form onSubmit={submitAccount}><label htmlFor="staff-email">E-mail profissional</label><div className="login-input"><Mail size={18}/><input id="staff-email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required placeholder="voce@clinica.com.br"/></div><label htmlFor="staff-password">Senha</label><div className="login-input"><LockKeyhole size={18}/><input id="staff-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" minLength={6} required placeholder="Sua senha"/></div><button disabled={pending||!email.trim()||password.length<6} type="submit">{pending?'Entrando...':'Entrar no painel'}</button><button className="reset-login" type="button" disabled={pending} onClick={()=>void action(async()=>{await staffPasswordReset(email);setNotice('Enviamos as instruções de recuperação para seu e-mail.');setPending(false)})}>Esqueci minha senha</button></form></>}
  <details className="code-login"><summary><KeyRound size={18}/>Entrar com código de acesso</summary><form onSubmit={submitCode}><label htmlFor="staff-code">Código enviado pela administração</label><input id="staff-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={40} required placeholder="Cole seu código aqui"/><button disabled={pending||!code.trim()} type="submit"><KeyRound size={18}/>{pending?'Entrando...':'Usar código de acesso'}</button></form></details>
  {error&&<p className="login-message error" role="alert">{error}</p>}{notice&&<p className="login-message success" role="status">{notice}</p>}<p className="form-hint">O acesso fica salvo neste navegador por 7 dias. Códigos continuam disponíveis para o primeiro acesso de novos profissionais.</p><a href={process.env.PETSINA_DEPLOY_TARGET==='cloudflare'?'https://petsina.josuefreire922.workers.dev':'/'}><ArrowLeft size={16}/>Voltar ao aplicativo</a></section></main>;
}
