export type Locale='pt'|'en'|'es';
export const localeTags:Record<Locale,string>={pt:'pt-BR',en:'en-US',es:'es-ES'};
// Interface copy only. Names, clinical notes and user-entered values stay in their original language.
const rows=`
A carteirinha PetSINA reúne informações de cuidado. Registros feitos pelo tutor e registros das clínicas têm origens diferentes; este resumo não substitui documentos oficiais.|The PetSINA card brings care information together. Details added by the pet parent and records from clinics have different sources; this summary does not replace official documents.|La cartilla PetSINA reúne información de cuidados. Los datos añadidos por el tutor y los registros de las clínicas tienen orígenes distintos; este resumen no sustituye documentos oficiales.
Registro do estabelecimento|Establishment record|Registro del establecimiento
Documento do estabelecimento|Establishment document|Documento del establecimiento
Nenhuma empresa PetSINA encontrada. Tente outro nome ou use o código da clínica.|No PetSINA business found. Try another name or use the clinic code.|No se encontró ninguna empresa PetSINA. Prueba otro nombre o usa el código de la clínica.
Agendamento no PetSINA|Booking on PetSINA|Reserva en PetSINA
Google Maps|Google Maps|Google Maps
SUA CONTA PETSINA|YOUR PETSINA ACCOUNT|TU CUENTA PETSINA
Continuar com Google|Continue with Google|Continuar con Google
OU USE E-MAIL E SENHA|OR USE EMAIL AND PASSWORD|O USA CORREO Y CONTRASEÑA
Confirme seu e-mail|Verify your email|Confirma tu correo
O cuidado começa com você.|Care starts with you.|El cuidado empieza contigo.
Seus companheiros, seu espaço.|Your companions, your space.|Tus compañeros, tu espacio.
Enviamos um link de confirmação. Abra seu e-mail e depois volte para continuar.|We sent a verification link. Check your email, then return to continue.|Enviamos un enlace de confirmación. Revisa tu correo y vuelve para continuar.
O e-mail pode levar alguns minutos. Confira também as pastas Spam e Promoções.|The email may take a few minutes. Also check your Spam and Promotions folders.|El correo puede tardar unos minutos. Revisa también las carpetas Spam y Promociones.
Reenviar e-mail de confirmação|Resend verification email|Reenviar correo de confirmación
Enviamos um novo e-mail de confirmação.|We sent a new verification email.|Enviamos un nuevo correo de confirmación.
Entre na sua conta para conectar seus pets e os estabelecimentos que cuidam deles.|Sign in to connect your pets and the establishments that care for them.|Inicia sesión para conectar tus mascotas y los establecimientos que las cuidan.
Crie sua conta para reunir seus pets e conectar os lugares que cuidam deles.|Create your account to bring your pets together and connect the places that care for them.|Crea tu cuenta para reunir a tus mascotas y conectar los lugares que las cuidan.
Use pelo menos 8 caracteres.|Use at least 8 characters.|Usa al menos 8 caracteres.
Mostrar senha|Show password|Mostrar contraseña
Ocultar senha|Hide password|Ocultar contraseña
Já confirmei meu e-mail|I've verified my email|Ya confirmé mi correo
Usar outra conta|Use another account|Usar otra cuenta
Excluir esta conta|Delete this account|Eliminar esta cuenta
Senha|Password|Contraseña
Seu e-mail|Your email|Tu correo
Criar minha conta|Create my account|Crear mi cuenta
Entrar na minha conta|Sign in to my account|Entrar en mi cuenta
Já tenho uma conta|I already have an account|Ya tengo una cuenta
Quero criar uma conta|Create an account|Quiero crear una cuenta
Esqueci minha senha|Forgot password|Olvidé mi contraseña
Seu e-mail ainda não foi confirmado.|Your email hasn't been verified yet.|Tu correo aún no está confirmado.
Se houver uma conta com esse e-mail, você receberá as instruções.|If an account exists with that email, you'll receive instructions.|Si existe una cuenta con ese correo, recibirás instrucciones.
Não foi possível acessar sua conta. Confira os dados e tente novamente.|Unable to access your account. Check your details and try again.|No pudimos acceder a tu cuenta. Revisa los datos e inténtalo de nuevo.
Excluir sua conta PetSINA? Os registros clínicos permanecem com a clínica.|Delete your PetSINA account? Clinical records remain with the clinic.|¿Eliminar tu cuenta PetSINA? Los registros clínicos permanecen en la clínica.
Confirmar exclusão da conta|Confirm account deletion|Confirmar eliminación de la cuenta
Entrar com código da clínica|Enter with a clinic code|Entrar con código de la clínica
Conhecer o app|Explore the app|Conocer la app
Buscar clínica ou pet shop|Find a clinic or pet shop|Buscar clínica o pet shop
Encontre por nome, bairro ou cidade e agende|Find by name, neighborhood, or city and book|Encuentra por nombre, barrio o ciudad y agenda
Buscar atendimento|Find care|Buscar atención
Encontre o próximo cuidado.|Find the next care appointment.|Encuentra el próximo cuidado.
Busque por nome, bairro ou cidade e reserve diretamente nos horários liberados pela empresa.|Search by name, neighborhood, or city and book directly from the times released by the business.|Busca por nombre, barrio o ciudad y reserva directamente en los horarios habilitados por la empresa.
AGENDAMENTO AUTOMÁTICO|AUTOMATIC BOOKING|RESERVA AUTOMÁTICA
Ao confirmar, o horário entra imediatamente na agenda da empresa.|Once confirmed, the appointment goes straight into the business calendar.|Al confirmar, la cita entra inmediatamente en la agenda de la empresa.
Busque por nome, bairro ou cidade. Mostramos clínicas e pet shops que aceitam solicitações pelo PetSINA.|Search by name, neighborhood, or city. We show clinics and pet shops that accept requests through PetSINA.|Busca por nombre, barrio o ciudad. Mostramos clínicas y pet shops que aceptan solicitudes por PetSINA.
Onde você quer cuidar?|Where would you like care?|¿Dónde quieres recibir atención?
Nome, bairro ou cidade|Name, neighborhood, or city|Nombre, barrio o ciudad
Este estabelecimento já está conectado. Continue para escolher pet, serviço, profissional, dia e horário.|This establishment is already connected. Continue to choose your pet, service, professional, date, and time.|Este establecimiento ya está conectado. Continúa para elegir mascota, servicio, profesional, día y horario.
A recepção confirma seu cadastro e vincula seus pets antes da primeira reserva pelo aplicativo.|Reception confirms your registration and links your pets before the first booking in the app.|La recepción confirma tu registro y vincula tus mascotas antes de la primera reserva en la app.
Ver horários disponíveis|View available times|Ver horarios disponibles
Ver datas disponíveis|View available dates|Ver fechas disponibles
Agendar em|Book at|Reservar en
Confira as datas e os horários livres informados pelo estabelecimento.|See the available dates and times provided by the clinic.|Consulta las fechas y horarios disponibles informados por el establecimiento.
Clínica veterinária & pet shop|Veterinary clinic & pet shop|Clínica veterinaria y pet shop
Voltar à busca|Back to search|Volver a la búsqueda
Datas e horários disponíveis para consulta veterinária.|Available dates and times for a veterinary appointment.|Fechas y horarios disponibles para consulta veterinaria.
Não foi possível abrir a agenda|Unable to open the calendar|No se pudo abrir la agenda
Agenda online indisponível|Online booking unavailable|Agenda online no disponible
Este estabelecimento ainda não liberou horários pelo aplicativo.|This provider hasn't enabled appointment times in the app yet.|Este establecimiento aún no habilitó horarios en la aplicación.
Escolha uma data|Choose a date|Elige una fecha
Horários livres|Available times|Horarios disponibles
Toque em um horário para selecionar.|Tap a time to select it.|Toca un horario para seleccionarlo.
Horário selecionado|Selected time|Horario seleccionado
Solicitar este horário|Request this time|Solicitar este horario
Falar com a recepção|Contact reception|Hablar con recepción
Notificações e diagnóstico|Notifications and diagnostics|Notificaciones y diagnóstico
Receba avisos dos seus cuidados neste celular.|Receive care updates on this phone.|Recibe avisos de tus cuidados en este teléfono.
Ativar notificações|Enable notifications|Activar notificaciones
Desativar notificações|Disable notifications|Desactivar notificaciones
Notificações ativadas.|Notifications enabled.|Notificaciones activadas.
Notificações desativadas.|Notifications disabled.|Notificaciones desactivadas.
O diagnóstico opcional envia informações técnicas de falhas para melhorar o app.|Optional diagnostics send technical crash information to improve the app.|El diagnóstico opcional envía información técnica de fallos para mejorar la app.
Desativar diagnóstico|Disable diagnostics|Desactivar diagnóstico
Permitir diagnóstico de falhas|Allow crash diagnostics|Permitir diagnóstico de fallos
Excluir minha conta PetSINA|Delete my PetSINA account|Eliminar mi cuenta PetSINA
Você recebeu uma atualização. Abra sua agenda para conferir.|You received an update. Open your calendar to check.|Recibiste una actualización. Abre tu agenda para verla.
Conecte sua conta à clínica com um código de acesso.|Connect your account to the clinic with an access code.|Conecta tu cuenta a la clínica con un código de acceso.
Entre na sua conta e confirme seu e-mail.|Sign in and verify your email.|Inicia sesión y confirma tu correo.
O login por conta ainda não está disponível.|Account sign-in isn't available yet.|El acceso por cuenta aún no está disponible.
Get started|Get started|Empezar
Brasil|Brazil|Brasil
United States|United States|Estados Unidos
Latinoamérica|Latin America|Latinoamérica
PET|PET|MASCOTA
PETS|PETS|MASCOTAS
Primeiro, sua língua.|First, your language.|Primero, tu idioma.
Você poderá alterar essa escolha depois.|You can change this choice later.|Puedes cambiar esta elección después.
CONFIGURE SEU APLICATIVO|SET UP YOUR APP|CONFIGURA TU APLICACIÓN
ETAPA|STEP|PASO
DE 5|OF 5|DE 5
Continuar|Continue|Continuar
Voltar|Back|Volver
Vamos criar seu perfil.|Let's create your profile.|Vamos a crear tu perfil.
Usaremos essas informações para personalizar sua experiência.|We'll use this information to personalize your experience.|Usaremos esta información para personalizar tu experiencia.
Como podemos chamar você?|What should we call you?|¿Cómo podemos llamarte?
Seu nome|Your name|Tu nombre
Seu melhor e-mail|Your email address|Tu correo electrónico
Conte um pouco sobre você.|Tell us a little about yourself.|Cuéntanos un poco sobre ti.
A faixa etária ajuda a deixar o conteúdo mais relevante.|Your age range helps us make content more relevant.|Tu rango de edad nos ayuda a mostrar contenido más relevante.
Até 17|Under 18|Hasta 17
Quantos pets fazem parte da família?|How many pets are in your family?|¿Cuántas mascotas forman parte de tu familia?
Assim preparamos o aplicativo para a sua rotina.|We'll prepare the app for your routine.|Así preparamos la aplicación para tu rutina.
Aumentar quantidade|Increase quantity|Aumentar cantidad
Diminuir quantidade|Decrease quantity|Disminuir cantidad
Você poderá adicionar e editar cada pet depois que conectar sua clínica.|You can add and edit each pet after connecting your clinic.|Puedes añadir y editar cada mascota después de conectar tu clínica.
Você poderá adicionar e editar seus pets assim que entrar na sua conta.|You can add and edit your pets as soon as you sign in.|Podrás añadir y editar tus mascotas en cuanto inicies sesión.
Seu espaço, seus cuidados.|Your space, your care.|Tu espacio, tus cuidados.
Encontre um estabelecimento para conectar seus registros. O aplicativo continua sendo o seu espaço pessoal.|Find a provider to connect your records. The app remains your personal space.|Encuentra un establecimiento para conectar tus registros. La aplicación sigue siendo tu espacio personal.
Encontre sua clínica ou pet shop|Find your clinic or pet shop|Encuentra tu clínica o tienda de mascotas
Pesquisar estabelecimento|Search providers|Buscar establecimientos
Nome do estabelecimento|Provider name|Nombre del establecimiento
OU ENTRE DIRETAMENTE COM SEU CÓDIGO|OR ENTER WITH YOUR ACCESS CODE|O ENTRA CON TU CÓDIGO
Seu perfil|Your profile|Tu perfil
Código enviado pela clínica|Code sent by your clinic|Código enviado por la clínica
Cole seu código de acesso|Paste your access code|Pega tu código de acceso
Ainda não recebeu? Peça o código à recepção da clínica.|No code yet? Ask your clinic's reception.|¿Aún no lo tienes? Pide el código en la recepción de la clínica.
Conectando...|Connecting...|Conectando...
Entrar no meu espaço|Enter my space|Entrar en mi espacio
Conhecer o aplicativo primeiro|Explore the app first|Explorar la aplicación primero
Nenhum estabelecimento encontrado. Tente outro nome ou use o código da clínica.|No providers found. Try another name or use your clinic's code.|No se encontraron establecimientos. Prueba otro nombre o usa el código de la clínica.
Endereço não informado|Address not provided|Dirección no indicada
Conectar com|Connect with|Conectar con
A recepção confirma seu cadastro e vincula seus pets ao sistema. Depois, você entra com o código recebido.|Reception confirms your registration and links your pets. Then you sign in with the code you receive.|La recepción confirma tu registro y vincula tus mascotas. Después entras con el código recibido.
Solicitar acesso à recepção|Request access from reception|Solicitar acceso a recepción
Não foi possível abrir a ligação.|Unable to start the call.|No se pudo iniciar la llamada.
COMPANHIA|COMPANIONSHIP|COMPAÑÍA
SAÚDE|HEALTH|SALUD
BEM-ESTAR|WELL-BEING|BIENESTAR
Cada momento, mais perto.|Every moment, closer.|Cada momento, más cerca.
Cuidado que acompanha vocês.|Care that stays with you.|Cuidado que los acompaña.
Do carinho ao agendamento.|From affection to appointments.|Del cariño a las citas.
A rotina, os cuidados e tudo sobre o seu pet em um só lugar.|Your pet's routine, care and details, all in one place.|La rutina, los cuidados y todo sobre tu mascota en un solo lugar.
Vacinas, consultas e documentos sempre fáceis de encontrar.|Vaccines, visits and documents, always easy to find.|Vacunas, consultas y documentos siempre fáciles de encontrar.
Marque consultas, banho e tosa com a clínica que já conhece seu pet.|Book visits and grooming with the clinic that knows your pet.|Reserva consultas, baños y peluquería con la clínica que conoce a tu mascota.
por SINA|by SINA|por SINA
MEU ESPAÇO · MEUS COMPANHEIROS|MY SPACE · MY COMPANIONS|MI ESPACIO · MIS COMPAÑEROS
DEMONSTRAÇÃO · Dados fictícios para conhecer o app|DEMO · Sample data to explore the app|DEMOSTRACIÓN · Datos ficticios para explorar la aplicación
Olá,|Hello,|Hola,
Como estão seus pets?|How are your pets?|¿Cómo están tus mascotas?
Meus próximos cuidados|My upcoming care|Mis próximos cuidados
Buscar companheiro|Search companions|Buscar compañeros
Buscar um companheiro|Search for a companion|Buscar un compañero
CUIDADO DE VERDADE|CARE THAT MATTERS|CUIDADO DE VERDAD
Mais carinho.|More affection.|Más cariño.
Mais bem-estar.|More well-being.|Más bienestar.
Agendar cuidado|Book care|Reservar un cuidado
Sua família pet|Your pet family|Tu familia de mascotas
Agenda|Appointments|Agenda
Saúde|Health|Salud
Registros|Records|Registros
Meus companheiros|My companions|Mis compañeros
Ver todos|View all|Ver todos
Próximo cuidado|Next care|Próximo cuidado
Ver agenda|View appointments|Ver agenda
Nenhum pet encontrado|No pets found|No se encontraron mascotas
Tente outro nome.|Try another name.|Prueba otro nombre.
Seu pet vai aparecer aqui|Your pet will appear here|Tu mascota aparecerá aquí
A clínica vincula os pets ao seu cadastro.|Your clinic links pets to your account.|La clínica vincula las mascotas a tu registro.
Tudo tranquilo por aqui|All quiet here|Todo tranquilo por aquí
Você ainda não tem um próximo cuidado agendado.|You don't have any upcoming care booked.|Aún no tienes un próximo cuidado reservado.
QUEM FAZ PARTE DA SUA VIDA|PART OF YOUR LIFE|QUIEN FORMA PARTE DE TU VIDA
Meus pets|My pets|Mis mascotas
Adicionar pet|Add pet|Añadir mascota
Adicionar outro pet|Add another pet|Añadir otra mascota
Adicionar foto|Add photo|Añadir foto
Escolher foto do pet|Choose pet photo|Elegir foto de la mascota
Novo companheiro|New companion|Nuevo compañero
Comece com o essencial. A clínica completa os dados de saúde durante os atendimentos.|Start with the essentials. The clinic completes the health details during visits.|Empieza con lo esencial. La clínica completa los datos de salud durante las consultas.
Nome do pet|Pet name|Nombre de la mascota
Como ele se chama?|What is their name?|¿Cómo se llama?
Espécie|Species|Especie
Canina|Dog|Canina
Felina|Cat|Felina
Outra|Other|Otra
Raça|Breed|Raza
Raça do pet|Pet breed|Raza de la mascota
Ex.: SRD, Shih-tzu, Siamês|E.g. mixed breed, Shih Tzu, Siamese|Ej.: mestizo, Shih-tzu, Siamés
Sexo|Sex|Sexo
Macho|Male|Macho
Fêmea|Female|Hembra
Salvando...|Saving...|Guardando...
Adicionar à minha família|Add to my family|Añadir a mi familia
Adicione seu primeiro companheiro|Add your first companion|Añade tu primer compañero
Crie o perfil do seu pet com nome, raça, sexo e uma foto.|Create your pet's profile with a name, breed, sex and photo.|Crea el perfil de tu mascota con nombre, raza, sexo y una foto.
Comece com nome, espécie, raça, sexo e uma foto.|Start with a name, species, breed, sex and photo.|Empieza con nombre, especie, raza, sexo y una foto.
Dados de saúde serão preenchidos pela clínica|Health details will be completed by the clinic|Los datos de salud serán completados por la clínica
Ver perfil|View profile|Ver perfil
Informações, histórico e muito cuidado em um só lugar.|Details, records and lots of care in one place.|Información, historial y mucho cuidado en un solo lugar.
Peso atual ·|Current weight ·|Peso actual ·
Ver perfil completo|View full profile|Ver perfil completo
Peça à clínica para vincular seu pet ao cadastro.|Ask your clinic to link your pet to your account.|Pide a la clínica que vincule tu mascota a tu registro.
SEU TEMPO, SEUS COMPANHEIROS|YOUR TIME, YOUR COMPANIONS|TU TIEMPO, TUS COMPAÑEROS
Minha agenda|My appointments|Mi agenda
Novo agendamento|New appointment|Nueva cita
próximo cuidado|upcoming appointment|próximo cuidado
próximos cuidados|upcoming appointments|próximos cuidados
Consultas, vacinas e banho e tosa, no seu espaço.|Visits, vaccines and grooming, in your space.|Consultas, vacunas, baños y peluquería, en tu espacio.
Escolher estabelecimento e agendar|Choose a provider and book|Elegir establecimiento y reservar
Próximos|Upcoming|Próximos
Histórico|History|Historial
Todos os pets|All pets|Todas las mascotas
Todos os dias|All days|Todos los días
Cuidados anteriores|Previous care|Cuidados anteriores
Cuidados neste dia|Care on this day|Cuidados de este día
Seus próximos encontros|Your upcoming visits|Tus próximas citas
Um espaço para cuidar|A space for care|Un espacio para cuidar
Seu histórico de atendimentos aparecerá aqui.|Your visit history will appear here.|Tu historial de citas aparecerá aquí.
Nenhum atendimento neste dia. Escolha outro dia ou agende um cuidado.|No appointments on this day. Choose another day or book care.|No hay citas este día. Elige otro día o reserva un cuidado.
Escolha um estabelecimento e reserve o próximo cuidado.|Choose a provider and book your next care.|Elige un establecimiento y reserva el próximo cuidado.
CADA CUIDADO IMPORTA|EVERY CARE MATTERS|CADA CUIDADO IMPORTA
Saúde em dia|Pet health|Salud de tus mascotas
O cuidado começa em conhecer|Care starts with knowing|El cuidado empieza por conocer
Um perfil para cada companheiro, uma história de cuidado para acompanhar.|A profile for each companion, a care story to follow.|Un perfil para cada compañero, una historia de cuidado para seguir.
Vacinas|Vaccines|Vacunas
Atendimentos|Visits|Atenciones
Documentos|Documents|Documentos
Perfil dos companheiros|Companion profiles|Perfiles de compañeros
Sobre, gostos, aniversário e saúde|About, favorites, birthday and health|Información, gustos, cumpleaños y salud
Carteirinha e registros|Health card and records|Cartilla y registros
Converse com sua clínica|Talk to your clinic|Habla con tu clínica
Os registros clínicos não estão disponíveis no plano atual da clínica.|Clinical records are unavailable with your clinic's current plan.|Los registros clínicos no están disponibles en el plan actual de la clínica.
Reforço pendente|Booster due|Refuerzo pendiente
Aplicação registrada|Dose recorded|Aplicación registrada
Aplicada em|Given on|Aplicada el
Próxima dose|Next dose|Próxima dosis
· Lote|· Batch|· Lote
Compartilhar carteirinha|Share health card|Compartir cartilla
Lembrar próxima dose|Remind me of the next dose|Recordar la próxima dosis
Carteirinha começando|Your health card starts here|Tu cartilla empieza aquí
As aplicações registradas pela clínica aparecerão aqui.|Doses recorded by your clinic will appear here.|Las aplicaciones registradas por la clínica aparecerán aquí.
Uma nova história de cuidado|A new story of care|Una nueva historia de cuidado
Os resumos liberados pela equipe aparecerão após os atendimentos.|Summaries released by the team will appear after visits.|Los resúmenes publicados por el equipo aparecerán después de las citas.
Sua pasta está pronta|Your folder is ready|Tu carpeta está lista
Documentos emitidos pela clínica ficarão disponíveis aqui.|Documents issued by your clinic will be available here.|Los documentos emitidos por la clínica estarán disponibles aquí.
SEU ESPAÇO|YOUR SPACE|TU ESPACIO
Meu perfil|My profile|Mi perfil
Sua conta PetSINA reúne seus pets e os estabelecimentos que cuidam deles.|Your PetSINA account brings together your pets and the providers that care for them.|Tu cuenta PetSINA reúne a tus mascotas y los establecimientos que las cuidan.
Seus dados estão conectados a este estabelecimento.|Your details are connected to this provider.|Tus datos están conectados a este establecimiento.
Meus estabelecimentos|My providers|Mis establecimientos
Nenhum estabelecimento conectado|No connected providers|Ningún establecimiento conectado
Pesquise uma clínica ou pet shop quando quiser agendar um cuidado.|Search for a clinic or pet shop when you want to book care.|Busca una clínica o tienda de mascotas cuando quieras reservar un cuidado.
Sair da conta|Sign out|Cerrar sesión
Sair da sua conta?|Sign out of your account?|¿Cerrar sesión?
Sua conta e seus pets continuarão salvos. Você poderá entrar novamente com o mesmo e-mail ou Google.|Your account and pets will remain saved. You can sign in again with the same email or Google.|Tu cuenta y tus mascotas seguirán guardadas. Podrás entrar de nuevo con el mismo correo o Google.
Você pode sair da conta sem apagar seus pets. A exclusão da conta fica disponível nas configurações; registros clínicos podem precisar ser conservados pelos estabelecimentos.|You can sign out without deleting your pets. Account deletion is available in settings; providers may need to retain clinical records.|Puedes cerrar sesión sin eliminar tus mascotas. La eliminación de la cuenta está disponible en ajustes; los establecimientos pueden necesitar conservar los registros clínicos.
Para atualizar seus dados, fale com a recepção.|To update your details, talk to reception.|Para actualizar tus datos, habla con recepción.
Estabelecimento conectado|Connected provider|Establecimiento conectado
Ligar|Call|Llamar
Como chegar|Directions|Cómo llegar
Falar por e-mail|Send an email|Enviar un correo
Privacidade e meus dados|Privacy and my data|Privacidad y mis datos
Desvincular este celular|Unlink this phone|Desvincular este teléfono
Sair da demonstração|Exit demo|Salir de la demostración
Tecnologia SINA|SINA technology|Tecnología SINA
Idioma do aplicativo|App language|Idioma de la aplicación
Não foi possível salvar o idioma neste dispositivo. Tente novamente.|Unable to save the language on this device. Try again.|No se pudo guardar el idioma en este dispositivo. Inténtalo de nuevo.
Sobre|About|Información
Gostos|Favorites|Gustos
Idade não informada|Age not provided|Edad no indicada
Peso não informado|Weight not provided|Peso no indicado
Menos de 1 ano|Under 1 year|Menos de 1 año
Aniversário de|Birthday of|Cumpleaños de
Data de nascimento não informada|Birth date not provided|Fecha de nacimiento no indicada
É hoje! Um dia especial para celebrar.|It's today! A special day to celebrate.|¡Es hoy! Un día especial para celebrar.
Peça à clínica para completar essa informação.|Ask your clinic to complete this information.|Pide a la clínica que complete esta información.
Adicione a data para acompanhar a idade e o próximo aniversário.|Add the date to track age and the next birthday.|Añade la fecha para seguir la edad y el próximo cumpleaños.
Data de nascimento|Birth date|Fecha de nacimiento
Adicionar data de nascimento|Add birth date|Añadir fecha de nacimiento
Editar data de nascimento|Edit birth date|Editar fecha de nacimiento
Salvar data de nascimento|Save birth date|Guardar fecha de nacimiento
Um pouco sobre mim|A little about me|Un poco sobre mí
Meu jeitinho|My personality|Mi personalidad
Minha atividade favorita|My favorite activity|Mi actividad favorita
Como ele é? Conte o que torna seu pet único.|What are they like? Tell us what makes your pet unique.|¿Cómo es? Cuéntanos qué hace única a tu mascota.
Passear, brincar ou tirar uma soneca? Complete em Gostos.|Walks, playtime or a nap? Complete this in Favorites.|¿Pasear, jugar o dormir una siesta? Completa esto en Gustos.
Personalizar meu companheiro|Personalize my companion|Personalizar mi compañero
Gostos e rotina|Favorites and routine|Gustos y rutina
As pequenas coisas que só você conhece. Estas informações pessoais não são orientações de alimentação ou tratamento.|The little things only you know. These personal details are not feeding or treatment advice.|Las pequeñas cosas que solo tú conoces. Estos datos personales no son indicaciones de alimentación o tratamiento.
O que gosta de comer|Favorite food|Lo que le gusta comer
Alimento ou petisco favorito|Favorite food or treat|Alimento o premio favorito
O que adora fazer|Favorite activities|Lo que le encanta hacer
Brincar com bolinha, passear...|Playing fetch, going for walks...|Jugar con la pelota, pasear...
Carinhoso, curioso, dorminhoco...|Affectionate, curious, sleepy...|Cariñoso, curioso, dormilón...
Ainda não preenchido|Not filled in yet|Aún sin completar
Salvando...|Saving...|Guardando...
Salvar perfil|Save profile|Guardar perfil
Cancelar|Cancel|Cancelar
Editar gostos e rotina|Edit favorites and routine|Editar gustos y rutina
Alergias registradas|Recorded allergies|Alergias registradas
Nenhuma informação registrada.|No information recorded.|No hay información registrada.
Informação do cadastro clínico. Para corrigir, fale com a equipe.|Information from clinical records. Talk to the team to correct it.|Información del registro clínico. Para corregirla, habla con el equipo.
Evolução do peso|Weight history|Evolución del peso
Os pesos registrados nos atendimentos aparecerão aqui.|Weights recorded at visits will appear here.|Los pesos registrados en las citas aparecerán aquí.
Abrir carteirinha e histórico|Open health card and history|Abrir cartilla e historial
Agendar um cuidado|Book care|Reservar un cuidado
UM PASSO DE CADA VEZ|ONE STEP AT A TIME|UN PASO A LA VEZ
Onde vamos cuidar?|Where shall we go for care?|¿Dónde vamos a cuidar?
Quem vai receber carinho?|Who is getting care?|¿Quién va a recibir cariño?
Qual cuidado hoje?|What care today?|¿Qué cuidado hoy?
Qual unidade fica melhor?|Which location works best?|¿Qué sede te queda mejor?
Com quem vamos cuidar?|Who will care for your pet?|¿Con quién vamos a cuidar?
Qual dia combina com você?|Which day works for you?|¿Qué día te viene bien?
E o melhor horário?|And the best time?|¿Y el mejor horario?
Tudo pronto para cuidar.|Ready for care.|Todo listo para cuidar.
Confira os detalhes antes de confirmar.|Check the details before confirming.|Revisa los detalles antes de confirmar.
Escolha com calma. Estamos preparando o próximo cuidado.|Take your time. We're preparing the next care.|Elige con calma. Estamos preparando el próximo cuidado.
Clínica veterinária e pet shop · demonstração|Veterinary clinic and pet shop · demo|Clínica veterinaria y tienda de mascotas · demostración
Estabelecimentos fictícios para conhecer a experiência.|Sample providers to explore the experience.|Establecimientos ficticios para explorar la experiencia.
Mostramos o estabelecimento conectado ao seu cadastro. A conexão com várias clínicas ainda está em desenvolvimento.|We show the provider connected to your account. Connecting multiple clinics is still in development.|Mostramos el establecimiento conectado a tu registro. La conexión con varias clínicas aún está en desarrollo.
Atendimento veterinário|Veterinary care|Atención veterinaria
Bem-estar e higiene|Well-being and hygiene|Bienestar e higiene
Consulta veterinária|Veterinary visit|Consulta veterinaria
Retorno|Follow-up|Seguimiento
Vacinação|Vaccination|Vacunación
Exame|Examination|Examen
Banho e tosa|Bath and grooming|Baño y peluquería
Banho|Bath|Baño
Tosa|Grooming|Peluquería
Unidade do estabelecimento|Provider location|Sede del establecimiento
Veterinário|Veterinarian|Veterinario
Vamos falar com a equipe|Let's talk to the team|Vamos a hablar con el equipo
Nenhum profissional para este serviço. Volte e escolha outro cuidado.|No professional for this service. Go back and choose another care.|No hay profesionales para este servicio. Vuelve y elige otro cuidado.
Falar com a recepção|Talk to reception|Hablar con recepción
Fuso de Brasília · atendimento de 30 minutos|Brasília time · 30-minute appointment|Hora de Brasilia · atención de 30 minutos
Vamos encontrar outro momento|Let's find another time|Vamos a encontrar otro momento
Nenhum horário livre. Volte e escolha outro dia ou profissional.|No free times. Go back and choose another day or professional.|No hay horarios libres. Vuelve y elige otro día o profesional.
Buscar horários novamente|Search times again|Buscar horarios de nuevo
Estabelecimento|Provider|Establecimiento
Unidade|Location|Sede
Profissional|Professional|Profesional
Quando|When|Cuándo
Quer contar algo à equipe? (opcional)|Anything to tell the team? (optional)|¿Quieres contar algo al equipo? (opcional)
Observação opcional para a clínica|Optional note for the clinic|Nota opcional para la clínica
Esta simulação não envia uma reserva ao estabelecimento.|This demo doesn't send a booking to the provider.|Esta simulación no envía una reserva al establecimiento.
A reserva será registrada na agenda do estabelecimento. Valores e detalhes são combinados com a recepção.|The booking will be recorded in the provider's calendar. Prices and details are arranged with reception.|La reserva se registrará en la agenda del establecimiento. Los precios y detalles se acuerdan con recepción.
Reservando...|Booking...|Reservando...
Simular agendamento|Simulate booking|Simular reserva
Confirmar agendamento|Confirm booking|Confirmar reserva
Vamos combinar com a clínica|Let's arrange it with the clinic|Vamos a coordinar con la clínica
A clínica precisa vincular um pet ao seu cadastro.|The clinic needs to link a pet to your account.|La clínica necesita vincular una mascota a tu registro.
A reserva de horários pelo aplicativo ainda não está disponível nesta clínica.|In-app booking is not available at this clinic yet.|Las reservas desde la aplicación aún no están disponibles en esta clínica.
Início|Home|Inicio
Pets|Pets|Mascotas
Perfil|Profile|Perfil
Fêmea|Female|Hembra
Macho|Male|Macho
Canina|Dog|Canina
Felina|Cat|Felina
Agendado|Booked|Reservado
Confirmado|Confirmed|Confirmado
Cancelado|Cancelled|Cancelado
Concluído|Completed|Completado
Faltou|Missed|Ausente
Abrindo o PetSINA...|Opening PetSINA...|Abriendo PetSINA...
Vamos reconectar|Let's reconnect|Vamos a reconectar
Não foi possível atualizar os dados da sua clínica.|Unable to update your clinic's data.|No se pudieron actualizar los datos de tu clínica.
Tentar novamente|Try again|Intentar de nuevo
Entrar com outro código|Use another code|Entrar con otro código
Não foi possível concluir.|Unable to complete this action.|No se pudo completar la acción.
Não foi possível salvar.|Unable to save.|No se pudo guardar.
Não foi possível reservar.|Unable to book.|No se pudo reservar.
Fechar|Close|Cerrar
Fechar aviso|Dismiss notice|Cerrar aviso
Documento|Document|Documento
Documento demonstrativo|Sample document|Documento de demostración
Emitido pela clínica|Issued by the clinic|Emitido por la clínica
Compartilhar PDF|Share PDF|Compartir PDF
Identificação profissional. Assinatura digital não configurada.|Professional identification. Digital signature not configured.|Identificación profesional. Firma digital no configurada.
Seu acesso|Your access|Tu acceso
Privacidade|Privacy|Privacidad
Seus dados,|Your data,|Tus datos,
seu cuidado.|your care.|tu cuidado.
Solicitar correção ou exclusão|Request correction or deletion|Solicitar corrección o eliminación
Política de privacidade|Privacy policy|Política de privacidad
Até a próxima!|See you soon!|¡Hasta pronto!
Desvincular este celular?|Unlink this phone?|¿Desvincular este teléfono?
As alterações da demonstração serão descartadas.|Demo changes will be discarded.|Los cambios de la demostración se descartarán.
Desvincular e sair|Unlink and exit|Desvincular y salir
Continuar no app|Stay in the app|Continuar en la aplicación
Aguarde...|Please wait...|Espera...
Agendamento de demonstração criado. Nenhuma reserva foi enviada.|Demo appointment created. No booking was sent.|Cita de demostración creada. No se envió ninguna reserva.
Agendamento registrado na agenda da clínica.|Appointment recorded in the clinic's calendar.|Cita registrada en la agenda de la clínica.
A clínica ainda não informou esse contato.|The clinic hasn't provided this contact yet.|La clínica aún no ha indicado este contacto.
Demonstração: os contatos reais serão os da sua clínica.|Demo: real contact details will be your clinic's.|Demostración: los contactos reales serán los de tu clínica.
Lembrete ativado para uma hora antes. Alterações são sincronizadas ao abrir o app.|Reminder set for one hour before. Changes sync when you open the app.|Recordatorio activado una hora antes. Los cambios se sincronizan al abrir la aplicación.
Não foi possível conectar. Verifique sua internet e tente novamente.|Unable to connect. Check your internet and try again.|No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.
Código inválido ou expirado.|Invalid or expired code.|Código inválido o caducado.
Seu acesso expirou. Solicite um novo código à clínica.|Your access expired. Ask your clinic for a new code.|Tu acceso ha caducado. Pide un nuevo código a la clínica.
Entre com o código enviado pela clínica.|Enter the code sent by your clinic.|Entra con el código enviado por la clínica.
Acesso à clínica indisponível.|Clinic access unavailable.|Acceso a la clínica no disponible.
Acesso do tutor indisponível.|Pet owner access unavailable.|Acceso del tutor no disponible.
Este código já foi utilizado. Solicite outro à clínica.|This code was already used. Ask your clinic for another.|Este código ya se utilizó. Pide otro a la clínica.
Não foi possível conectar à clínica. Tente novamente.|Unable to connect to your clinic. Try again.|No se pudo conectar con la clínica. Inténtalo de nuevo.
Selecione um dos seus pets.|Select one of your pets.|Selecciona una de tus mascotas.
Preencha o perfil com até 240 caracteres por campo.|Use up to 240 characters per profile field.|Usa hasta 240 caracteres por campo del perfil.
Este horário mudou. Escolha outro horário disponível.|This time changed. Choose another available time.|Este horario cambió. Elige otro horario disponible.
Agendamento inválido.|Invalid appointment.|Cita inválida.
Selecione um profissional para este serviço.|Select a professional for this service.|Selecciona un profesional para este servicio.
Selecione uma unidade.|Select a location.|Selecciona una sede.
Selecione um serviço.|Select a service.|Selecciona un servicio.
Escolha uma data nos próximos 90 dias.|Choose a date within the next 90 days.|Elige una fecha en los próximos 90 días.
A conexão com sua clínica ainda não está disponível nesta versão. Você pode conhecer o app na demonstração.|Connection to your clinic is unavailable in this version. Explore the app in demo mode.|La conexión con tu clínica no está disponible en esta versión. Explora la aplicación en la demostración.
A conexão segura com a clínica precisa ser configurada.|A secure connection to your clinic needs to be configured.|Es necesario configurar la conexión segura con la clínica.
A conexão da clínica está indisponível. Tente novamente mais tarde.|Your clinic's connection is unavailable. Try again later.|La conexión de la clínica no está disponible. Inténtalo más tarde.
Código inválido, expirado ou já utilizado.|Invalid, expired or already used code.|Código inválido, caducado o ya utilizado.
Este código pertence a outro estabelecimento. Confira a clínica selecionada.|This code belongs to another provider. Check the selected clinic.|Este código pertenece a otro establecimiento. Revisa la clínica seleccionada.
Não foi possível buscar estabelecimentos.|Unable to search providers.|No se pudieron buscar establecimientos.
Este horário não está mais disponível. Atualize a agenda.|This time is no longer available. Refresh appointments.|Este horario ya no está disponible. Actualiza la agenda.
Os lembretes ficam disponíveis no aplicativo instalado no celular.|Reminders are available in the installed mobile app.|Los recordatorios están disponibles en la aplicación instalada en el teléfono.
Escolha um cuidado com mais de uma hora de antecedência.|Choose care more than one hour ahead.|Elige un cuidado con más de una hora de antelación.
Permita notificações nas configurações do celular para receber lembretes.|Allow notifications in phone settings to receive reminders.|Permite las notificaciones en los ajustes del teléfono para recibir recordatorios.
Compartilhamento indisponível neste dispositivo.|Sharing is unavailable on this device.|No se puede compartir en este dispositivo.
Lembretes de cuidados|Care reminders|Recordatorios de cuidados
Você tem um cuidado agendado|You have care booked|Tienes un cuidado reservado
Abra o PetSINA para conferir os detalhes.|Open PetSINA to check the details.|Abre PetSINA para consultar los detalles.
O acesso e os lembretes deste celular serão removidos. Para entrar novamente, peça outro código à clínica. Os registros dos seus pets continuam com a clínica.|Access and reminders on this phone will be removed. Ask your clinic for another code to sign in again. Your pets' records remain with the clinic.|Se eliminarán el acceso y los recordatorios de este teléfono. Pide otro código a la clínica para volver a entrar. Los registros de tus mascotas permanecen en la clínica.
O acesso fica protegido no armazenamento seguro do celular. Os lembretes são locais e só são ativados com sua permissão. Documentos são compartilhados somente quando você escolhe essa opção.|Access is protected in secure phone storage. Reminders are local and enabled only with your permission. Documents are shared only when you choose to do so.|El acceso está protegido en el almacenamiento seguro del teléfono. Los recordatorios son locales y se activan solo con tu permiso. Los documentos se comparten únicamente cuando lo eliges.
Você pode desvincular este celular no perfil. Para corrigir dados ou solicitar a exclusão do cadastro, entre em contato com sua clínica. Registros clínicos podem precisar ser conservados pela clínica.|You can unlink this phone in your profile. Contact your clinic to correct data or request account deletion. The clinic may need to retain clinical records.|Puedes desvincular este teléfono en tu perfil. Contacta con tu clínica para corregir datos o solicitar la eliminación del registro. La clínica puede necesitar conservar los registros clínicos.
O PetSINA mostra os animais vinculados ao seu cadastro em|PetSINA shows pets linked to your account at|PetSINA muestra los animales vinculados a tu registro en
. Sua clínica é responsável pelos cadastros e pelos registros dos atendimentos.|. Your clinic is responsible for registration and visit records.|. Tu clínica es responsable de los registros y de las atenciones.
Comece|Get started|Empezar
PREFERÊNCIAS|PREFERENCES|PREFERENCIAS
Configurações|Settings|Configuración
Conta|Account|Cuenta
Nome de usuário|Username|Nombre de usuario
Toque para editar seu nome|Tap to edit your name|Toca para editar tu nombre
Salvar nome|Save name|Guardar nombre
Receber instruções por e-mail|Receive instructions by email|Recibir instrucciones por correo
Enviamos as instruções para o seu e-mail.|We sent instructions to your email.|Enviamos las instrucciones a tu correo.
Não foi possível enviar as instruções agora.|We couldn't send the instructions right now.|No pudimos enviar las instrucciones ahora.
Na demonstração, nenhum e-mail real é enviado.|No real email is sent in demo mode.|No se envía ningún correo real en el modo de demostración.
Detalhes da conta|Account details|Detalles de la cuenta
Tipo de acesso|Access type|Tipo de acceso
Demonstração|Demo|Demostración
Conta PetSINA|PetSINA account|Cuenta PetSINA
Conta conectada à clínica|Clinic-linked account|Cuenta vinculada a la clínica
Estabelecimento|Provider|Establecimiento
Nenhum conectado|None connected|Ninguno conectado
Aparência do app|App appearance|Apariencia de la app
Modo claro|Light mode|Modo claro
Modo escuro|Dark mode|Modo oscuro
Modo escuro ativado.|Dark mode enabled.|Modo oscuro activado.
Modo claro ativado.|Light mode enabled.|Modo claro activado.
Trocar foto do perfil|Change profile photo|Cambiar foto de perfil
Foto do perfil atualizada.|Profile photo updated.|Foto de perfil actualizada.
Nome atualizado.|Name updated.|Nombre actualizado.
Editar perfil|Edit profile|Editar perfil
Conexões|Connections|Conexiones
Escuro|Dark|Oscuro
Claro|Light|Claro
Conta, segurança, idioma e aparência|Account, security, language and appearance|Cuenta, seguridad, idioma y apariencia
Não foi possível salvar suas preferências neste dispositivo.|Unable to save your preferences on this device.|No se pudieron guardar tus preferencias en este dispositivo.
Rotina|Routine|Rutina
Memórias|Memories|Recuerdos
Família|Family|Familia
Cuidados diários em família|Daily care, together|Cuidados diarios en familia
Lembretes de alimentação e brincadeiras neste celular. Cada familiar decide se deseja ativá-los.|Food and play reminders on this phone. Each family member chooses whether to enable them.|Recordatorios de comida y juego en este teléfono. Cada familiar decide si desea activarlos.
Ativar lembretes diários neste celular|Enable daily reminders on this phone|Activar recordatorios diarios en este teléfono
Rotina de hoje|Today’s routine|Rutina de hoy
Alimentação|Food|Comida
Brincadeira|Play|Juego
Concluído hoje por|Done today by|Completado hoy por
Marcar como feito hoje|Mark done today|Marcar como hecho hoy
Remover lembrete|Remove reminder|Eliminar recordatorio
Nenhuma rotina diária ainda. Adicione um horário de alimentação ou brincadeira abaixo.|No daily routines yet. Add a food or play time below.|Aún no hay rutinas diarias. Agrega una hora de comida o juego.
Diário de alimentação|Feeding diary|Diario de alimentación
Restrições alimentares e observações|Food restrictions and notes|Restricciones alimentarias y notas
Compartilhado com a família. Consulte o veterinário antes de alterar uma dieta prescrita.|Shared with family. Check with your veterinarian before changing a prescribed diet.|Compartido con la familia. Consulta al veterinario antes de cambiar una dieta prescrita.
Restrições|Restrictions|Restricciones
Alergias, alimentos a evitar…|Allergies, foods to avoid…|Alergias, alimentos a evitar…
Salvar restrições|Save restrictions|Guardar restricciones
Nenhuma registrada.|None recorded.|Ninguna registrada.
Registrado por|Logged by|Registrado por
Adicionar lembrete de comida ou brincadeira|Add food or play reminder|Agregar recordatorio de comida o juego
Nova rotina diária|New daily routine|Nueva rutina diaria
Nome|Name|Nombre
Café da manhã|Breakfast|Desayuno
Hora de brincar|Playtime|Hora de jugar
Horário (HH:MM)|Time (HH:MM)|Hora (HH:MM)
Marca da ração|Food brand|Marca del alimento
Marca e produto|Brand and product|Marca y producto
Quantidade|Amount|Cantidad
Observações (opcional)|Notes (optional)|Notas (opcional)
Detalhes úteis|Useful details|Detalles útiles
Salvar rotina diária|Save daily routine|Guardar rutina diaria
Uma linha do tempo de aniversários, banhos e momentos importantes.|A timeline of birthdays, fresh haircuts and all the moments that matter.|Una línea de tiempo de cumpleaños, baños y momentos importantes.
Nova memória|A new memory|Nuevo recuerdo
Trocar foto|Change photo|Cambiar foto
Escolher foto|Choose photo|Elegir foto
Título|Title|Título
Um dia especial|A special day|Un día especial
Data (AAAA-MM-DD)|Date (YYYY-MM-DD)|Fecha (AAAA-MM-DD)
Aniversário|Birthday|Cumpleaños
Depois do banho|After grooming|Después del baño
Marco importante|Milestone|Hito importante
Outro|Other|Otro
História (opcional)|Story (optional)|Historia (opcional)
O que aconteceu?|What happened?|¿Qué pasó?
Salvar memória|Save memory|Guardar recuerdo
Adicionar memória|Add a memory|Agregar recuerdo
Adicionado por|Added by|Agregado por
Sua primeira memória aparecerá aqui.|Your first memory will appear here.|Tu primer recuerdo aparecerá aquí.
Cuidar é um trabalho em equipe|Care is a team effort|Cuidar es un trabajo en equipo
Convide alguém com uma conta PetSINA verificada para acompanhar a rotina e as memórias deste pet e registrar cuidados. Os registros clínicos são separados.|Invite someone with a verified PetSINA account to see this pet’s routine and memories and log care. Clinic records are separate.|Invita a alguien con una cuenta PetSINA verificada a ver la rutina y los recuerdos de esta mascota y registrar cuidados. Los registros clínicos son independientes.
Responsável principal:|Primary caregiver:|Cuidador principal:
Você|You|Tú
Outro familiar|Another family member|Otro familiar
Remover|Remove|Eliminar
Convidar cuidador|Invite a caregiver|Invitar cuidador
Código de uso único · válido por 30 minutos|One-use code · valid for 30 minutes|Código de un solo uso · válido por 30 minutos
Compartilhar convite|Share invitation|Compartir invitación
Sair da família deste pet|Leave this pet’s family|Salir de la familia de esta mascota
Entrar na família de um pet|Join a pet’s family|Unirse a la familia de una mascota
Peça um código de uso único ao responsável principal. Sua conta precisa estar verificada.|Ask the pet’s primary caregiver for a one-use code. Your account must be verified.|Pide un código de un solo uso al cuidador principal. Tu cuenta debe estar verificada.
Código do convite|Invitation code|Código de invitación
Cole o código de 32 caracteres|Paste the 32-character code|Pega el código de 32 caracteres
Entrar na família|Join family|Unirse a la familia
Buscando em|Searching in|Buscando en
Onde você mora?|Where do you live?|¿Dónde vives?
Escolha seu país para mostrarmos clínicas e pet shops da região correta. Você poderá alterar isso depois no perfil.|Choose your country so we can show clinics and pet shops in the right region. You can change this later in your profile.|Elige tu país para mostrar clínicas y tiendas de mascotas de la región correcta. Puedes cambiarlo después en tu perfil.
País ou região|Country or region|País o región
Selecione um país|Select a country|Selecciona un país
Buscar país|Search country|Buscar país
Estado, província ou região (opcional)|State, province or region (optional)|Estado, provincia o región (opcional)
Estado, província ou região|State, province or region|Estado, provincia o región
Ex.: Califórnia, Baviera|e.g. California, Bavaria|Ej.: California, Baviera
Salvando...|Saving...|Guardando...
Região atualizada.|Region updated.|Región actualizada.
Não foi possível atualizar sua região.|Could not update your region.|No se pudo actualizar tu región.
Salvar região|Save region|Guardar región
Alterar região|Change region|Cambiar región
Clínica veterinária|Veterinary clinic|Clínica veterinaria
Banho e tosa|Grooming|Baño y peluquería
Pet shop|Pet shop|Tienda de mascotas
ONG de adoção|Adoption shelter|Refugio de adopción
Canil|Kennel|Criadero
Tipos de estabelecimento|Establishment types|Tipos de establecimiento
Buscar estabelecimentos|Find establishments|Buscar establecimientos
Clínicas, lojas, banho e tosa, ONGs e canis|Clinics, shops, grooming, shelters and kennels|Clínicas, tiendas, peluquerías, refugios y criaderos
Estabelecimentos PetSINA|PetSINA establishments|Establecimientos PetSINA
Conhecer|View|Conocer
Entrar em contato|Contact|Contactar
Veja os dados deste estabelecimento e entre em contato diretamente.|See this establishment's details and contact them directly.|Consulta los datos de este establecimiento y contacta directamente.
Encontre estabelecimentos da sua região. Agende cuidados ou fale diretamente com ONGs e canis.|Find local establishments. Book care or contact shelters and kennels directly.|Encuentra establecimientos de tu región. Reserva servicios o contacta directamente con refugios y criaderos.
Estabelecimentos para descobrir|Places to discover|Lugares para descubrir
Ver estabelecimentos|View establishments|Ver establecimientos
Fotos ilustrativas. Cards marcados como exemplo não representam estabelecimentos cadastrados.|Illustrative photos. Cards marked as examples do not represent registered businesses.|Fotos ilustrativas. Las tarjetas marcadas como ejemplo no representan establecimientos registrados.
Consultas, vacinas e cuidado|Consultations, vaccines and care|Consultas, vacunas y cuidados
Higiene e bem-estar|Grooming and well-being|Higiene y bienestar
Produtos para seu pet|Products for your pet|Productos para tu mascota
Conheça animais para adoção|Meet pets available for adoption|Conoce animales en adopción
Conheça o espaço e a equipe|Meet the place and team|Conoce el espacio y el equipo
Seu espaço PetSINA|Your PetSINA space|Tu espacio PetSINA
A vida do seu pet em um só lugar|Your pet's life in one place|La vida de tu mascota en un solo lugar
Acesso compartilhado|Shared access|Acceso compartido
Convide alguém para cuidar do seu pet|Invite someone to care for your pet|Invita a alguien a cuidar de tu mascota
Escolha um pet e gere um código de uso único. O convite dá acesso às informações e rotinas desse pet, sem compartilhar os registros internos das clínicas.|Choose a pet and create a one-use code. The invitation gives access to this pet's details and routines without sharing clinics' internal records.|Elige una mascota y crea un código de un solo uso. La invitación da acceso a sus datos y rutinas sin compartir los registros internos de las clínicas.
Escolha um pet e gere um código de uso único. A pessoa convidada poderá acompanhar os cuidados e agendar serviços para esse pet. Os registros clínicos internos continuam protegidos.|Choose a pet and create a one-use code. The invited person can follow this pet's care and book services for them. Internal clinical records remain protected.|Elige una mascota y crea un código de un solo uso. La persona invitada podrá seguir sus cuidados y reservar servicios para ella. Los registros clínicos internos siguen protegidos.
Compartilhado comigo|Shared with me|Compartido conmigo
O cuidado é um trabalho em equipe|Care is a team effort|Cuidar es un trabajo en equipo
Convide alguém com uma conta PetSINA verificada para acompanhar os cuidados, registrar rotinas e agendar serviços para este pet. Os registros internos da clínica continuam protegidos.|Invite someone with a verified PetSINA account to follow this pet's care, log routines and book appointments. Internal clinic records remain protected.|Invita a alguien con una cuenta PetSINA verificada para seguir sus cuidados, registrar rutinas y reservar servicios para esta mascota. Los registros internos de la clínica siguen protegidos.
Qual pet você quer compartilhar?|Which pet would you like to share?|¿Qué mascota quieres compartir?
Gerando código...|Creating code...|Creando código...
Gerar código de convite|Create invitation code|Crear código de invitación
Adicione um pet à sua conta para criar um convite.|Add a pet to your account to create an invitation.|Añade una mascota a tu cuenta para crear una invitación.
Entre em uma conta PetSINA verificada para gerar convites.|Sign in to a verified PetSINA account to create invitations.|Inicia sesión en una cuenta PetSINA verificada para crear invitaciones.
Código de uso único · válido por 30 minutos|One-use code · valid for 30 minutes|Código de un solo uso · válido durante 30 minutos
Válido até|Valid until|Válido hasta
neste dispositivo.|on this device.|en este dispositivo.
Código copiado|Code copied|Código copiado
Copiar código|Copy code|Copiar código
Compartilhar código|Share code|Compartir código
Usar um código recebido|Use a received code|Usar un código recibido
Código de acesso|Access code|Código de acceso
Use este código em Pets > Entrar na família. Ele vale por 30 minutos e só pode ser usado uma vez.|Use this code in Pets > Join a pet's family. It is valid for 30 minutes and can only be used once.|Usa este código en Mascotas > Unirse a la familia. Es válido durante 30 minutos y solo se puede usar una vez.
Não foi possível criar o código.|Could not create the code.|No se pudo crear el código.
Não foi possível copiar ou compartilhar o código.|Could not copy or share the code.|No se pudo copiar ni compartir el código.
`;
export const dictionary:Record<string,[string,string]>=Object.fromEntries(rows.trim().split('\n').map(row=>{const [pt,en,es]=row.split('|');return [pt,[en,es]]}));
export const englishSource:Record<string,[string,string]>=Object.fromEntries(rows.trim().split('\n').map(row=>{const [pt,en,es]=row.split('|');return [en,[pt,es]]}));
let current:Locale='en';
export const localeTag=()=>localeTags[current];
export const setCurrentLocale=(locale:Locale)=>{current=locale};
export function translate(text:string,locale:Locale=current):string{
 const key=text.trim().replace(/\s+/g,' '),source=englishSource[key];
 if(locale==='pt')return source?text.replace(key,source[0]):text;
 if(locale==='es'&&source&&key!==source[0])return text.replace(key,source[1]);
 const entry=dictionary[key];
 if(entry)return text.slice(0,text.indexOf(text.trim()))+entry[locale==='en'?0:1]+text.slice(text.indexOf(text.trim())+text.trim().length);
 const year=key.match(/^(\d+) (ano|anos)$/);if(year)return locale==='en'?year[1]+(year[1]==='1'?' year':' years'):year[1]+(year[1]==='1'?' año':' años');
 const birthday=key.match(/^Faltam (\d+) dias para comemorar\.$/);if(birthday)return locale==='en'?birthday[1]+' days until the celebration.':'Faltan '+birthday[1]+' días para celebrar.';
 const version=key.match(/^PetSINA · versão (.+)$/);if(version)return 'PetSINA · '+(locale==='en'?'version ':'versión ')+version[1];
 for(const [prefix,en,es]of [['Ver perfil de ','View profile of ','Ver perfil de '],['Agendar para ','Book for ','Reservar para '],['Foto de ','Photo of ','Foto de '],['Saúde de ','Health of ','Salud de '],['Lembrar ','Remind me: ','Recordar '],['Ver tela ','View screen ','Ver pantalla '],['Dia ','Day ','Día '],['Ver ','View ','Ver ']])if(text.startsWith(prefix))return (locale==='en'?en:es)+(prefix==='Lembrar '?translate(text.slice(prefix.length),locale):text.slice(prefix.length));
 if(key==='de')return locale==='en'?'of':'de';
 if(key==='às')return locale==='en'?' at ':' a las ';
 return text;
}
