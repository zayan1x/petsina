import {translate,localeTag} from './translations';
import {Platform} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import {File} from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import type {MobileSnapshot,Pet,PetDocument} from '../../shared/mobile-contract';

const escape=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export async function shareDocument(data:MobileSnapshot,pet:Pet,doc?:PetDocument,demo=false){
 const locale=localeTag(),isPt=locale.startsWith('pt'),isEs=locale.startsWith('es');
 const label=(pt:string,en:string,es:string)=>isPt?pt:isEs?es:en;
 const title=doc?.type||label('Carteirinha de vacinação PetSINA','PetSINA vaccination card','Cartilla de vacunación PetSINA');
 const vaccines=data.vaccines.filter(v=>v.petId===pet.id);
 const origin=label('Registro do estabelecimento','Establishment record','Registro del establecimiento');
 const disclaimer=isPt?'Resumo de informações no PetSINA. Registros do tutor e registros clínicos têm origens diferentes. Não substitui documentos oficiais nem comprova assinatura profissional.':isEs?'Resumen de información en PetSINA. Los datos del tutor y los registros clínicos tienen orígenes distintos. No sustituye documentos oficiales ni acredita una firma profesional.':'Information summary in PetSINA. Pet-parent entries and clinical records have different sources. This does not replace official documents or verify a professional signature.';
 const content=doc?'<p><b>'+origin+': '+escape(doc.establishment||data.clinic.name)+'</b></p><p style="white-space:pre-wrap">'+escape(doc.content)+'</p><p>'+escape(doc.professional)+' · '+escape(doc.crmv)+'</p><small>'+label('Registro','Record','Registro')+': '+escape(doc.verification||doc.id)+'</small>':vaccines.map(v=>'<section><h3>'+escape(v.name)+'</h3><p>'+origin+': '+escape(v.establishment||data.clinic.name)+(v.unit?' · '+escape(v.unit):'')+'</p><p>'+label('Aplicação','Administered','Aplicación')+': '+escape(v.date)+' · '+label('Próxima dose','Next dose','Próxima dosis')+': '+escape(v.next)+'</p><p>'+label('Lote','Batch','Lote')+': '+escape(v.batch)+' · '+escape(v.professional)+' · '+escape(v.crmv)+'</p></section>').join('')||'<p>'+label('Nenhuma aplicação registrada.','No vaccinations recorded.','No hay vacunas registradas.')+'</p>';
 const html='<!doctype html><html lang="'+escape(locale)+'"><head><meta charset="utf-8"><title>'+escape(title)+'</title><style>body{font:15px Arial;color:#193d33;padding:32px}header{border-bottom:2px solid #087f65;padding-bottom:20px}p{line-height:1.7}section{border-bottom:1px solid #ddd;padding:12px 0}small{color:#666}footer{margin-top:40px;font-size:12px}</style></head><body><header><h2>PetSINA</h2></header><h1>'+escape(title)+'</h1><p>Pet: <b>'+escape(pet.name)+'</b> · '+escape(pet.breed)+'<br>'+label('Tutor','Pet parent','Tutor')+': '+escape(data.tutor.name)+'</p>'+content+'<footer><p>'+escape(disclaimer)+'</p>'+(demo?label('DEMONSTRAÇÃO · dados fictícios. ','DEMO · sample data. ','DEMOSTRACIÓN · datos ficticios. '):'')+'</footer></body></html>';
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
export async function clearReminders(){if(Platform.OS!=='web'){const N=await import('expo-notifications');await N.cancelAllScheduledNotificationsAsync();await SecureStore.deleteItemAsync(routineOptIn);}}
export async function reconcileReminders(data:MobileSnapshot){
 if(Platform.OS==='web')return;const N=await import('expo-notifications');
 const valid=new Map([...data.appointments.filter(a=>!['Cancelado','Faltou','Concluído'].includes(a.status)).map(a=>['petsina-'+a.id,a.date+'T'+a.time+':00-03:00'] as const),...data.vaccines.map(v=>['petsina-'+v.id,v.next+'T09:00:00-03:00'] as const)]);
 for(const r of await N.getAllScheduledNotificationsAsync()){
  if(!r.identifier.startsWith('petsina-')||r.identifier.startsWith('petsina-routine-'))continue;
  const date=valid.get(r.identifier),when=date?new Date(date).getTime()-3600000:0;
  if(!date||when<=Date.now())await N.cancelScheduledNotificationAsync(r.identifier);
  else if(r.content.data?.careDate!==date)await scheduleReminder(r.identifier.slice(8),date);
 }
}
const routineOptIn='petsina.routineReminders.v1';
export async function enableRoutineReminders(data:MobileSnapshot){
 if(Platform.OS==='web')throw new Error('Daily reminders are available in the installed iPhone or Android app.');
 const N=await import('expo-notifications');
 if(Platform.OS==='android')await N.setNotificationChannelAsync('daily-care',{name:'Daily pet care',importance:N.AndroidImportance.DEFAULT});
 let permission=await N.getPermissionsAsync();if(!permission.granted)permission=await N.requestPermissionsAsync();
 if(!permission.granted)throw new Error('Allow notifications in your phone settings to receive reminders.');
 await SecureStore.setItemAsync(routineOptIn,'1');
 await reconcileRoutineReminders(data);
}
export async function reconcileRoutineReminders(data:MobileSnapshot){
 if(Platform.OS==='web'||await SecureStore.getItemAsync(routineOptIn)!=='1')return;
 const N=await import('expo-notifications'),scheduled=await N.getAllScheduledNotificationsAsync();
 const active=new Map((data.care?.routines||[]).filter(r=>r.enabled&&data.pets.some(p=>p.id===r.petId)).map(r=>[r.id,r]));
 for(const existing of scheduled.filter(r=>r.identifier.startsWith('petsina-routine-'))){
  const id=existing.identifier.slice('petsina-routine-'.length),routine=active.get(id);
  const signature=routine?JSON.stringify([routine.kind,routine.time,routine.title,routine.brand,routine.quantity,data.pets.find(p=>p.id===routine.petId)?.name,localeTag()]):'';
  if(!routine||existing.content.data?.signature!==signature){await N.cancelScheduledNotificationAsync(existing.identifier)}
  else active.delete(id);
 }
 for(const routine of active.values()){
  const pet=data.pets.find(p=>p.id===routine.petId);if(!pet)continue;
  const [hour,minute]=routine.time.split(':').map(Number);if(!Number.isInteger(hour)||!Number.isInteger(minute))continue;
  const signature=JSON.stringify([routine.kind,routine.time,routine.title,routine.brand,routine.quantity,pet.name,localeTag()]);
  const locale=localeTag(),title=locale==='pt-BR'?'Ei, mãe/pai! 🐾':locale==='es-ES'?'¡Hola, familia! 🐾':'Hey, pet parent! 🐾';
  const body=routine.kind==='food'?locale==='pt-BR'?`Hora de alimentar ${pet.name}: ${routine.brand}, ${routine.quantity}.`:locale==='es-ES'?`Hora de alimentar a ${pet.name}: ${routine.brand}, ${routine.quantity}.`:`Time to feed ${pet.name}: ${routine.brand}, ${routine.quantity}.`:locale==='pt-BR'?`Hora de brincar com ${pet.name}!`:locale==='es-ES'?`¡Es hora de jugar con ${pet.name}!`:`Time to play with ${pet.name}!`;
  await N.scheduleNotificationAsync({identifier:'petsina-routine-'+routine.id,content:{title,body,sound:'default',data:{signature,petId:pet.id}},trigger:{type:N.SchedulableTriggerInputTypes.DAILY,hour,minute,channelId:Platform.OS==='android'?'daily-care':undefined}});
 }
}
