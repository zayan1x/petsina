'use client';
import {useEffect,useState} from 'react';

function clock(){return new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}

/** Visual hardware indicators for the browser preview, not device telemetry. */
export default function IPhoneStatusBar(){
 const [time,setTime]=useState('9:41');
 useEffect(()=>{setTime(clock());const timer=window.setInterval(()=>setTime(clock()),30_000);return()=>window.clearInterval(timer)},[]);
 return <div className="iphone-status-bar" aria-label={`Prévia da barra de status: ${time}, sinal, Wi-Fi e bateria simulados`}>
  <span className="iphone-status-time">{time}</span>
  <span className="iphone-status-icons" aria-hidden="true">
   <svg className="iphone-status-cell" viewBox="0 0 19 15" fill="currentColor"><rect x="0" y="10" width="3" height="5" rx="1"/><rect x="5" y="7" width="3" height="8" rx="1"/><rect x="10" y="4" width="3" height="11" rx="1"/><rect x="15" y="1" width="3" height="14" rx="1"/></svg>
   <svg className="iphone-status-wifi" viewBox="0 0 19 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1.5 5a12 12 0 0 1 16 0"/><path d="M4.5 8.5a7.6 7.6 0 0 1 10 0"/><path d="M7.7 12a3 3 0 0 1 3.6 0"/><circle cx="9.5" cy="13.4" r=".7" fill="currentColor" stroke="none"/></svg>
   <svg className="iphone-status-battery" viewBox="0 0 29 14" fill="none"><rect x=".75" y=".75" width="24" height="12.5" rx="3.5" stroke="currentColor" strokeWidth="1.5"/><rect x="2.9" y="2.8" width="18" height="8.4" rx="1.8" fill="currentColor"/><path d="M26.2 4.4a2.7 2.7 0 0 1 0 5.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  </span>
 </div>
}
