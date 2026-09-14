import {localeTag} from './translations';
import type {MobileSnapshot} from '../../shared/mobile-contract';
export const dateKey=(date=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
export const dateLabel=(date:string)=>date?new Date(date+'T12:00:00').toLocaleDateString(localeTag(),{day:'2-digit',month:'short'}):'Não informada';
export function day(offset:number){const d=new Date();d.setDate(d.getDate()+offset);return dateKey(d)}
export function demoSnapshot():MobileSnapshot{return {
 tenantId:'demo',revision:1,clinic:{name:'PetVia',subtitle:'Clínica veterinária & pet shop',color:'#8885ee',phone:'',email:'',address:'Av. das Palmeiras, 840 · São Paulo',showSina:true,bookingEnabled:true,clinicalEnabled:true},
 tutor:{id:'t1',name:'Ana Oliveira',email:'ana@example.com'},
 pets:[{id:'p1',name:'Luna',photo:'demo:dog',preferences:{food:'Seu petisco de sempre',activities:'Passear no parque e buscar a bolinha',personality:'Carinhosa e cheia de energia'},species:'Canina',breed:'Golden retriever',sex:'Fêmea',birth:'2021-03-15',weight:28.4,allergies:'Dipirona'},{id:'p6',name:'Simba',photo:'demo:cat',preferences:{food:'Seu alimento favorito',activities:'Brincar com varinha e observar a janela',personality:'Curioso e companheiro'},species:'Felina',breed:'Sem raça definida',sex:'Macho',birth:'2021-06-21',weight:5.3,allergies:'Nenhuma conhecida'}],
 appointments:[{id:'demo-a1',establishment:'PetVia',petId:'p1',date:day(1),time:'14:30',service:'Consulta veterinária',professional:'Dra. Mariana Costa',unit:'Unidade Jardins',status:'Confirmado'},{id:'demo-a2',establishment:'Via Pet',petId:'p6',date:day(4),time:'09:00',service:'Vacinação',professional:'Dr. Rafael Lima',unit:'Unidade Jardins',status:'Agendado'}],
 vaccines:[{id:'v1',petId:'p1',name:'V10',date:day(-358),next:day(7),batch:'DEMO-2601',professional:'Dra. Mariana Costa',crmv:'SP 00000'},{id:'v2',petId:'p6',name:'Antirrábica',date:day(-120),next:day(245),batch:'DEMO-2602',professional:'Dr. Rafael Lima',crmv:'SP 00000'}],
 documents:[{id:'d1',petId:'p1',type:'Orientações pós-atendimento',date:day(-12),content:'Registro ilustrativo para conhecer o aplicativo.\n\nAs orientações liberadas pela equipe veterinária aparecerão aqui após o atendimento.',professional:'Dra. Mariana Costa',crmv:'SP 00000',verification:'DOCUMENTO-DEMONSTRATIVO'}],
 visits:[{id:'c1',petId:'p1',date:day(-12),professional:'Dra. Mariana Costa',reason:'Avaliação de rotina',conduct:'Acompanhamento registrado. Dados fictícios para demonstração.'}],
 weights:[{id:'w1',petId:'p1',date:day(-60),weight:27.6},{id:'w2',petId:'p1',date:day(-30),weight:28.1},{id:'w3',petId:'p1',date:day(-12),weight:28.4}],
 units:[{id:'u1',name:'Unidade Jardins'},{id:'u2',name:'Unidade Centro'}],
 professionals:[{id:'staff1',name:'Dra. Mariana Costa',role:'Veterinário'},{id:'staff2',name:'Dr. Rafael Lima',role:'Veterinário'},{id:'staff3',name:'Camila Santos',role:'Banho e tosa'}],
}}
