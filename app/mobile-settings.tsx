'use client';
import {useState} from 'react';
import {toast} from 'sonner';
import {useClinic} from '@/lib/vet-context';
import {Switch} from '@/components/ui/switch';
import {Panel,Choice,Icon} from './vet-app';
import {Btn,Field} from './ui';

export function MobileSettings(){
 const {data,tenantId,authenticated,user,save}=useClinic();
 const [tutorId,setTutor]=useState(data.tutors[0]?.id||''),[code,setCode]=useState(''),[pending,setPending]=useState(false),[confirm,setConfirm]=useState(false);
 const b=data.settings[0], [enabled,setEnabled]=useState(!!b.mobileBooking),[open,setOpen]=useState(b.mobileOpen||'09:00'),[close,setClose]=useState(b.mobileClose||'18:00');
 const [directory,setDirectory]=useState(b.mobileDirectory===true);
 const [pickup,setPickup]=useState(b.shopPickupEnabled!==false),[delivery,setDelivery]=useState(b.shopDeliveryEnabled===true),[deliveryFee,setDeliveryFee]=useState(String(b.shopDeliveryFee||0)),[deliveryArea,setDeliveryArea]=useState(String(b.shopDeliveryArea||''));
 const admin=user?.role==='Administrador';
 async function access(action:string){setPending(true);try{
  const r=await fetch('/api/mobile/access',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,tenantId,tutorId})});const result:any=await r.json();if(!r.ok)throw new Error(result.error);
  setCode(result.code||'');setConfirm(false);toast.success(action==='invite'?'Código criado. Entregue ao tutor por um canal privado.':'Acessos desse tutor desvinculados.');
 }catch(e){toast.error(e instanceof Error?e.message:'Não foi possível configurar o acesso.')}finally{setPending(false)}}
 return <div className="two-columns"><Panel title="PetSINA · app do tutor" subtitle="Um aplicativo para Android e iPhone, com a marca de cada clínica.">
  <div className="padded"><p>O tutor usa o código abaixo no PetSINA para acessar seus pets, agenda e documentos. Cada código funciona uma vez e expira em 30 minutos.</p>
  <label className="field-label">Tutor</label><Choice label="Tutor para acesso ao app" value={tutorId} onChange={v=>{setTutor(v);setCode('');setConfirm(false)}} options={data.tutors.map(t=>({value:t.id,label:t.name}))}/>
  <div className="actions mt"><Btn primary icon="Smartphone" disabled={pending||!tutorId||!authenticated} onClick={()=>void access('invite')}>{pending?'Aguarde...':'Gerar código de acesso'}</Btn></div>
  {code&&<div className="notice mt" style={{display:'block'}}><b>Código de uso único</b><p style={{overflowWrap:'anywhere',fontFamily:'monospace',fontSize:17,userSelect:'all'}}>{code}</p><Btn icon="Copy" onClick={()=>void navigator.clipboard.writeText(code).then(()=>toast.success('Código copiado')).catch(()=>toast.error('Selecione e copie o código acima.'))}>Copiar código</Btn></div>}
  <p className="form-hint mt">Perdeu o celular? Desvincule os acessos e gere um novo código para o tutor.</p>
  <button className="text-btn" disabled={!authenticated||!tutorId||pending} onClick={()=>setConfirm(!confirm)}>Desvincular todos os dispositivos</button>
  {confirm&&<div className="notice mt"><span>O tutor precisará entrar novamente em todos os celulares.</span><Btn disabled={pending} onClick={()=>void access('revoke')}>Confirmar desvinculação</Btn></div>}
  {!authenticated&&<p className="form-hint">Entre no painel para liberar um acesso real.</p>}
  </div></Panel>
  <Panel title="Agendamentos pelo aplicativo" subtitle="Defina quando os clientes podem reservar um horário."><div className="padded">
  <label className="switch-field"><Switch disabled={!admin} checked={enabled} onCheckedChange={setEnabled}/>Permitir reservas pelo PetSINA</label>
  <label className="switch-field"><Switch disabled={!admin} checked={directory} onCheckedChange={setDirectory}/>Mostrar estabelecimento na busca do aplicativo</label>
  <p className="form-hint">Ao ativar, nome, descrição, endereço e telefone da empresa aparecem na busca. Os cadastros dos clientes continuam privados.</p>
  <div className="form-grid mt"><Field label="Abertura" type="time" value={open} onChange={setOpen}/><Field label="Encerramento" type="time" value={close} onChange={setClose}/></div>
  <p className="form-hint">Reservas de 30 minutos, nos próximos 90 dias, no horário de Brasília. Use os bloqueios da agenda para fechar folgas, feriados e intervalos. A disponibilidade considera todas as unidades do profissional.</p>
  <div className="mt"><h3>Pedidos da loja</h3><p className="form-hint">Publique produtos na aba Estoque. O cliente pode encomendar sem pagar no app; a equipe confirma e acompanha o pedido no painel.</p>
  <label className="switch-field"><Switch disabled={!admin} checked={pickup} onCheckedChange={setPickup}/>Permitir retirada na loja</label>
  <label className="switch-field"><Switch disabled={!admin} checked={delivery} onCheckedChange={setDelivery}/>Oferecer entrega</label>
  {delivery&&<div className="form-grid mt"><Field label="Taxa de entrega" type="number" min={0} value={deliveryFee} onChange={setDeliveryFee}/><Field label="Área atendida (opcional)" value={deliveryArea} onChange={setDeliveryArea}/></div>}
  </div>
  <Btn primary disabled={!admin||pending} onClick={()=>{setPending(true);void save('settings',{id:'brand',mobileBooking:enabled,mobileDirectory:directory,mobileOpen:open,mobileClose:close,shopPickupEnabled:pickup,shopDeliveryEnabled:delivery,shopDeliveryFee:Number(deliveryFee),shopDeliveryArea:deliveryArea}).catch(()=>{}).finally(()=>setPending(false))}}>Salvar configurações do app</Btn>
  <div className="notice mt"><Icon name="Info"/><span>O aplicativo está em preparação. A disponibilização nas lojas e o endereço público da conexão serão configurados pela SINA.</span></div>
  </div></Panel></div>
}
