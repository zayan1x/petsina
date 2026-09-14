import React,{useEffect,useState} from 'react';
import {Platform} from 'react-native';
import {useLanguage,LocalizedText as Text,LocalizedInput as TextInput} from './i18n';
import {Action,Card,s} from './ui';
import {firebaseEnabled,enablePush,disablePush,diagnosticsEnabled,setDiagnostics,watchPush,storedPushToken} from './firebase';
import {request} from './api';
export function FirebaseSettings({token,demo,onDelete}:{token:string|null;demo:boolean;onDelete:(password:string)=>Promise<void>}){
 const {locale}=useLanguage();
 const [diagnostics,setDiagnosticState]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[remove,setRemove]=useState(false),[password,setPassword]=useState('');
 useEffect(()=>{if(firebaseEnabled&&Platform.OS!=='web')void diagnosticsEnabled().then(setDiagnosticState).catch(()=>{})},[]);
 if(!firebaseEnabled||demo||!token?.includes('.'))return null;
 async function run(action:()=>Promise<void>){if(busy)return;setBusy(true);setMessage('');try{await action()}catch{setMessage('Não foi possível concluir. Tente novamente.')}finally{setBusy(false)}}
 return <Card>{Platform.OS!=='web'&&<><Text style={s.cardTitle}>Notificações e diagnóstico</Text><Text style={s.muted}>Receba avisos dos seus cuidados neste celular.</Text><Action title="Ativar notificações" disabled={busy} onPress={()=>void run(async()=>{const device=await enablePush();await request(token,'/push',{action:'register',token:device,locale});setMessage('Notificações ativadas.')})}/><Action title="Desativar notificações" secondary disabled={busy} onPress={()=>void run(async()=>{const device=await storedPushToken();if(device)await request(token,'/push',{action:'remove',token:device});await disablePush();setMessage('Notificações desativadas.')})}/><Text style={s.muted}>O diagnóstico opcional envia informações técnicas de falhas para melhorar o app.</Text><Action title={diagnostics?'Desativar diagnóstico':'Permitir diagnóstico de falhas'} secondary disabled={busy} onPress={()=>void run(async()=>{await setDiagnostics(!diagnostics);setDiagnosticState(!diagnostics)})}/></>}<Action title="Excluir minha conta PetSINA" secondary disabled={busy} onPress={()=>setRemove(true)}/>{remove&&<><Text style={s.body}>Excluir sua conta PetSINA? Os registros clínicos permanecem com a clínica.</Text><TextInput style={s.input} placeholder="Senha" accessibilityLabel="Senha" secureTextEntry autoComplete="current-password" value={password} onChangeText={setPassword}/><Action title="Confirmar exclusão da conta" disabled={busy||!password} onPress={()=>void run(()=>onDelete(password))}/><Action title="Cancelar" secondary onPress={()=>setRemove(false)}/></>}{!!message&&<Text accessibilityRole="alert" style={s.muted}>{message}</Text>}</Card>
}
