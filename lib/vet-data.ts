import {currencyForCountry,localeForCountry} from '../shared/regions';
export type RecordData = { id: string; [key: string]: any };
export type VetData = { [key: string]: RecordData[] };
export const TODAY = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const dateBR = (s: string) => s ? new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('pt-BR') : '—';
export const money = (n: number,country='BR') => {
 const currency=currencyForCountry(country);
 return currency?new Intl.NumberFormat(localeForCountry(country),{style:'currency',currency}).format(n||0):'—';
};
export const roles = ['Administrador','Recepcionista','Veterinário','Banho e tosa','Estoquista','Tutor'];
export const services = ['Consulta veterinária','Retorno','Vacinação','Exame','Banho e tosa','Banho','Tosa','Pet shop'];
export const professionals = ['Dra. Mariana Costa','Dr. Rafael Lima','Camila Santos','Juliana Alves'];
export const stages = ['Agendado','Confirmado','Check-in','Triagem','Em atendimento','Concluído','Cancelado','Faltou'];
export const admissionsStages = ['Aguardando internação','Em observação','Internado','Alta prevista','Alta realizada'];
export const sections = [
 {id:'dashboard',name:'Visão geral',group:'PRINCIPAL',icon:'LayoutDashboard'},
 {id:'agenda',name:'Agenda',group:'PRINCIPAL',icon:'CalendarDays'},
 {id:'pets',name:'Tutores e pets',group:'PRINCIPAL',icon:'PawPrint'},
 {id:'clinical',name:'Atendimentos',group:'CUIDADO ANIMAL',icon:'Stethoscope'},
 {id:'vaccines',name:'Vacinas',group:'CUIDADO ANIMAL',icon:'Syringe'},
 {id:'admissions',name:'Internação',group:'CUIDADO ANIMAL',icon:'HeartPulse'},
 {id:'grooming',name:'Banho e tosa',group:'CUIDADO ANIMAL',icon:'Scissors'},
 {id:'inventory',name:'Estoque',group:'GESTÃO',icon:'Package'},
 {id:'finance',name:'Financeiro',group:'GESTÃO',icon:'Wallet'},
 {id:'documents',name:'Documentos',group:'GESTÃO',icon:'Files'},
 {id:'reports',name:'Relatórios',group:'GESTÃO',icon:'ChartNoAxesCombined'},
 {id:'portal',name:'Portal do tutor',group:'EMPRESA',icon:'HeartHandshake'},
 {id:'settings',name:'Configurações',group:'EMPRESA',icon:'Settings'},
 {id:'plans',name:'Plano e assinatura',group:'EMPRESA',icon:'Layers'},
 {id:'sina',name:'Administração SINA',group:'PLATAFORMA',icon:'ShieldCheck'},
];
export function seedData(): VetData {
 const pets = [
 {id:'p1',name:'Luna',species:'Canina',breed:'Golden retriever',sex:'Fêmea',birth:'2021-03-15',weight:28.4,color:'Dourada',size:'Grande',tutorId:'t1',neutered:'Sim',allergies:'Dipirona',conditions:'Dermatite atópica',medications:'Nenhum',behavior:'Dócil. Prefere ambientes tranquilos.',microchip:'',avatar:'gold'},
 {id:'p2',name:'Thor',species:'Canina',breed:'Bulldog francês',sex:'Macho',birth:'2022-01-20',weight:12.8,color:'Tigrado',size:'Pequeno',tutorId:'t2',neutered:'Sim',allergies:'Nenhuma conhecida',avatar:'blue'},
 {id:'p3',name:'Mia',species:'Felina',breed:'Siamês',sex:'Fêmea',birth:'2023-07-09',weight:3.6,color:'Seal point',size:'Pequeno',tutorId:'t3',neutered:'Sim',allergies:'Nenhuma conhecida',avatar:'rose'},
 {id:'p4',name:'Bento',species:'Canina',breed:'Shih-tzu',sex:'Macho',birth:'2020-09-10',weight:6.2,color:'Branco e caramelo',size:'Pequeno',tutorId:'t4',neutered:'Não',allergies:'Nenhuma conhecida',avatar:'purple'},
 {id:'p5',name:'Mel',species:'Canina',breed:'Spitz alemão',sex:'Fêmea',birth:'2022-11-04',weight:4.1,color:'Caramelo',size:'Pequeno',tutorId:'t5',neutered:'Sim',allergies:'Nenhuma conhecida',avatar:'gold'},
 {id:'p6',name:'Simba',species:'Felina',breed:'Sem raça definida',sex:'Macho',birth:'2021-06-21',weight:5.3,color:'Laranja',size:'Pequeno',tutorId:'t1',neutered:'Sim',allergies:'Nenhuma conhecida',avatar:'green'},
 ];
 return {
 settings:[{id:'brand',name:'Petvia',subtitle:'Clínica veterinária & pet shop',country:'BR',area:'SP',timeZone:'America/Sao_Paulo',color:'#087f65',cnpj:'00.000.000/0001-00',address:'Av. das Palmeiras, 840 · São Paulo, SP',phone:'(11) 0000-0000',email:'contato@petvia.example',domain:'petvia.example',plan:'Clínico',logo:'',showSina:true}],
 tutors:[{id:'t1',name:'Ana Oliveira',phone:'(11) 90000-0101',email:'ana@example.com',cpf:'',address:'Rua das Flores, 120',notes:''},{id:'t2',name:'Pedro Santos',phone:'(11) 90000-0102',email:'pedro@example.com'},{id:'t3',name:'Julia Almeida',phone:'(11) 90000-0103',email:'julia@example.com'},{id:'t4',name:'Lucas Ferreira',phone:'(11) 90000-0104',email:'lucas@example.com'},{id:'t5',name:'Beatriz Lima',phone:'(11) 90000-0105',email:'bia@example.com'}],
 pets,
 appointments:[
 {id:'a1',petId:'p1',date:TODAY,time:'09:00',service:'Consulta veterinária',professional:professionals[0],status:'Em atendimento',unit:'Unidade Jardins',duration:45,notes:'Avaliação dermatológica',price:180},
 {id:'a2',petId:'p2',date:TODAY,time:'09:30',service:'Banho e tosa',professional:professionals[2],status:'Confirmado',unit:'Unidade Jardins',duration:60,price:95},
 {id:'a3',petId:'p3',date:TODAY,time:'10:00',service:'Vacinação',professional:professionals[1],status:'Confirmado',unit:'Unidade Jardins',duration:30,price:120},
 {id:'a4',petId:'p4',date:TODAY,time:'10:30',service:'Retorno',professional:professionals[0],status:'Agendado',unit:'Unidade Jardins',duration:30,price:0},
 {id:'a5',petId:'p5',date:TODAY,time:'11:00',service:'Banho',professional:professionals[2],status:'Check-in',unit:'Unidade Jardins',duration:60,price:65},
 {id:'a6',petId:'p6',date:TODAY,time:'11:30',service:'Consulta veterinária',professional:professionals[1],status:'Agendado',unit:'Unidade Jardins',duration:45,price:180},
 {id:'a7',petId:'p1',date:TODAY,time:'14:00',service:'Exame',professional:professionals[1],status:'Agendado',unit:'Unidade Centro',duration:30,price:85},
 {id:'a8',petId:'p4',date:TODAY,time:'15:00',service:'Tosa',professional:professionals[2],status:'Agendado',unit:'Unidade Jardins',duration:60,price:70}],
 inventory:[{id:'i1',name:'Vacina V10',category:'Vacinas',quantity:8,min:10,cost:45,price:120,batch:'V10-2608',expiry:'2026-10-05',manufacturer:'Laboratório demonstrativo',location:'Refrigerador 01',supplier:'Distribuidora Vet'},{id:'i2',name:'Seringa descartável 3 ml',category:'Insumos',quantity:12,min:30,cost:1.2,price:3,batch:'SER-2606',expiry:'2028-06-30',location:'Armário 02'},{id:'i3',name:'Shampoo hipoalergênico 500 ml',category:'Produtos',quantity:5,min:8,cost:22,price:49.9,batch:'SH-2607',expiry:'2027-07-01',location:'Prateleira A'},{id:'i4',name:'Vacina antirrábica',category:'Vacinas',quantity:22,min:10,cost:25,price:80,batch:'AR-2610',expiry:'2027-10-10',manufacturer:'Laboratório demonstrativo',location:'Refrigerador 01'},{id:'i5',name:'Solução fisiológica 500 ml',category:'Medicamentos',quantity:18,min:10,cost:8,price:20,batch:'SF-2609',expiry:'2026-09-28',location:'Armário 01'},{id:'i6',name:'Ração adulto 10 kg',category:'Produtos',quantity:24,min:8,cost:110,price:169.9,batch:'RA-2608',expiry:'2027-02-15',location:'Depósito'}],
 vaccines:[{id:'v1',petId:'p1',name:'V10',batch:'V10-2601',date:'2026-03-15',next:'2027-03-15',expiry:'2026-12-01',professional:professionals[0],crmv:'SP 00000',manufacturer:'Laboratório demonstrativo',notes:'Registro de demonstração'},{id:'v2',petId:'p2',name:'Antirrábica',batch:'AR-2509',date:'2025-09-15',next:'2026-09-15',professional:professionals[1],crmv:'SP 00000',manufacturer:'Laboratório demonstrativo'}],
 admissions:[{id:'h1',petId:'p2',column:'Em observação',reason:'Recuperação pós-operatória',bay:'Baia 03',professional:professionals[1],clinicalStatus:'Estável',entry:TODAY+'T07:30',discharge:TODAY,notes:'Monitorar alimentação e hidratação.',evolution:[]},{id:'h2',petId:'p6',column:'Internado',reason:'Acompanhamento clínico',bay:'Baia 01',professional:professionals[0],clinicalStatus:'Atenção',entry:TODAY+'T08:00',discharge:'',notes:'Reavaliação programada.',evolution:[]}],
 transactions:[...Array.from({length:14},(_,i)=>({id:'tr'+i,description:['Consulta veterinária','Banho e tosa','Venda de produtos','Vacinação'][i%4],petId:pets[i%6].id,type:'Receita',amount:[180,95,169.9,120,240,180,95][i%7],date:TODAY.slice(0,7)+'-'+String(Math.max(1,Number(TODAY.slice(8))-i%9)).padStart(2,'0'),status:i>10?'Pendente':'Pago',method:['Pix','Cartão de crédito','Dinheiro'][i%3],professional:professionals[i%3]})),{id:'expense1',description:'Fornecedor · insumos clínicos',type:'Despesa',amount:480,date:TODAY,status:'Pendente',method:'Boleto'},{id:'expense2',description:'Energia e água',type:'Despesa',amount:320,date:TODAY,status:'Pago',method:'Pix'}],
 consultations:[{id:'c1',petId:'p1',date:'2026-08-15',professional:professionals[0],status:'Finalizado',reason:'Revisão de rotina',anamnese:'Tutor relata boa disposição e alimentação regular.',diagnosis:'Registro clínico demonstrativo.',conduct:'Acompanhamento de rotina.',weight:28.1,temperature:'38.5',prescription:'',revision:1}],
 weights:[{id:'w1',petId:'p1',date:'2026-04-15',weight:26.7},{id:'w2',petId:'p1',date:'2026-05-15',weight:27.2},{id:'w3',petId:'p1',date:'2026-06-15',weight:27.6},{id:'w4',petId:'p1',date:'2026-07-15',weight:27.9},{id:'w5',petId:'p1',date:'2026-08-15',weight:28.1},{id:'w6',petId:'p1',date:TODAY,weight:28.4}],
 documents:[],movements:[],audit:[],blocks:[],shopOrders:[],
 units:[{id:'u1',name:'Unidade Jardins',address:'Av. das Palmeiras, 840',active:true},{id:'u2',name:'Unidade Centro',address:'Rua Central, 210',active:true}],
 team:[{id:'staff1',name:professionals[0],role:'Veterinário',email:'mariana@petvia.example',crmv:'SP 00000',active:true,units:['Unidade Jardins','Unidade Centro']},{id:'staff2',name:professionals[1],role:'Veterinário',email:'rafael@petvia.example',crmv:'SP 00000',active:true,units:['Unidade Jardins','Unidade Centro']},{id:'staff3',name:professionals[2],role:'Banho e tosa',email:'camila@petvia.example',active:true,units:['Unidade Jardins','Unidade Centro']},{id:'staff4',name:'Gabriel Martins',role:'Administrador',email:'gabriel@petvia.example',active:true,units:['Unidade Jardins','Unidade Centro']}],
 companies:[{id:'demo',name:'Petvia',plan:'Clínico',status:'Ativa',color:'#087f65',monthly:349,trial:'2026-09-24'}],
 plans:[{id:'essential',name:'Essencial',price:199,description:'A operação do seu pet shop em um só lugar',modules:['Tutores e pets','Agenda integrada','Banho e tosa','Estoque básico','Financeiro','Portal do tutor']},{id:'clinical',name:'Clínico',price:349,description:'Cuidado completo para sua clínica veterinária',modules:['Tudo do Essencial','Prontuário eletrônico','Receitas e documentos','Vacinas e carteirinha','Internação','Histórico de peso']}],
 tickets:[],coupons:[]};
}
