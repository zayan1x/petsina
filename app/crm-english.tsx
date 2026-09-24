'use client';
import {useEffect} from 'react';
import {useClinic} from '@/lib/vet-context';

// The CRM stores operational values in their original form. This layer translates
// only interface copy in the rendered panel, so records, API values and audits stay intact.
const rows=`
Loja no app|Shop in the app
Escolha os produtos à venda e acompanhe os pedidos de cada unidade.|Choose products for sale and track orders by location.
Adicionar produto|Add product
Produtos para encomenda|Products available to order
Apenas itens publicados, em estoque e dentro da validade aparecem no aplicativo.|Only published, in-stock products within their expiry date appear in the app.
Unidade|Location
Preço / estoque|Price / stock
No app|In the app
Ações|Actions
Editar|Edit
Remover|Remove
Restaurar|Restore
Arquivado|Archived
Publicado|Published
Oculto|Hidden
Pedidos do aplicativo|App orders
Pedidos reservam o estoque imediatamente. O pagamento é combinado diretamente com a loja.|Orders reserve stock immediately. Payment is arranged directly with the store.
Recebido|Received
Cliente / unidade|Customer / location
Itens|Items
Entrega|Fulfillment
Total / status|Total / status
Retirada|Pickup
Na loja|In store
Preparar|Prepare
Pronto|Ready
Saiu para entrega|Out for delivery
Concluir|Complete
Cancelar|Cancel
Cancelado|Cancelled
Concluído|Completed
Em preparo|Preparing
Pronto para retirada|Ready for pickup
Selecione uma unidade no topo do painel antes de editar produtos ou pedidos. Cada pedido pertence a uma única unidade.|Select a location at the top of the panel before editing products or orders. Each order belongs to one location.
Catálogo do app|App catalog
Não vender no app|Do not sell in the app
Publicado para encomenda|Available to order
Indicado para|For pets
Descrição no catálogo|Catalog description
Todos|All
Cães|Dogs
Gatos|Cats
Pedidos da loja|Shop orders
Publique produtos na aba Estoque. O cliente pode encomendar sem pagar no app; a equipe confirma e acompanha o pedido no painel.|Publish products under Inventory. Customers can order without paying in the app; staff confirm and track orders in the panel.
Permitir retirada na loja|Allow in-store pickup
Oferecer entrega|Offer delivery
Taxa de entrega|Delivery fee
Área atendida (opcional)|Delivery area (optional)
Salvar configurações do app|Save app settings
PRINCIPAL|MAIN
CUIDADO ANIMAL|ANIMAL CARE
GESTÃO|MANAGEMENT
EMPRESA|BUSINESS
PLATAFORMA|PLATFORM
Visão geral|Overview
Agenda|Schedule
Tutores e pets|Clients and pets
Histórias, vínculos e informações sempre por perto.|Stories, relationships and care information close at hand.
Buscar por pet, raça ou tutor...|Search by pet, breed or client...
Todas as espécies|All species
Ver perfil completo|View full profile
Atendimentos|Appointments
Vacinas|Vaccines
Internação|Hospitalization
Banho e tosa|Grooming
Estoque|Inventory
Financeiro|Finance
Documentos|Documents
Relatórios|Reports
Portal do tutor|Client portal
Configurações|Settings
Esses dados aparecem na plataforma e nos documentos da sua empresa.|These details appear on the platform and your business documents.
Exibir “Tecnologia SINA” no rodapé|Show “Technology by SINA” in the footer
Plano e assinatura|Plan and subscription
Administração SINA|SINA administration
Todas as unidades|All locations
Minha clínica|My clinic
Buscar na clínica...|Search the clinic...
Notificações|Notifications
Ativar modo claro|Enable light mode
Ativar modo escuro|Enable dark mode
Modo claro|Light mode
Modo escuro|Dark mode
Conta conectada|Connected account
Ambiente demonstrativo|Demo environment
Visualizar como|View as
Personalizar minha clínica|Customize my clinic
Sair da conta|Sign out
Entrar para salvar|Sign in to save
Você está explorando uma clínica demonstrativa.|You are exploring a demo clinic.
Voltar ao administrador|Return to administrator
Módulo restrito|Restricted module
Seu perfil não tem acesso a esta área.|Your profile does not have access to this area.
Voltar|Back
Mais cuidado com o plano Clínico|More care with the Clinical plan
Este módulo faz parte dos recursos clínicos da plataforma.|This module is part of the platform’s clinical features.
Conhecer o plano Clínico|Explore the Clinical plan
Carregando dados...|Loading data...
Dados sincronizados com o PetSINA|Data synced with PetSINA
Ambiente demonstrativo · dados fictícios|Demo environment · sample data
Feito para cuidar. Desenvolvido pela|Made for care. Developed by
Tentar novamente|Try again
SUA CLÍNICA, EM SINTONIA|YOUR CLINIC, IN SYNC
Um bom dia começa por aqui|A good day starts here
Veja o que acontece hoje na sua clínica.|See what is happening in your clinic today.
Novo agendamento|New appointment
Visão geral da operação|Operations overview
Hoje|Today
Últimos 7 dias|Last 7 days
Este mês|This month
Período financeiro|Financial period
Agendamentos hoje|Appointments today
Pets em atendimento|Pets in care
Pets internados|Hospitalized pets
Faturamento recebido|Revenue received
Cuidado acontecendo agora|Care happening now
Acompanhamento contínuo|Continuous monitoring
Visão financeira|Financial overview
Receitas recebidas no período|Revenue received in this period
Ver financeiro|View finance
Receitas recebidas|Revenue received
Serviços agendados|Scheduled services
Distribuição da agenda|Schedule distribution
agendamentos|appointments
Agenda do dia|Today’s schedule
Horário|Time
Pet / Tutor|Pet / Client
Serviço|Service
Status|Status
Nenhum agendamento para este dia.|No appointments for this day.
Abrir agenda completa|Open full schedule
Precisa da sua atenção|Needs your attention
Confira os itens para reposição|Review items to restock
Acompanhe as próximas doses|Track upcoming doses
Pagamentos aguardando baixa|Payments awaiting settlement
MENOS CLIQUES, MAIS CUIDADO|FEWER CLICKS, MORE CARE
O próximo cuidado|The next care
começa com um cadastro.|starts with a record.
Cadastrar pet|Add pet
GESTÃO CONECTADA|CONNECTED MANAGEMENT
Cada horário organizado. Cada pet bem cuidado.|Every time slot organized. Every pet well cared for.
Bloquear uma data|Block dates
Agendamentos pelo aplicativo|Appointments from the app
Ver próximo do app|View next app booking
Visualização|View
Todos os agendamentos|All appointments
Dia|Day
Semana|Week
Mês|Month
Profissional|Professional
Todos os profissionais|All professionals
Todos os serviços|All services
Buscar pet|Search pet
Serviço / Profissional|Service / Professional
Ações|Actions
Ver detalhes|View details
Atender|Start care
Horários bloqueados:|Blocked times:
Agenda e horários de atendimento|Schedule and business hours
Ajustar horários|Adjust hours
Disponibilidade por unidade|Availability by location
Dias de atendimento|Business days
Abre às|Opens at
Fecha às|Closes at
Permitir reservas pelo PetSINA|Allow PetSINA bookings
Salvar disponibilidade|Save availability
Tutores cadastrados|Registered clients
Pets acompanhados|Registered pets
Novo tutor|New client
Nome completo|Full name
Telefone|Phone
E-mail|Email
Endereço|Address
Editar responsável|Edit client
Editar pet|Edit pet
Perfil do pet|Pet profile
Histórico e carteirinha|History and health card
Prontuários e consultas|Medical records and consultations
Novo atendimento|New appointment
Iniciar atendimento|Start appointment
Finalizar atendimento|Complete appointment
Motivo da consulta|Reason for visit
Histórico do paciente|Patient history
Diagnóstico|Diagnosis
Conduta clínica e tratamento|Clinical assessment and treatment
Peso atual|Current weight
Temperatura (°C)|Temperature (°C)
Prescrição|Prescription
Registro finalizado e preservado no histórico.|Record completed and preserved in history.
Carteirinhas de vacinação|Vaccination records
Proteção em dia, da aplicação ao próximo reforço.|Protection from the first dose to the next booster.
Doses registradas|Recorded doses
Reforços em até 30 dias|Boosters due within 30 days
Doses em estoque|Doses in stock
Pets imunizados|Immunized pets
Buscar pet ou vacina|Search pet or vaccine
Vacina / lote|Vaccine / batch
Aplicação|Administered
Próxima dose|Next dose
Ao registrar uma aplicação, a dose é descontada do lote selecionado. Os próximos reforços aparecem na central de notificações.|Recording a vaccination deducts one dose from the selected batch. Upcoming boosters appear in notifications.
Registrar aplicação|Record vaccination
Próxima dose|Next dose
Aplicada em|Administered on
Lote|Batch
Nova internação|New hospitalization
Pacientes internados|Hospitalized patients
Evolução e parâmetros vitais|Progress and vital signs
Registrar evolução|Record progress
Alta realizada|Discharged
Uma visão compartilhada de cada etapa do cuidado.|A shared view of every stage of care.
Aguardando internação|Awaiting admission
Em observação|Under observation
Internado|Hospitalized
Alta prevista|Planned discharge
Nenhum paciente nesta etapa|No patients at this stage
Entrada|Admitted
Ficha de evolução|Progress notes
Mover internação|Move hospitalization
Banho e tosa organizado|Organized grooming
Agendar serviço|Schedule service
Antes do banho e tosa|Before grooming
Depois do banho e tosa|After grooming
Produtos e lotes|Products and batches
O item certo, na quantidade certa, dentro da validade.|The right item, in the right quantity, before expiry.
Movimentar|Move stock
Itens cadastrados|Registered items
Buscar produto ou lote...|Search product or batch...
Altere os filtros ou adicione um novo registro.|Change the filters or add a new record.
Nenhum registro encontrado.|No records found.
Controle de estoque|Inventory control
Cadastrar item|Add item
Movimentar estoque|Move inventory
Estoque baixo|Low stock
Filtrar estoque|Filter inventory
Vencimento em até 30 dias|Expires within 30 days
Valor em estoque|Inventory value
Todos os itens|All items
Próximos do vencimento|Expiring soon
Buscar produto ou lote...|Search product or batch...
Produto|Product
Lote / validade|Batch / expiry
Quantidade|Quantity
Preço de venda|Sale price
Detalhes|Details
Movimentações|Movements
Histórico de movimentações|Movement history
Clareza para acompanhar a saúde do seu negócio.|Clear insight into your business health.
Exportar|Export
Novo lançamento|New entry
Mês financeiro|Financial month
Valores apurados dos lançamentos cadastrados|Values calculated from registered entries
Receitas recebidas|Revenue received
Despesas pagas|Expenses paid
A receber|Receivables
Saldo realizado|Realized balance
Lançamentos|Entries
Buscar lançamento|Search entries
Descrição|Description
Vencimento|Due date
Valor|Amount
Editar|Edit
Dar baixa|Mark as paid
Prepare receitas, atestados e pedidos de exame com os dados clínicos completos.|Prepare prescriptions, certificates and exam requests with complete clinical data.
Novo documento|New document
Receita simples|Standard prescription
Atestado veterinário|Veterinary certificate
Solicitação de exames|Exam request
Documentos preparados para assinatura|Documents ready for signature
Documento|Document
Paciente|Patient
Data|Date
Situação|Status
Visualizar / imprimir|View / print
Transforme os registros da clínica em decisões.|Turn clinic records into decisions.
Faturamento por serviço|Revenue by service
Faturamento por profissional|Revenue by professional
Categoria|Category
Total recebido|Total received
Cadastros da clínica|Clinic records
pets cadastrados|registered pets
tutores cadastrados|registered clients
consultas registradas|registered consultations
Exportar cadastro de pets|Export pet records
Auditoria|Audit
Cada alteração identificada e registrada|Every change identified and recorded
Ver histórico completo|View full history
Próximos cuidados|Upcoming care
Documentos dos seus pets|Your pets’ documents
Falar com a clínica|Contact the clinic
Sua marca. Sua equipe. Seu jeito de cuidar.|Your brand. Your team. Your way of caring.
Marca e empresa|Brand and business
Identidade da plataforma|Platform identity
Personalize a experiência dos seus clientes|Customize your clients’ experience
Personalizar|Customize
Cor principal|Primary color
Domínio desejado|Preferred domain
Não configurado|Not configured
Identidade SINA no rodapé|SINA identity in footer
Visível|Visible
Oculta|Hidden
Dados comerciais|Business details
Nome da empresa|Business name
Tipo|Type
País / região|Country / region
Fuso horário|Time zone
Registro comercial / fiscal|Business / tax registration
Plano|Plan
Equipe e permissões|Team and permissions
Profissionais e acessos|Professionals and access
Adicionar profissional|Add professional
Perfil|Role
Editar permissões|Edit permissions
Unidades|Locations
Unidades da empresa|Business locations
Nova unidade|New location
Acesso da equipe|Team access
Integrações|Integrations
Outros canais e serviços|Other channels and services
Pagamentos|Payments
Assinatura digital|Digital signature
Domínio personalizado|Custom domain
Não conectado|Not connected
Sua assinatura|Your subscription
Acompanhe o plano escolhido e, quando a cobrança estiver disponível, gerencie seus pagamentos aqui.|Track your selected plan and manage payments here when billing becomes available.
PLANO SELECIONADO|SELECTED PLAN
Nenhum plano selecionado|No plan selected
Status da cobrança|Billing status
Integração pendente|Integration pending
Próxima cobrança|Next billing date
A definir|To be defined
Forma de pagamento|Payment method
Não cadastrada|Not registered
Conheça os planos|Explore plans
Plano selecionado|Selected plan
Escolher plano|Choose plan
Configuração da empresa|Business setup
PRIMEIRO ACESSO|FIRST ACCESS
PERSONALIZAR EXPERIÊNCIA|CUSTOMIZE EXPERIENCE
Seu espaço,|Your space,
do seu jeito.|your way.
O seu espaço|Your business
Onde encontrar você|Where to find you
Sua agenda|Your schedule
A sua marca|Your brand
Seu plano|Your plan
Nome do estabelecimento|Business name
Que tipo de estabelecimento é o seu?|What type of business do you run?
Descrição curta|Short description
País de atendimento *|Service country *
País de atendimento|Service country
Idioma do painel|Panel language
Português (Brasil)|Portuguese (Brazil)
Português (Portugal)|Portuguese (Portugal)
Moeda|Currency
O país desta clínica ainda não foi definido. Confirme a região para mostrar o idioma e a moeda corretos.|This clinic's country is not set yet. Confirm the region to display the correct language and currency.
Definir região|Set region
Configure o país|Set the country
Escolha o país da clínica|Choose the clinic's country
Sugerir país e região pela localização|Suggest country and region from location
A localizar...|Locating...
Ao continuar, o navegador pedirá acesso à localização. As coordenadas serão enviadas à BigDataCloud para sugerir a região; só país e região são salvos após a sua confirmação. Pode escolher manualmente.|Your browser will ask for location access. Coordinates are sent to BigDataCloud to suggest a region; only the country and region are saved after you confirm. You can choose manually.
O navegador pedirá acesso à localização. As coordenadas vão à BigDataCloud para sugerir a região; só país e região serão salvos após confirmar. Também pode escolher manualmente.|Your browser will ask for location access. Coordinates are sent to BigDataCloud to suggest a region; only the country and region are saved after confirmation. You can also choose manually.
Permissão de localização negada. Escolha o país e a região manualmente.|Location access was denied. Choose the country and region manually.
Não foi possível identificar a localização.|Could not detect the location.
Não foi possível identificar a região. Escolha o país manualmente.|Could not detect the region. Choose the country manually.
Esta região não está na lista de países atendidos. Escolha o país manualmente.|This region is not in the supported country list. Choose the country manually.
Este navegador não oferece localização. Escolha o país manualmente.|This browser does not offer location access. Choose the country manually.
Estado, província ou região|State, province or region
Fuso horário da unidade *|Location time zone *
Nome da primeira unidade|First location name
Endereço completo|Full address
E-mail comercial|Business email
Em quais dias vocês atendem?|Which days are you open?
Permitir agendamentos no aplicativo|Allow bookings in the app
Primeiro profissional|First professional
E-mail profissional|Professional email
Área desse profissional|Professional area
Logotipo|Logo
Trocar imagem|Change image
Enviar imagem|Upload image
Aparecer na busca do app PetSINA|Appear in PetSINA app search
Preço regional em breve|Regional pricing coming soon
Concluir configuração|Complete setup
Continuar|Continue
Cancelar|Cancel
Salvar alterações|Save changes
Crie sua clínica no PetSINA.|Create your clinic on PetSINA.
Bem-vindo de volta.|Welcome back.
GESTÃO FEITA PARA CUIDAR|MANAGEMENT BUILT FOR CARE
COMECE SUA OPERAÇÃO|START YOUR BUSINESS
Código de acesso|Access code
ou crie com e-mail|or create with email
ou entre com e-mail|or sign in with email
Crie uma senha|Create a password
Sua senha|Your password
Criar minha clínica|Create my clinic
Entrar no painel|Sign in to dashboard
Esqueci minha senha|Forgot my password
Primeiro acesso da equipe|First team access
Use o código enviado pela administração da clínica.|Use the code sent by clinic administration.
Cole seu código aqui|Paste your code here
Usar código de acesso|Use access code
Já administra uma clínica?|Already manage a clinic?
Sua clínica ainda não está no PetSINA?|Is your clinic new to PetSINA?
Entrar na minha conta|Sign in to my account
Criar conta da clínica|Create clinic account
Seu acesso fica salvo com segurança por 7 dias.|Your access is securely saved for 7 days.
Selecione um país|Select a country
Estado, província ou região (opcional)|State, province or region (optional)
Unidade|Location
Conte com a gente|We are here to help
Central de ajuda|Help center
Tecnologia|Technology
Administrador|Administrator
Recepcionista|Receptionist
Veterinário|Veterinarian
Estoquista|Inventory manager
Tutor|Client
CLÍNICA & PET SHOP|VETERINARY CLINIC & PET SHOP
Clínica veterinária|Veterinary clinic
Pet shop|Pet shop
Clínico|Clinical
Essencial|Essential
Cuidado completo para sua clínica veterinária|Complete care for your veterinary clinic
A operação do seu pet shop em um só lugar|Your pet shop operation in one place
Agenda integrada|Integrated schedule
Estoque básico|Basic inventory
Tudo do Essencial|Everything in Essential
Prontuário eletrônico|Electronic medical records
Receitas e documentos|Prescriptions and documents
Vacinas e carteirinha|Vaccines and health card
Histórico de peso|Weight history
CUIDADO COMPLETO|COMPLETE CARE
/mês|/month
/mês · valor de referência|/month · reference price
Esta é uma prévia do controle de assinatura. A integração com o Stripe será feita depois; nenhuma cobrança ou pagamento está ativo agora.|This is a subscription management preview. Stripe integration will be added later; no billing or payments are active yet.
Agendado|Scheduled
Confirmado|Confirmed
Em atendimento|In progress
Concluído|Completed
Cancelado|Canceled
Faltou|No-show
Pendente|Pending
Pago|Paid
Ativa|Active
Bloqueada|Blocked
Estável|Stable
Atenção|Attention
Crítico|Critical
Receita|Income
Despesa|Expense
Consulta veterinária|Veterinary consultation
Retorno|Follow-up
Vacinação|Vaccination
Exame|Exam
Banho|Bath
Tosa|Grooming trim
Canina|Dog
Felina|Cat
Outra|Other
Macho|Male
Fêmea|Female
Sim|Yes
Não|No
Não informado|Not provided
Não informado|Not provided
Nenhuma conhecida|None known
Nome|Name
Salvando...|Saving...
Aguarde...|Please wait...
Entrando...|Signing in...
O domínio personalizado requer configuração de DNS e hospedagem externa ao demonstrador.|The custom domain requires DNS configuration and external hosting.
Agendamento|Appointment
Cadastro do pet|Pet record
Cadastro do tutor|Client record
Produto e lote|Product and batch
Movimentar estoque|Move inventory
Registrar aplicação|Record vaccination
Lançamento financeiro|Financial entry
Identidade da empresa|Business identity
Profissional e permissões|Professional and permissions
Configurar plano|Configure plan
Chamado de suporte|Support ticket
Cupom comercial|Commercial coupon
Nome do pet|Pet name
Espécie|Species
Raça|Breed
Sexo|Sex
Nascimento|Birth date
Peso (kg)|Weight (kg)
Porte|Size
Pelagem|Coat
Castrado|Neutered
Alergias|Allergies
Condições preexistentes|Pre-existing conditions
Medicamentos contínuos|Continuous medications
Comportamento|Behavior
Microchip|Microchip
Foto do pet|Pet photo
Tutor responsável|Responsible client
CPF do responsável|Client national ID
Observações|Notes
Nome do produto|Product name
Categoria|Category
Quantidade atual|Current quantity
Estoque mínimo|Minimum stock
Custo unitário (R$)|Unit cost
Preço de venda (R$)|Sale price
Número do lote|Batch number
Fabricação|Manufacturing date
Validade|Expiry date
Fabricante|Manufacturer
Local de armazenamento|Storage location
Motivo da movimentação|Movement reason
Quantidade (negativa para saída)|Quantity (negative for outbound)
Vacina e lote|Vaccine and batch
Data da aplicação|Administration date
Data de retorno|Return date
CRMV do veterinário|Veterinary license
Valor bruto (R$)|Gross amount
Desconto (R$)|Discount
Parcelas|Installments
Baia ou gaiola|Kennel or cage
Motivo da internação|Hospitalization reason
Status clínico|Clinical status
Etapa|Stage
Data e hora de entrada|Admission date and time
Previsão de alta|Expected discharge
Medicações prescritas|Prescribed medications
Procedimentos pendentes|Pending procedures
Orientações de acompanhamento|Follow-up instructions
Tipo de estabelecimento|Business type
Registro profissional (se houver)|Professional registration (if applicable)
Facebook (https://)|Facebook (https://)
Instagram (https://)|Instagram (https://)
Site (https://)|Website (https://)
Nome da unidade|Location name
Contato|Contact
Tipo de documento|Document type
Data de emissão|Issue date
Médico-veterinário responsável|Responsible veterinarian
Nome do profissional para identificação|Professional name for identification
Conteúdo do documento|Document content
Preparar documento|Prepare document
Salvar rascunho|Save draft
Documento para assinatura|Document for signature
Imprimir para assinar|Print for signature
Informações clínicas|Clinical information
Identificação do paciente e do responsável|Patient and responsible person identification
Achados do exame clínico|Clinical examination findings
Estado de saúde constatado|Observed health status
Finalidade do atestado|Certificate purpose
Validade declarada|Declared validity
Exames solicitados|Requested exams
Indicação clínica|Clinical indication
Amostra, material ou modalidade|Sample, material or modality
Preparo e condições de coleta|Preparation and collection conditions
Informações clínicas ao laboratório|Clinical information for the laboratory
Orientações ao tutor|Instructions for the client
Instruções adicionais|Additional instructions
Dose por administração|Dose per administration
Via de administração|Route of administration
Frequência|Frequency
Duração do tratamento|Treatment duration
Quantidade total a dispensar|Total quantity to dispense
Uso contínuo|Continuous use
Adicionar medicamento|Add medication
Gerar documento|Generate document
Visualizar documento|View document
Imprimir|Print
Nova evolução|New progress note
Descreva a evolução|Describe progress
Frequência cardíaca (bpm)|Heart rate (bpm)
Frequência respiratória (rpm)|Respiratory rate (rpm)
Alimentação e hidratação|Food and hydration
Observações comportamentais|Behavior notes
Data do banho e tosa|Grooming date
Adicionais e preferências|Add-ons and preferences
Foto antes|Before photo
Foto depois|After photo
Imagem anexada · trocar|Image attached · change
Arquivo anexado|File attached
JPG, PNG ou WebP · até 1 MB na hospedagem gratuita|JPG, PNG or WebP · up to 1 MB on free hosting
Nenhum registro encontrado.|No records found.
Nenhum atendimento registrado.|No appointments recorded.
Nenhum documento emitido.|No documents issued.
Nenhuma vacina registrada.|No vaccinations recorded.
Nenhum pet encontrado.|No pets found.
Nenhum resultado encontrado.|No results found.
Altere os filtros ou adicione um novo registro.|Change the filters or add a new record.
Tudo em dia. Nenhuma pendência no momento.|Everything is up to date. No pending items.
Salvar|Save
Confirmar|Confirm
Remover|Remove
Atualizar|Update
Abrir|Open
Buscar|Search
Limpar busca|Clear search
Informações|Information
Criada em|Created on
Último uso|Last used
Validade da chave|Key expiry
Revogar chave|Revoke key
Copiar chave|Copy key
Código copiado|Code copied
Chaves de integração|Integration keys
Nova integração|New integration
Criar chave de consulta|Create read-only key
Nome da integração|Integration name
Dados que o sistema pode consultar|Data the system can read
Endereço da API|API endpoint
Documentação OpenAPI|OpenAPI documentation
Rotas disponíveis|Available routes
Como conectar|How to connect
Exemplo de consulta|Request example
Plano da empresa|Business plan
Preço mensal (R$)|Monthly price
Módulos|Modules
Novo plano|New plan
Empresas ativas|Active businesses
Empresas bloqueadas|Blocked businesses
Empresas na plataforma|Businesses on the platform
Cadastrar empresa|Register business
Acessar|Access
Bloquear|Block
Ativar|Activate
Chamados de suporte|Support tickets
Novo chamado|New support ticket
Assunto|Subject
Descreva sua solicitação|Describe your request
Cupons comerciais|Commercial coupons
Novo cupom|New coupon
Código do cupom|Coupon code
Desconto (%)|Discount (%)
`;

