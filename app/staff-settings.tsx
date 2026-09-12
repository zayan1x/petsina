'use client';
import {useState} from 'react';
import {toast} from 'sonner';
import {useClinic} from '@/lib/vet-context';
import {Panel,Choice} from './vet-app';
import {Btn} from './ui';
export function StaffSettings(){
 const {data,tenantId,authenticated,user}=useClinic();
 const members=data.team.filter(t=>t.active!==false&&t.email&&t.role!=='Tutor').map(t=>({value:t.email.toLowerCase(),label:t.name+' · '+t.email}));
 if(user?.isSina)members.unshift({value:user.email,label:'Meu acesso SINA · '+user.email});
 const [email,setEmail]=useState(members[0]?.value||''),[code,setCode]=useState(''),[pending,setPending]=useState(false),[confirm,setConfirm]=useState(false);
 async function change(action:string){setPending(true);try{
  const r=await fetch('/api/staff/access',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,email,tenantId})});
  const d=await r.json() as {error?:string,code?:string};if(!r.ok)throw new Error(d.error||'Acesso indisponível.');setCode(d.code||'');setConfirm(false);
  toast.success(action==='invite'?'Código criado. Entregue à pessoa por um canal privado.':'Acessos encerrados.');
 }catch(e){toast.error(e instanceof Error?e.message:'Não foi possível alterar o acesso.')}finally{setPending(false)}}
 return <Panel title="Acesso da equipe" subtitle="Libere o painel para profissionais cadastrados nesta clínica."><div className="padded"><p>Na hospedagem gratuita, a equipe entra com um código de uso único. Ele expira em 30 minutos e mantém o acesso neste navegador por 7 dias. As permissões seguem o cadastro de cada profissional.</p><label className="field-label">Profissional</label><Choice label="Profissional para liberar acesso" value={email} onChange={v=>{setEmail(v);setCode('');setConfirm(false)}} options={members}/><div className="actions mt"><Btn primary disabled={!authenticated||!email||pending} onClick={()=>void change('invite')}>Gerar código da equipe</Btn></div>{code&&<div className="notice mt" style={{display:'block'}}><b>Código de uso único</b><p style={{fontFamily:'monospace',overflowWrap:'anywhere',userSelect:'all'}}>{code}</p><Btn onClick={()=>void navigator.clipboard.writeText(code).then(()=>toast.success('Código copiado')).catch(()=>toast.error('Selecione e copie o código.'))}>Copiar código</Btn></div>}<p className="form-hint mt">Entregue o código somente ao profissional indicado. Os acessos de uma clínica não liberam outras empresas.</p><button className="text-btn" disabled={!authenticated||!email||pending} onClick={()=>setConfirm(!confirm)}>Encerrar acessos desse profissional</button>{confirm&&<div className="notice mt"><span>Os navegadores conectados e os códigos pendentes dessa pessoa serão desvinculados.</span><Btn disabled={pending} onClick={()=>void change('revoke')}>Confirmar</Btn></div>}</div></Panel>;
}
