'use client';
import {useState,type FormEvent} from 'react';
import {PawPrint,ArrowLeft,KeyRound} from 'lucide-react';
export default function StaffLogin(){
 const [code,setCode]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState('');
 async function submit(e:FormEvent){e.preventDefault();setPending(true);setError('');try{
  const r=await fetch('/api/staff/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code.trim()})});
  const data=await r.json() as {error?:string};if(!r.ok)throw new Error(data.error||'Não foi possível entrar.');
  window.location.replace('/clinica');
 }catch(e){setError(e instanceof Error?e.message:'Não foi possível entrar.');setPending(false)}}
 return <main className="entry-page"><section className="entry-wrap staff-login"><header className="entry-brand"><span><PawPrint size={28}/></span><b>PetSINA</b><small>por SINA</small></header><p className="entry-kicker">ACESSO DA EQUIPE</p><h1>Vamos cuidar juntos.</h1><p>Use o código enviado pela administração da sua clínica. O acesso fica salvo neste navegador por 7 dias.</p><form onSubmit={submit}><label htmlFor="staff-code">Código de acesso</label><input id="staff-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="one-time-code" autoCapitalize="none" spellCheck={false} maxLength={40} required placeholder="Cole seu código aqui"/><button disabled={pending||!code.trim()} type="submit"><KeyRound size={18}/>{pending?'Entrando...':'Entrar na clínica'}</button>{error&&<p role="alert">{error}</p>}</form><p className="form-hint">Cada código funciona uma única vez. Para entrar em outro aparelho ou recuperar o acesso, solicite um novo à administração.</p><a href="/"><ArrowLeft size={16}/>Voltar aos acessos</a></section></main>;
}
