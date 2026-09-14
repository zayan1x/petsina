import {translate} from './translations';
import {Platform} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {File} from 'expo-file-system';
import type {MobileSnapshot,Pet,PetDocument} from '../../shared/mobile-contract';

const escape=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export async function shareDocument(data:MobileSnapshot,pet:Pet,doc?:PetDocument,demo=false){
 const title=doc?.type||'Carteirinha de vacinação';
 const vaccines=data.vaccines.filter(v=>v.petId===pet.id);
 const content=doc?'<p style="white-space:pre-wrap">'+escape(doc.content)+'</p><p>'+escape(doc.professional)+' · CRMV '+escape(doc.crmv)+'</p><small>Registro: '+escape(doc.verification||doc.id)+'. Identificação profissional; assinatura digital não configurada.</small>':vaccines.map(v=>'<section><h3>'+escape(v.name)+'</h3><p>Aplicação: '+escape(v.date)+' · Próxima dose: '+escape(v.next)+'</p><p>Lote: '+escape(v.batch)+' · '+escape(v.professional)+' · CRMV '+escape(v.crmv)+'</p></section>').join('')||'<p>Nenhuma aplicação registrada.</p>';
 const html='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>'+escape(title)+'</title><style>body{font:15px Arial;color:#193d33;padding:32px}header{border-bottom:2px solid #087f65;padding-bottom:20px}p{line-height:1.7}section{border-bottom:1px solid #ddd;padding:12px 0}small{color:#666}footer{margin-top:40px;font-size:12px}</style></head><body><header><h2>'+escape(data.clinic.name)+'</h2><p>'+escape(data.clinic.address)+'</p></header><h1>'+escape(title)+'</h1><p>Pet: <b>'+escape(pet.name)+'</b> · '+escape(pet.breed)+'<br>Tutor: '+escape(data.tutor.name)+'</p>'+content+'<footer>'+(demo?'DEMONSTRAÇÃO · dados fictícios. ':'')+(data.clinic.showSina?'Tecnologia SINA':'')+'</footer></body></html>';
 if(Platform.OS==='web'){await Print.printAsync({html});return;}
 const {uri}=await Print.printToFileAsync({html});
 try{if(!await Sharing.isAvailableAsync())throw new Error('Compartilhamento indisponível neste dispositivo.');await Sharing.shareAsync(uri,{mimeType:'application/pdf',UTI:'.pdf',dialogTitle:title});}
 finally{const file=new File(uri);if(file.exists)file.delete();}
}
export async function scheduleReminder(id:string,date:string){
 if(Platform.OS==='web')throw new Error('Os lembretes ficam disponíveis no aplicativo instalado no celular.');
 const when=new Date(date).getTime()-60*60*1000;
 if(!Number.isFinite(when)||when<=Date.now())throw new Error('Escolha um cuidado com mais de uma hora de antecedência.');
 const N=await import('expo-notifications');
 if(Platform.OS==='android')await N.setNotificationChannelAsync('cuidados',{name:translate('Lembretes de cuidados'),importance:N.AndroidImportance.DEFAULT});
 let permission=await N.getPermissionsAsync();if(!permission.granted)permission=await N.requestPermissionsAsync();if(!permission.granted)throw new Error('Permita notificações nas configurações do celular para receber lembretes.');
 await N.cancelScheduledNotificationAsync('petsina-'+id);
 await N.scheduleNotificationAsync({identifier:'petsina-'+id,content:{title:translate('Você tem um cuidado agendado'),body:translate('Abra o PetSINA para conferir os detalhes.'),sound:'default',data:{careDate:date}},trigger:{type:N.SchedulableTriggerInputTypes.DATE,date:new Date(when),channelId:'cuidados'}});
}
export async function clearReminders(){if(Platform.OS!=='web'){const N=await import('expo-notifications');await N.cancelAllScheduledNotificationsAsync();}}
export async function reconcileReminders(data:MobileSnapshot){
 if(Platform.OS==='web')return;const N=await import('expo-notifications');
 const valid=new Map([...data.appointments.filter(a=>!['Cancelado','Faltou','Concluído'].includes(a.status)).map(a=>['petsina-'+a.id,a.date+'T'+a.time+':00-03:00'] as const),...data.vaccines.map(v=>['petsina-'+v.id,v.next+'T09:00:00-03:00'] as const)]);
 for(const r of await N.getAllScheduledNotificationsAsync()){
  if(!r.identifier.startsWith('petsina-'))continue;
  const date=valid.get(r.identifier),when=date?new Date(date).getTime()-3600000:0;
  if(!date||when<=Date.now())await N.cancelScheduledNotificationAsync(r.identifier);
  else if(r.content.data?.careDate!==date)await scheduleReminder(r.identifier.slice(8),date);
 }
}
