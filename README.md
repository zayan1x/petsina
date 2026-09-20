# SINA · Plataforma veterinária white label

Aplicativo web responsivo em português, com a clínica fictícia Petvia como marca demonstrativa. O destino de publicação escolhido é Cloudflare Workers Free, com D1 para registros e anexos. A configuração original do Sites foi preservada para desenvolvimento. Consulte [CLOUDFLARE.md](CLOUDFLARE.md) para a publicação direta.

O aplicativo nativo **PetSINA**, para Android e iOS, está em [`mobile/`](mobile/README.md). Ele tem a experiência do tutor e carrega a marca da clínica vinculada. A página principal apresenta o PetSINA e leva ao login do painel da clínica; a prévia do app fica em `/cliente`. O painel da equipe continua separado em `/clinica`. A migração `0001` adiciona os acessos mobile; em **Configurações → App PetSINA**, a clínica gera códigos de entrada, revoga dispositivos e habilita reservas. A API do app fica em `app/api/mobile`, com contratos compartilhados em `shared/`.

O código mobile e os perfis de build estão preparados, mas ainda não há publicação nas lojas nem binários assinados. A API HTTPS será a origem do Worker publicado. Os passos e limites estão no README do aplicativo.

## O que está implementado

- Dashboard com indicadores calculados dos registros, filtro financeiro, agenda do dia e alertas.
- Cadastro de tutores e pets, foto, perfil, histórico de atendimento, peso e carteirinha.
- Agenda diária, semanal e mensal, filtros, reagendamento, bloqueio de horários e detecção de conflito.
- Prontuário com rascunho automático, exame físico, diagnóstico, conduta, prescrições, anexos e evolução. Registros finalizados são imutáveis; novas evoluções preservam o histórico.
- Finalização de consulta vinculada ao agendamento, atualização do peso e criação de conta a receber.
- Vacinação com lote, fabricante, validade, próxima dose, consumo atômico de estoque e rejeição de lotes vencidos.
- Quadro de internação com mudança de etapa e ficha de evolução.
- Banho e tosa com comanda, status, preferências e fotos antes/depois.
- Estoque com saldo, mínimo, custo, preço, lote, validade e movimentações vinculadas ao pet.
- Financeiro básico: receitas, despesas, desconto, status, baixa manual e CSV compatível com planilhas.
- Documentos com a identidade da clínica, dados do pet e tutor, identificação profissional e código do registro. Impressão e salvamento em PDF pelo navegador.
- Portal do tutor, personalização de marca, equipe, unidades, planos e administração SINA.
- Autenticação fornecida pela plataforma; autorização verificada no servidor; separação por empresa; revisão otimista para evitar sobrescrita concorrente; auditoria de alterações.
- Na Cloudflare Free, D1 guarda registros e anexos de até 1 MB, com reserva total de 100 MB para arquivos. A configuração original do Sites mantém R2. Dados de negócio não ficam em localStorage.

## Limites desta primeira versão

Este é um MVP funcional com dados fictícios, ainda sem homologação comercial. Na Cloudflare Free, a equipe usa códigos de uso único, com sessões restritas por clínica; somente um código administrativo emitido pelo operador Cloudflare inicializa a administração SINA. Não há verificação automática de e-mail. Os tutores usam códigos de uso único emitidos pela clínica. O perfil original do Sites mantém seu provedor de identidade para compatibilidade.

WhatsApp, notificações enviadas fora do aplicativo, gateway de pagamento, cobranças de assinatura, domínio personalizado e assinatura digital não estão conectados. As configurações comerciais e os valores de planos são demonstrativos; nenhum pagamento é processado. O código exibido nos documentos identifica o registro interno e não é uma assinatura nem um verificador público de autenticidade.

O financeiro aceita os metadados de parcelamento e comissão, mas ainda não desdobra parcelas nem executa repasses. Consumo de medicamento em internação é registrado pela movimentação de estoque com o pet vinculado. Não há prescrição ou cálculo automático de dosagem. Pacotes, PDV, assinaturas de serviços e automações de comunicação são etapas posteriores.

Para uso comercial, implementar políticas de retenção, backups com restauração testada, trilha de auditoria segregada, controles de produção e revisão dos requisitos de proteção de dados e documentos veterinários. Não se declara conformidade LGPD ou validade jurídica dos documentos nesta versão.

Os dados modulares de cada empresa são armazenados em uma revisão JSON, com um limite preventivo de 750 KB por empresa no demonstrador. Para escala, migrar as coleções para tabelas relacionais próprias e paginar no servidor. Os planos Essencial e Clínico têm a separação inicial de módulos; planos personalizados têm configuração comercial preparada para evolução.

## Desenvolvimento

Requer Node.js >= 22.13.0. Instale a raiz com npm run install:ci e o app com npm --prefix mobile ci. Execute npm run build:client antes de npm run dev para incluir a área do cliente. A compilação direta para Cloudflare usa npm run check:cloudflare (teste local) ou npm run deploy:cloudflare (configuração real). A configuração local do Sites é portable e não contém credenciais.

O schema está em db/schema.ts. As migrações Drizzle são versionadas em drizzle/. Não recrie tabelas durante a inicialização da aplicação. A primeira migração deve ser aplicada ao D1 local antes de testar operações autenticadas; a hospedagem aplica as migrações na publicação.

## Verificação executada

TypeScript e compilação de produção sem erros. Testes HTTP locais confirmaram: recusa de gravação anônima, provisionamento autenticado, persistência de tutor/pet após nova leitura, rejeição de revisão obsoleta, baixa de vacina e lote em conjunto, rejeição de vacina vencida, rejeição de conflito de horário, finalização vinculada a peso e cobrança, imutabilidade do prontuário finalizado, isolamento dos registros de nova empresa e auditoria.

Também foram verificados: rejeição de movimentação de estoque repetida, de horário inválido, de vínculo entre consulta e agendamento de pets diferentes, e de acesso a empresa inexistente. As gravações enfileiradas preservam a empresa de origem ao trocar a seleção.

Não foi realizada inspeção visual automatizada do navegador. O WebMCP é detectado opcionalmente no cliente e permite abrir módulos autorizados; sua execução em navegador compatível não foi validada neste ambiente.
