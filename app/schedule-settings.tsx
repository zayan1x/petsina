'use client';
import {useState} from 'react';
import {toast} from 'sonner';
import {useClinic} from '@/lib/vet-context';
import {TODAY,type RecordData} from '@/lib/vet-data';
import {Panel,Icon} from './vet-app';
import {Btn,Field} from './ui';

const week=[['Dom',0],['Seg',1],['Ter',2],['Qua',3],['Qui',4],['Sex',5],['Sáb',6]] as const;
export function ScheduleSettings(){
 const {data,save,open,user,unit}=useClinic(),settings=data.settings[0] as RecordData,allUnits=unit==='Todas as unidades',schedule=allUnits?settings:(settings.unitSchedules?.[unit]||settings);
 const [days,setDays]=useState<number[]>(Array.isArray(schedule.mobileDays)?schedule.mobileDays:[1,2,3,4,5,6]);
 const [opening,setOpening]=useState(schedule.mobileOpen||'09:00'),[closing,setClosing]=useState(schedule.mobileClose||'18:00'),[busy,setBusy]=useState(false),[expanded,setExpanded]=useState(false);
 const admin=user?.role==='Administrador';
 async function persist(){if(allUnits){toast.error('Selecione uma unidade para ajustar os horários.');return}setBusy(true);try{await save('settings',{id:'brand',unitSchedules:{...(settings.unitSchedules||{}),[unit]:{mobileDays:days,mobileOpen:opening,mobileClose:closing}}});toast.success(`Disponibilidade de ${unit} atualizada no aplicativo.`);setExpanded(false)}catch(e){toast.error(e instanceof Error?e.message:'Não foi possível salvar.')}finally{setBusy(false)}}
 return <Panel title={allUnits?'Disponibilidade por unidade':`Disponibilidade · ${unit}`} subtitle={allUnits?'Selecione uma unidade no menu lateral para ver e ajustar sua agenda.':days.length?week.filter(([,id])=>days.includes(id)).map(([label])=>label).join(', ')+' · '+opening+'–'+closing:'Agenda fechada'} action={!allUnits?<div className="actions"><Btn icon="CalendarOff" onClick={()=>open('block',{date:TODAY,professional:'Todos os profissionais',time:opening,end:closing,reason:'Data indisponível',unit})}>Bloquear uma data</Btn><Btn icon="Clock3" primary onClick={()=>setExpanded(!expanded)}>{expanded?'Fechar':'Ajustar horários'}</Btn></div>:undefined}>
  {expanded&&<div className="padded" style={{display:'grid',gap:18}}><div><b>Dias de atendimento</b><p className="form-hint">Toque nos dias em que a clínica aceita agendamentos pelo aplicativo.</p><div className="actions mt">{week.map(([label,id])=><button type="button" key={id} aria-pressed={days.includes(id)} className={'btn '+(days.includes(id)?'primary':'')} onClick={()=>setDays(value=>value.includes(id)?value.filter(day=>day!==id):[...value,id].sort())}>{label}</button>)}</div></div><div className="form-grid"><Field label="Abertura" type="time" value={opening} onChange={setOpening}/><Field label="Encerramento" type="time" value={closing} onChange={setClosing}/></div><div className="notice compact"><Icon name="Info" size={16}/><span>Horários ocupados e bloqueios são removidos automaticamente da agenda mostrada no aplicativo.</span></div><Btn primary disabled={!admin||busy||!days.length||opening>=closing} onClick={()=>void persist()}>{busy?'Salvando...':'Salvar disponibilidade'}</Btn></div>}
 </Panel>;
}
