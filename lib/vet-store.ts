import {env} from 'cloudflare:workers';
import {sendCarePush} from './firebase-push';
import {getChatGPTUser,usesStandaloneAuth} from '@/app/chatgpt-auth';
import {seedData,roles,TODAY,stages,services,type VetData} from './vet-data';
import {addTutorPhotosToClinicSnapshot,reconcileClinicPetPhotos,reconcileTutorPetPhotos} from './pet-photo-links';
import {ALL_UNITS,attachSelectedUnit,isSelectedUnit,recordBelongsToUnit,recordUnit,unitScopedKinds} from './unit-scope';
import {isCountry,countryZones,currencyForCountry} from '../shared/regions';
import {documentProfile} from '../shared/document-jurisdictions';
export class AppError extends Error {constructor(message:string,public status=400){super(message)}}
export const database=()=>{if(!env.DB)throw new AppError('O armazenamento está indisponível. Tente novamente.',503);return env.DB};
export async function context(tenantId?:string|null){
 const user=await getChatGPTUser();if(!user)throw new AppError('Entre para salvar e acessar seus dados.',401);
 if(user.scopeTenant){if(tenantId&&tenantId!==user.scopeTenant)throw new AppError('Sem acesso a esta empresa.',403);tenantId=user.scopeTenant;}
 const db=database();
 // The configured e-mail remains the platform owner across code and Firebase sessions.
 const configuredOwner=!user.scopeTenant&&env.SINA_OWNER_EMAIL?.trim().toLowerCase()===user.email.toLowerCase();
 if(!usesStandaloneAuth()||configuredOwner)await db.prepare("INSERT OR IGNORE INTO platform (id,owner_id) VALUES ('owner',?)").bind(user.userId).run();
 const platform=await db.prepare("SELECT owner_id FROM platform WHERE id='owner'").first<{owner_id:string}>();const isSina=configuredOwner||!user.scopeTenant&&platform?.owner_id===user.userId;
 let tenant:any=tenantId?await db.prepare('SELECT * FROM tenants WHERE id=?').bind(tenantId).first():await db.prepare('SELECT * FROM tenants WHERE owner_id=? ORDER BY rowid LIMIT 1').bind(user.userId).first();
 let member:any=null;
 if(!tenant&&tenantId)throw new AppError('Empresa não encontrada ou acesso indisponível.',404);
 if(!tenant){member=await db.prepare('SELECT * FROM memberships WHERE lower(email)=? LIMIT 1').bind(user.email.toLowerCase()).first();if(member)tenant=await db.prepare('SELECT * FROM tenants WHERE id=?').bind(member.tenant_id).first();}
 if(!tenant&&isSina&&!tenantId)tenant=await db.prepare('SELECT * FROM tenants ORDER BY rowid LIMIT 1').first();
 if(!tenant&&isSina&&!tenantId){const id=crypto.randomUUID();const data=seedData();await db.prepare('INSERT INTO tenants (id,owner_id,name,payload,revision,status) VALUES (?,?,?,?,1,?)').bind(id,user.userId,'Petvia',JSON.stringify(data),'Ativa').run();tenant=await db.prepare('SELECT * FROM tenants WHERE id=?').bind(id).first();}
 if(!tenant)throw new AppError('Sua conta ainda não está vinculada a uma empresa.',403);
 if(!member||member.tenant_id!==tenant.id)member=await db.prepare('SELECT * FROM memberships WHERE tenant_id=? AND lower(email)=?').bind(tenant.id,user.email.toLowerCase()).first();
 const data=JSON.parse(tenant.payload) as VetData;data.shopOrders ||= [];
 const staff=data.team.find(t=>t.active!==false&&String(t.email||'').toLowerCase()===user.email.toLowerCase());
 const role=isSina||tenant.owner_id===user.userId?'Administrador':staff?.role;
 if(!role)throw new AppError('Sem acesso a esta empresa.',403);if(tenant.status!=='Ativa'&&!isSina)throw new AppError('Esta empresa está bloqueada. Entre em contato com a SINA.',403);
 return {db,user,tenant,role,isSina,tutorId:staff?.tutorId,data};
}
const allowed:Record<string,string[]>={Administrador:['*'],Recepcionista:['tutors','pets','appointments','transactions','blocks','tickets','shopOrders'],Veterinário:['pets','consultations','weights','vaccines','documents','admissions','appointments','movements','tickets'],'Banho e tosa':['appointments','pets','tickets'],Estoquista:['inventory','movements','tickets','shopOrders'],Tutor:['appointments','tickets']};
export function filtered(ctx:Awaited<ReturnType<typeof context>>){let d=structuredClone(ctx.data);if(ctx.role==='Administrador')return d;
 delete d.companies;delete d.plans;delete d.coupons;delete d.audit;
 if(ctx.role!=='Estoquista')d.team=d.team.map(t=>({id:t.id,name:t.name,role:t.role,crmv:t.crmv,unit:t.unit,units:t.units}));
 if(['Banho e tosa','Estoquista','Tutor','Veterinário'].includes(ctx.role)){delete d.transactions;delete d.movements;}
 d.tickets=d.tickets.filter(t=>t.actorId===ctx.user.userId);
 if(ctx.role==='Estoquista'){d.pets=[];d.tutors=[];d.consultations=[];d.documents=[];d.vaccines=[];d.admissions=[];d.weights=[];d.appointments=[];d.team=[];}
 if(!['Administrador','Recepcionista','Estoquista'].includes(ctx.role))d.shopOrders=[];
 if(['Recepcionista','Banho e tosa'].includes(ctx.role)){d.consultations=[];d.documents=[];d.weights=[];d.admissions=[];d.pets=d.pets.map(p=>({id:p.id,name:p.name,species:p.species,breed:p.breed,tutorId:p.tutorId,avatar:p.avatar,photo:p.photo,behavior:p.behavior,unit:p.unit}));}
 if(ctx.role==='Banho e tosa'){d.appointments=d.appointments.filter(a=>/Banho|Tosa/.test(a.service));d.admissions=[];d.vaccines=[];}
 if(ctx.role==='Tutor'){d.pets=d.pets.filter(p=>p.tutorId===ctx.tutorId);d.tutors=d.tutors.filter(t=>t.id===ctx.tutorId);const ids=d.pets.map(p=>p.id);for(const k of ['appointments','weights','vaccines','documents','consultations'])d[k]=d[k].filter(x=>ids.includes(x.petId));d.documents=d.documents.filter(x=>x.status==='Emitido');d.consultations=d.consultations.filter(x=>x.status==='Finalizado').map(x=>({id:x.id,petId:x.petId,date:x.date,professional:x.professional,reason:x.reason,conduct:x.conduct,status:x.status}));d.inventory=[];d.admissions=[];d.team=d.team.filter(t=>['Veterinário','Banho e tosa'].includes(t.role)).map(t=>({id:t.id,name:t.name,role:t.role}));d.blocks=[];}
 return {...seedDataEmpty(),...d};
}
function seedDataEmpty(){return Object.fromEntries(Object.keys(seedData()).map(k=>[k,[]]));}
export async function snapshot(ctx:Awaited<ReturnType<typeof context>>){const companies=ctx.isSina?(await ctx.db.prepare('SELECT id,name,status,payload FROM tenants').all<any>()).results.map(t=>{const s=JSON.parse(t.payload).settings[0];return {id:t.id,name:t.name,status:t.status,plan:s.plan,color:s.color,monthly:s.plan==='Clínico'?349:199};}):[];await reconcileClinicPetPhotos(ctx.db,ctx.tenant.id,ctx.data.pets);const d=filtered(ctx);await addTutorPhotosToClinicSnapshot(ctx.db,ctx.tenant.id,d.pets);d.companies=companies;return {data:d,tenantId:ctx.tenant.id,revision:ctx.tenant.revision,user:{name:ctx.user.displayName,email:ctx.user.email,role:ctx.role,isSina:ctx.isSina,tutorId:ctx.tutorId},authenticated:true};}
export async function mutate(ctx:Awaited<ReturnType<typeof context>>,body:any){
 const {action,kind,record}=body;if(body.revision!==ctx.tenant.revision)throw new AppError('Os dados foram atualizados em outra janela. Recarregue e tente novamente.',409);
 if(!['save','stock','company','company-status'].includes(action))throw new AppError('Operação inválida.');
 if(action==='stock'&&kind!=='movements')throw new AppError('Movimentações pertencem ao módulo de estoque.');
 if(action==='company'){if(!ctx.isSina)throw new AppError('Acesso exclusivo da SINA.',403);if(!record?.name?.trim())throw new AppError('Informe o nome da empresa.');const id=crypto.randomUUID(),d=seedData();for(const k of Object.keys(d))if(!['settings','plans','units'].includes(k))d[k]=[];d.settings[0]={...d.settings[0],name:record.name,color:record.color||'#087f65',plan:record.plan||'Essencial',cnpj:record.cnpj||'',email:record.email||'',address:'',phone:'',logo:'',subtitle:'',domain:'',mobileBooking:false,mobileDirectory:false,setupCompleted:false};d.units=[{id:'u1',name:'Unidade principal',address:''}];await ctx.db.prepare('INSERT INTO tenants (id,owner_id,name,payload,revision,status) VALUES (?,?,?,?,1,?)').bind(id,ctx.user.userId,record.name,JSON.stringify(d),'Ativa').run();return {createdTenant:id};}
 if(action==='company-status'){if(!ctx.isSina)throw new AppError('Acesso exclusivo da SINA.',403);if(!['Ativa','Bloqueada'].includes(record.status))throw new AppError('Status inválido.');await ctx.db.prepare('UPDATE tenants SET status=? WHERE id=?').bind(record.status,record.id).run();return {};}
 const d=ctx.data;if(!d[kind]||!Array.isArray(d[kind])||['audit','companies','movements'].includes(kind)&&action!=='stock')throw new AppError('Módulo inválido.');
 const selectedUnit=String(body.selectedUnit||ALL_UNITS);if(!isSelectedUnit(d,selectedUnit))throw new AppError('Selecione uma unidade válida.',400);
 if(!allowed[ctx.role]?.includes('*')&&!allowed[ctx.role]?.includes(kind))throw new AppError('Seu perfil não pode alterar este módulo.',403);
 const clinical=['consultations','weights','vaccines','admissions','documents'];if(d.settings[0].plan==='Essencial'&&clinical.includes(kind))throw new AppError('Este módulo pertence ao plano Clínico.',403);
 if(!record||typeof record!=='object'||JSON.stringify(record).length>120000)throw new AppError('Registro inválido.');
 const id=record.id||crypto.randomUUID();const previous=d[kind].find(x=>x.id===id);let next={...previous,...record,id};
 if(unitScopedKinds.has(kind)){
  if(previous&&selectedUnit!==ALL_UNITS&&!recordBelongsToUnit(d,kind,previous,selectedUnit))throw new AppError('Este registro pertence a outra unidade.',403);
  next=attachSelectedUnit(d,kind,next,selectedUnit);
  if(!d.units.some(unit=>unit.name===next.unit))throw new AppError('Selecione uma unidade válida.',400);
 }
 if(action==='stock'&&previous)throw new AppError('Esta movimentação já foi registrada. Crie um novo lançamento para corrigir o saldo.',409);
 if(typeof id!=='string'||id.length>150)throw new AppError('Identificador inválido.');
 if(kind==='tickets'){if(previous&&ctx.role!=='Administrador'&&previous.actorId!==ctx.user.userId)throw new AppError('Chamado não autorizado.',403);next.actorId=previous?.actorId||ctx.user.userId;}
 if(ctx.role==='Banho e tosa'&&kind==='pets'){if(!previous)throw new AppError('Seu perfil não pode cadastrar pets.',403);next={...previous,id,behavior:record.behavior??previous.behavior,photo:record.photo??previous.photo};}
 if(ctx.role==='Banho e tosa'&&kind==='appointments'&&previous)next={...previous,id,status:record.status??previous.status,notes:record.notes??previous.notes,beforePhoto:record.beforePhoto??previous.beforePhoto,afterPhoto:record.afterPhoto??previous.afterPhoto};
 const pet=record.petId?d.pets.find(p=>p.id===record.petId):null;if(record.petId&&!pet)throw new AppError('Selecione um pet válido.');
 if(['appointments','consultations','vaccines','weights','documents','admissions'].includes(kind)&&!d.pets.some(p=>p.id===next.petId))throw new AppError('Selecione um pet válido.');
 if(ctx.role==='Tutor'){if(kind==='appointments'){if(previous||pet?.tutorId!==ctx.tutorId)throw new AppError('Selecione um dos seus pets.',403);next={id,petId:record.petId,date:record.date,time:record.time,service:record.service,unit:record.unit,professional:record.professional,status:'Agendado',duration:30,notes:String(record.notes||'')};}}
 if(ctx.role==='Banho e tosa'&&kind==='appointments'&&(!previous||!/Banho|Tosa/.test(previous.service)))throw new AppError('Atendimento não autorizado.',403);
 if(['tutors','pets','inventory','team','units','plans'].includes(kind)&&!String(next.name||'').trim())throw new AppError('Informe o nome.');
 if(kind==='pets'&&!d.tutors.some(t=>t.id===next.tutorId))throw new AppError('Selecione um tutor.');
 if(kind==='appointments'){
  if(!stages.includes(next.status)||!services.includes(next.service))throw new AppError('Serviço ou status inválido.');
  if(!Number.isFinite(Number(next.duration))||Number(next.duration)<5||Number(next.duration)>600)throw new AppError('Informe uma duração entre 5 e 600 minutos.');
  if(!d.team.some(t=>t.active!==false&&t.name===next.professional&&recordBelongsToUnit(d,'team',t,next.unit)))throw new AppError('Selecione um profissional ativo nesta unidade.');
  if(!d.units.some(u=>u.name===next.unit))throw new AppError('Selecione uma unidade válida.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(next.date||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(next.time||'')||!next.service||!next.professional)throw new AppError('Preencha data, horário, serviço e profissional.');
  if(!Number.isFinite(Number(next.price||0))||Number(next.price||0)<0)throw new AppError('Informe um valor válido para o serviço.');
  const toMin=(t:string)=>Number(t.slice(0,2))*60+Number(t.slice(3));const start=toMin(next.time),end=start+Number(next.duration||30);
  if(!['Cancelado','Faltou'].includes(next.status)){
   const conflicts=d.appointments.some(a=>a.id!==id&&a.unit===next.unit&&a.date===next.date&&a.professional===next.professional&&!['Cancelado','Faltou'].includes(a.status)&&start<toMin(a.time)+Number(a.duration||30)&&end>toMin(a.time));
   const blocked=d.blocks.some(a=>recordUnit(d,'blocks',a)===next.unit&&a.date===next.date&&(a.professional===next.professional||a.professional==='Todos os profissionais')&&start<toMin(a.end)&&end>toMin(a.time));if(conflicts||blocked)throw new AppError('O profissional já possui um atendimento ou bloqueio nesse horário nesta unidade.');
  }
  if(next.status==='Concluído'&&Number(next.price)>0&&!d.transactions.some(t=>t.appointmentId===id))d.transactions.push({id:crypto.randomUUID(),appointmentId:id,description:next.service,petId:next.petId,date:next.date,amount:Number(next.price),type:'Receita',status:'Pendente',method:'A definir',professional:next.professional,unit:next.unit});
 }
 if(kind==='consultations'){
  if(next.appointmentId){const a=d.appointments.find(a=>a.id===next.appointmentId);if(!a||a.petId!==next.petId||a.unit!==next.unit)throw new AppError('O agendamento selecionado pertence a outro pet ou unidade.');}
  if(previous?.status==='Finalizado')throw new AppError('Um atendimento finalizado é imutável. Adicione uma evolução para registrar alterações.');
  if(next.status==='Finalizado'&&(!next.reason||!next.diagnosis||!next.conduct))throw new AppError('Informe motivo, diagnóstico e conduta antes de finalizar.');
  if(next.status==='Finalizado'){
   if(Number(next.weight)>0){d.weights.push({id:crypto.randomUUID(),petId:next.petId,date:next.date,weight:Number(next.weight),consultationId:id,unit:next.unit});if(pet)pet.weight=Number(next.weight);}
   const appointment=d.appointments.find(a=>a.id===next.appointmentId);if(appointment){appointment.status='Concluído';if(Number(appointment.price)>0&&!d.transactions.some(t=>t.appointmentId===appointment.id))d.transactions.push({id:crypto.randomUUID(),appointmentId:appointment.id,description:appointment.service,petId:appointment.petId,date:appointment.date,amount:Number(appointment.price),type:'Receita',status:'Pendente',method:'A definir',professional:appointment.professional,unit:appointment.unit});}
  }
 }
  if(kind==='weights'&&(!Number.isFinite(Number(next.weight))||Number(next.weight)<=0))throw new AppError('Informe um peso válido.');
  if(kind==='documents'){
   if(previous)throw new AppError('Documentos preparados são imutáveis. Prepare uma nova versão para corrigir informações.',409);
   if(!['Receita simples','Atestado veterinário','Solicitação de exames'].includes(next.type))throw new AppError('Selecione um modelo de documento disponível. Receitas de controle especial devem seguir o fluxo oficial do MAPA.');
   const filled=(value:unknown)=>typeof value==='string'&&value.trim().length>0;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(String(next.date||'')))throw new AppError('Informe a data de emissão.');
   if(!pet||recordUnit(d,'pets',pet)!==next.unit)throw new AppError('O paciente pertence a outra unidade.',403);
   const clinic=d.settings[0],country=String(next.country||clinic.country||'BR'),profile=documentProfile(country);
   const guardian=d.tutors.find(t=>t.id===pet.tutorId),guardianId=guardian?.taxId||guardian?.cpf;
   if(!guardian||!filled(guardian.name)||!filled(guardian.address)||(!filled(guardian.phone)&&!filled(guardian.email))||(country==='BR'&&!filled(guardianId)))throw new AppError(country==='BR'?'Complete nome, CPF, endereço e contato do responsável no cadastro.':'Complete the animal keeper name, address, and contact details.');
   if(!filled(pet.name)||!filled(pet.species)||!filled(pet.breed)||!filled(pet.sex)||(!pet.birth&&!filled(next.ageDescription)))throw new AppError('Complete a identificação e idade do paciente no cadastro ou documento.');
   const veterinarian=d.team.find(t=>t.name===next.professional&&t.role==='Veterinário'&&t.active!==false&&recordBelongsToUnit(d,'team',t,next.unit)),professionalRegistration=veterinarian?.professionalRegistration||veterinarian?.crmv;
   if(!veterinarian||!filled(professionalRegistration))throw new AppError(`Select an active veterinarian and enter the ${profile.professionalId}.`);
   const branch=d.units.find(u=>u.name===next.unit);
   if(!filled(clinic.name)||!filled(branch?.address||clinic.address)||!filled(clinic.phone)||!filled(clinic.email))throw new AppError('Complete nome, endereço, telefone e e-mail do estabelecimento.');
   if(next.type==='Atestado veterinário'&&['purpose','healthStatus','clinicalFindings','sanitaryMeasures','immunizations'].some(key=>!filled(next[key])))throw new AppError('Complete finalidade, estado de saúde, exame clínico, medidas sanitárias e imunizações.');
   if(next.type==='Receita simples'){
    if(!filled(next.clinicalIndication)||!Array.isArray(next.medicines)||next.medicines.length<1||next.medicines.length>20||next.medicines.some((item:Record<string,unknown>)=>['name','concentration','form','dose','route','frequency','duration','quantity'].some(key=>!filled(item?.[key]))))throw new AppError('Complete the clinical indication and every prescription field.');
    if(next.foodProducing==='Sim'&&!filled(next.withdrawalPeriod))throw new AppError('Enter the withdrawal period, including zero days where applicable.');
    if(!['Não','Sim'].includes(next.foodProducing)||!['Não','Sim'].includes(next.cascadeUse)||!['Não se aplica','Tratamento','Profilaxia','Metafilaxia'].includes(next.antimicrobialUse)||!/^\d{1,2}$/.test(String(next.repeatCount||'0')))throw new AppError('Invalid regulatory prescription details.');
   }
   if(next.type==='Solicitação de exames'&&['exams','clinicalIndication','sample'].some(key=>!filled(next[key])))throw new AppError('Complete exames, indicação clínica e amostra ou modalidade.');
   next={...next,country,documentLocale:profile.locale,legalAuthority:profile.authority,patient:{id:pet.id,name:pet.name,species:pet.species,breed:pet.breed,sex:pet.sex,birth:pet.birth,color:pet.color,microchip:pet.microchip,tutorId:pet.tutorId},guardian:{name:guardian.name,cpf:guardian.cpf,taxId:guardian.taxId,address:guardian.address,phone:guardian.phone,email:guardian.email},issuer:{name:veterinarian.name,crmv:veterinarian.crmv,professionalRegistration,email:veterinarian.email,phone:clinic.phone,address:branch?.address||clinic.address},establishment:{name:clinic.name,country,cnpj:clinic.cnpj,registrationNumber:clinic.registrationNumber,crmv:clinic.crmv,address:branch?.address||clinic.address,phone:clinic.phone,email:clinic.email,logo:clinic.logo},verification:crypto.randomUUID(),status:'Preparado para assinatura'};
  }
 if(kind==='transactions'&&(!Number.isFinite(Number(next.amount))||Number(next.amount)<0||!['Receita','Despesa'].includes(next.type)||!['Pago','Pendente','Cancelado'].includes(next.status)))throw new AppError('Informe valor, tipo e status válidos.');
 if(kind==='vaccines'&&!previous){const item=d.inventory.find(x=>x.id===next.inventoryId);if(!item||item.category!=='Vacinas'||recordUnit(d,'inventory',item)!==next.unit)throw new AppError('Selecione um lote de vacina desta unidade.');if(item.expiry<next.date)throw new AppError('Este lote está vencido na data da aplicação.');if(item.quantity<1)throw new AppError('Este lote está sem estoque.');if(!next.date||!next.next||next.next<=next.date)throw new AppError('A próxima dose deve ser posterior à aplicação.');item.quantity-=1;next={...next,name:item.name,batch:item.batch,expiry:item.expiry,manufacturer:item.manufacturer};d.movements.push({id:crypto.randomUUID(),itemId:item.id,date:TODAY,quantity:-1,reason:'Vacinação',petId:next.petId,professional:next.professional,unit:next.unit});}
 if(kind==='vaccines'&&previous)throw new AppError('Uma aplicação registrada é imutável.');
 if(action==='stock'){const item=d.inventory.find(x=>x.id===record.itemId);const delta=Number(record.quantity);if(!item||recordUnit(d,'inventory',item)!==next.unit||!Number.isFinite(delta)||delta===0||item.quantity+delta<0)throw new AppError('Movimentação inválida, lote de outra unidade ou saldo insuficiente.');if(delta<0&&['Medicamentos','Vacinas'].includes(item.category)&&item.expiry<TODAY)throw new AppError('Não é possível utilizar um lote vencido.');item.quantity+=delta;next={...next,date:TODAY};}
 if(kind==='inventory'){if(Number(next.quantity)<0||!Number.isFinite(Number(next.quantity)))throw new AppError('Quantidade inválida.');if(previous&&Number(next.quantity)!==Number(previous.quantity))throw new AppError('Use a opção Movimentar para alterar o saldo.');}
 if(kind==='inventory'){
  if(!['Oculto','Publicado'].includes(String(next.saleVisibility||'Oculto')))throw new AppError('Escolha se o produto aparece na loja.');
  if(next.saleVisibility==='Publicado'&&(next.category!=='Produtos'||next.archived===true||!Number.isFinite(Number(next.price))||Number(next.price)<=0))throw new AppError('Somente produtos ativos com preço válido podem ser publicados.');
  if(next.saleVisibility==='Publicado'&&!currencyForCountry(d.settings[0].country||''))throw new AppError('Configure o país da empresa antes de publicar preços no aplicativo.');
  if(!['Todos','Cães','Gatos'].includes(String(next.petType||'Todos'))||String(next.saleDescription||'').length>600)throw new AppError('Detalhes do catálogo inválidos.');
 }
 if(kind==='shopOrders'){
  if(!previous)throw new AppError('Pedidos só podem ser criados pelo aplicativo.',403);
  const statuses=['Novo','Em preparo','Pronto para retirada','Saiu para entrega','Concluído','Cancelado'];
  if(!statuses.includes(record.status)||Object.keys(record).some(key=>!['id','status','unit'].includes(key)))throw new AppError('Só é possível alterar o status do pedido.');
  if(['Concluído','Cancelado'].includes(previous.status))throw new AppError('Este pedido já foi encerrado.',409);
  if(record.status==='Pronto para retirada'&&previous.fulfillment!=='pickup'||record.status==='Saiu para entrega'&&previous.fulfillment!=='delivery')throw new AppError('Status incompatível com a forma de retirada.');
  if(record.status==='Cancelado')for(const line of previous.items||[]){const item=d.inventory.find(i=>i.id===line.productId&&recordUnit(d,'inventory',i)===previous.unit);if(item){item.quantity+=Number(line.quantity);d.movements.push({id:crypto.randomUUID(),itemId:item.id,date:new Date().toISOString().slice(0,10),quantity:Number(line.quantity),reason:'Cancelamento do pedido '+id,unit:previous.unit})}}
  next={...previous,status:record.status,updatedAt:new Date().toISOString()};
 }
 if(kind==='team'&&!roles.includes(next.role))throw new AppError('Perfil inválido.');
 if(kind==='team'){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(next.email||'')))throw new AppError('Informe um e-mail de acesso válido.');
  if(d.team.some(t=>t.id!==id&&String(t.email||'').toLowerCase()===next.email.toLowerCase()))throw new AppError('Este e-mail já está cadastrado na equipe.');
  if(next.role==='Tutor'&&!d.tutors.some(t=>t.id===next.tutorId))throw new AppError('Vincule o acesso do tutor ao seu cadastro.');
 }
 if(kind==='settings'){
  if(id!=='brand')throw new AppError('Configuração de empresa inválida.');
  if(!String(next.name||'').trim()||!/^#[\da-f]{6}$/i.test(String(next.color||'')))throw new AppError('Informe o nome e uma cor válida para a marca.');
  if(next.setupCompleted!==undefined&&typeof next.setupCompleted!=='boolean')throw new AppError('Configuração inicial inválida.');
  if(next.establishmentType!==undefined&&!['Clínica veterinária','Pet shop','Banho e tosa','Outro'].includes(next.establishmentType))throw new AppError('Tipo de estabelecimento inválido.');
  if(next.panelLanguage!==undefined&&!['en','pt','pt-BR','pt-PT'].includes(next.panelLanguage))throw new AppError('Selecione um idioma válido para o painel.');
  if(!isCountry(next.country||'BR')||String(next.area||'').length>80||String(next.registrationNumber||'').length>80)throw new AppError('Selecione um país e uma região válidos.');
  if(!countryZones(next.country||'BR').includes(next.timeZone||'America/Sao_Paulo'))next.timeZone=countryZones(next.country||'BR')[0];
  if((next.country||'BR')!=='BR')next.cnpj='';
  if((next.country||'BR')==='BR'&&next.cnpj&&String(next.cnpj).replace(/\D/g,'').length!==14)throw new AppError('O CNPJ deve ter 14 dígitos.');
  for(const field of ['name','subtitle','address','phone','email','instagram','facebook','website','whatsapp'])if(String(next[field]||'').length>250)throw new AppError('Campo comercial muito longo.');
  for(const field of ['instagram','facebook','website'])if(next[field]&&!/^https:\/\/[^\s/]+/i.test(String(next[field])))throw new AppError('Use um endereço https válido em '+field+'.');
  if(next.mobileBooking!==undefined&&typeof next.mobileBooking!=='boolean')throw new AppError('Configuração de reservas inválida.');
  if(next.mobileDirectory!==undefined&&typeof next.mobileDirectory!=='boolean')throw new AppError('Configuração de busca inválida.');
  if(next.shopPickupEnabled!==undefined&&typeof next.shopPickupEnabled!=='boolean'||next.shopDeliveryEnabled!==undefined&&typeof next.shopDeliveryEnabled!=='boolean'||!Number.isFinite(Number(next.shopDeliveryFee||0))||Number(next.shopDeliveryFee||0)<0||Number(next.shopDeliveryFee||0)>10000||String(next.shopDeliveryArea||'').length>200)throw new AppError('Configuração da loja inválida.');
  if(next.mobileDays!==undefined&&(!Array.isArray(next.mobileDays)||new Set(next.mobileDays).size!==next.mobileDays.length||next.mobileDays.some((day:unknown)=>!Number.isInteger(day)||Number(day)<0||Number(day)>6)))throw new AppError('Dias de atendimento inválidos.');
  if(next.mobileBooking&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(next.mobileOpen||'')||!/^([01]\d|2[0-3]):[0-5]\d$/.test(next.mobileClose||'')||next.mobileOpen>=next.mobileClose))throw new AppError('Informe um horário de abertura anterior ao encerramento.');
 }
 if(kind==='blocks'&&(!next.date||!next.time||!next.end||next.end<=next.time))throw new AppError('Informe um intervalo de bloqueio válido.');
 if(kind==='coupons'&&(!next.code||Number(next.discount)<0||Number(next.discount)>100))throw new AppError('Informe um código e um desconto entre 0 e 100%.');
 d[kind]=previous?d[kind].map(x=>x.id===id?next:x):[next,...d[kind]];
 if(kind==='weights'&&pet)pet.weight=Number(next.weight);
 d.audit.unshift({id:crypto.randomUUID(),at:new Date().toISOString(),actor:ctx.user.displayName,action:previous?'Atualização':'Criação',kind,recordId:id,before:previous||null,after:next,unit:next.unit});
 const payload=JSON.stringify(d);if(new TextEncoder().encode(payload).length>750000)throw new AppError('Limite de armazenamento da demonstração atingido. Exporte os registros antes de ampliar o uso.',413);
 const statements=[ctx.db.prepare('UPDATE tenants SET payload=?,name=?,revision=revision+1 WHERE id=? AND revision=?').bind(payload,d.settings[0].name,ctx.tenant.id,body.revision)];
 const result=await ctx.db.batch(statements);if(result[0].meta.changes!==1)throw new AppError('Atualização concorrente. Recarregue antes de salvar.',409);
 if(kind==='pets')await reconcileTutorPetPhotos(ctx.db,ctx.tenant.id,next.tutorId,d.pets);
 if(kind==='team'&&next.email){const membershipId=ctx.tenant.id+':'+next.id;if(next.active===false)await ctx.db.prepare('DELETE FROM memberships WHERE id=? AND tenant_id=?').bind(membershipId,ctx.tenant.id).run();else await ctx.db.prepare('INSERT INTO memberships (id,tenant_id,email,role,tutor_id) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET email=excluded.email,role=excluded.role,tutor_id=excluded.tutor_id').bind(membershipId,ctx.tenant.id,next.email.toLowerCase(),next.role,next.tutorId||null).run();}
 const notificationPet=['appointments','vaccines'].includes(kind)?d.pets.find(p=>p.id===next.petId):null;
 if(notificationPet)await sendCarePush(ctx.tenant.id,notificationPet.tutorId).catch(()=>{});
 return {savedId:id};
}