const pairs=rows.trim().split('\n').map(row=>{const at=row.indexOf('|');return [row.slice(0,at),row.slice(at+1)] as const});
const dictionary=new Map(pairs);
const reverseDictionary=new Map(pairs.map(([portuguese,english])=>[english,portuguese]));
const portugalTerms=new Map([
 ['Estoque','Stock'],['Estoque baixo','Stock baixo'],['Doses em estoque','Doses em stock'],['Valor em estoque','Valor em stock'],['Controle de estoque','Controlo de stock'],['Movimentar estoque','Movimentar stock'],['Filtrar estoque','Filtrar stock'],['Estoque mínimo','Stock mínimo'],
 ['Itens cadastrados','Artigos registados'],['Cadastrar item','Registar artigo'],['Produtos e lotes','Produtos e lotes'],['Controle de estoque','Controlo de stock'],['Nenhum registro encontrado.','Nenhum registo encontrado.'],['Altere os filtros ou adicione um novo registro.','Altere os filtros ou adicione um novo registo.'],
 ['Tutores e pets','Tutores e animais'],['Cadastrar pet','Registar animal'],['Tutores cadastrados','Tutores registados'],['Doses registradas','Doses registadas'],['Pets imunizados','Animais imunizados'],['Buscar pet ou vacina','Pesquisar animal ou vacina'],
 ['Buscar produto ou lote...','Pesquisar produto ou lote...'],['Uma visão compartilhada de cada etapa do cuidado.','Uma visão partilhada de cada etapa do cuidado.'],['Aguardando internação','A aguardar internamento'],['Em observação','Em observação'],['Internado','Internado'],['Nova internação','Novo internamento'],['Nenhum paciente nesta etapa','Nenhum paciente nesta etapa'],
 ['Configurações','Definições'],['Equipe e permissões','Equipa e permissões'],['Buscar na clínica...','Pesquisar na clínica...'],['Agendamentos','Marcações'],['Novo agendamento','Nova marcação'],['Todos os agendamentos','Todas as marcações'],
]);
const brazilTerms=new Map(Array.from(portugalTerms,([brazil,portugal])=>[portugal,brazil]));
const dynamic:[RegExp,(match:RegExpMatchArray)=>string][]=[
 [/^(\d+) confirmados para hoje$/,m=>`${m[1]} confirmed today`],
 [/^(\d+) produtos com estoque baixo$/,m=>`${m[1]} low-stock products`],
 [/^(\d+) vacinas? próximas? do reforço$/,m=>`${m[1]} vaccines due for a booster`],
 [/^(\d+) agendamentos$/,m=>`${m[1]} appointments`],
 [/^Catálogo \((\d+)\)$/,m=>`Catalog (${m[1]})`],
 [/^Pedidos \((\d+) novos?\)$/,m=>`Orders (${m[1]} new)`],
 [/^(\d+) pets cadastrados$/,m=>`${m[1]} registered pets`],
 [/^Tutores \((\d+)\)$/,m=>`Clients (${m[1]})`],
 [/^(\d+) agendamentos recebidos pelo aplicativo\.$/,m=>`${m[1]} appointments received from the app.`],
 [/^(\d+) agendamento recebido pelo aplicativo\.$/,m=>`${m[1]} appointment received from the app.`],
 [/^PASSO (\d+)$/,m=>`STEP ${m[1]}`],
 [/^(\d+) de 5$/,m=>`${m[1]} of 5`],
 [/^Prévia de perfil: (.+)\. Sua conta continua como administradora\.$/,m=>`Role preview: ${m[1]}. Your account remains an administrator.`],
 [/^Ver agendamento de (.+)$/,m=>`View ${m[1]}'s appointment`],
 [/^(.+) \| Gestão veterinária$/,m=>`${m[1]} | Veterinary management`],
];
type PanelLocale='en'|'pt-BR'|'pt-PT';
function translate(value:string,locale:PanelLocale){const leading=value.match(/^\s*/)?.[0]||'',trailing=value.match(/\s*$/)?.[0]||'',key=value.trim();if(!key)return value;const base=brazilTerms.get(key)||key;if(locale==='en'){const exact=dictionary.get(base);if(exact)return leading+exact+trailing;for(const [pattern,replace] of dynamic){const match=base.match(pattern);if(match)return leading+replace(match)+trailing}return value}const portuguese=reverseDictionary.get(base)||base;return leading+(locale==='pt-PT'?portugalTerms.get(portuguese)||portuguese:portuguese)+trailing}
function translateTree(root:Node,locale:PanelLocale){if(root.nodeType===Node.TEXT_NODE){const node=root as Text,nodeValue=node.nodeValue||'',next=translate(nodeValue,locale);if(next!==nodeValue)node.nodeValue=next;return}if(!(root instanceof Element))return;if(['SCRIPT','STYLE'].includes(root.tagName))return;for(const attribute of ['placeholder','aria-label','title']){const value=root.getAttribute(attribute);if(value){const next=translate(value,locale);if(next!==value)root.setAttribute(attribute,next)}}for(const child of Array.from(root.childNodes))translateTree(child,locale)}
export function CrmEnglish(){const {data}=useClinic();const brand=data.settings[0];const locale:PanelLocale=brand.panelLanguage==='pt-BR'?'pt-BR':brand.panelLanguage==='pt-PT'||brand.panelLanguage==='pt'?'pt-PT':brand.panelLanguage==='en'?'en':brand.country==='PT'?'pt-PT':brand.country==='BR'?'pt-BR':'en';useEffect(()=>{const previous=document.documentElement.lang;document.documentElement.lang=locale;translateTree(document.documentElement,locale);const observer=new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')translateTree(record.target,locale);else if(record.type==='attributes')translateTree(record.target,locale);else for(const node of Array.from(record.addedNodes))translateTree(node,locale)}});observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});return()=>{observer.disconnect();document.documentElement.lang=previous}},[locale]);return null}
