# PetSINA na Cloudflare Free

A publicação usa somente **Workers Free e D1**. Não depende de R2, Cloudflare Access/Zero Trust, cartão, assinatura paga nem cobrança automática por excedente. A conta deve permanecer no plano Workers Free. Ao atingir suas cotas, as operações falham até o limite reiniciar; não há upgrade automático.

O aplicativo do tutor e o CRM são publicados como Workers separados. O Worker `petsina` entrega o app; o Worker `petsina-crm` abre o login e o painel da empresa. Ambos usam o mesmo D1, portanto agendamentos, pets, fotos autorizadas e registros permanecem sincronizados. São Workers dinâmicos, não exportações estáticas para Pages. O build não produz .next/routes-manifest.json.

## Publicar

Requer Node >= 22.13. Instale a raiz com npm ci e o app com npm --prefix mobile ci. Conecte a conta com npx wrangler login. Confira o plano Free no painel Cloudflare.

Crie o banco com npx wrangler d1 create petsina-db, caso ainda não exista. Copie cloudflare/production.example.json para .cloudflare/production.json e preencha a conta, o ID real do banco e o e-mail do administrador SINA. A configuração exige AUTH_MODE=staff-codes, FILE_STORAGE=d1 e nenhuma vinculação R2.

Execute **npm run deploy:cloudflare** para publicar o aplicativo e **npm run deploy:crm** para publicar o painel em outro endereço. Os comandos recompilam as interfaces, aplicam as mesmas migrações ao banco compartilhado e publicam seus respectivos Workers. A rota `/clinica` do endereço do app encaminha para o CRM. A publicação recusa configurações fictícias de teste e o uso de R2. Credenciais e a configuração local ficam em .cloudflare, fora do Git.

## Entrar e liberar a equipe

O primeiro código da administração fica no arquivo local **.cloudflare/acesso-administrador.txt**. Ele vale por 30 minutos e funciona uma vez. Cole-o na entrada do CRM. Não publique esse arquivo ou código. O e-mail identifica o titular do acesso; não há verificação nem envio automático por e-mail nessa versão.

Depois de entrar, use **Configurações → Acesso da equipe** para gerar códigos para profissionais ativos. Entregue cada código ao profissional correto por um canal privado. As sessões duram 7 dias e ficam em cookie HttpOnly, Secure e SameSite=Lax em produção. O servidor guarda apenas hashes dos códigos e tokens.

Os acessos emitidos por uma clínica ficam restritos àquela empresa, mesmo que o mesmo e-mail tenha cadastros em outras. Apenas a administração SINA pode emitir um acesso de plataforma para o próprio titular. A revogação encerra códigos pendentes e sessões daquele profissional na clínica. Remover sua permissão no cadastro também impede o acesso aos dados.

Se o titular perder todos os acessos, um operador autorizado da conta Cloudflare pode gerar outro com **npm run access:owner**. O novo código fica no mesmo arquivo local; as sessões antigas não são encerradas automaticamente. Não altere SINA_OWNER_EMAIL para transferir uma administração existente.

O primeiro login do titular inicializa a clínica fictícia Petvia; crie a clínica real em Administração SINA. Os tutores entram em /cliente com os códigos próprios gerados em Configurações → App PetSINA. Os dois tipos de acesso não são intercambiáveis.

## Arquivos e limites gratuitos

Fotos e PDFs ficam em uma tabela D1 separada dos registros clínicos. Cada arquivo tem limite de **1 MB**, com uma reserva total de **100 MB para anexos** nesta instalação. Essa reserva preserva espaço para cadastros e agenda. Arquivos são entregues somente por rotas autenticadas. Encher o espaço recusa novos uploads; não ativa cobrança.

O Workers Free inclui 100 mil requisições por dia e 10 ms de CPU por requisição. D1 Free inclui 5 milhões de linhas lidas/dia, 100 mil escritas/dia e 500 MB por banco. Processamento pesado e grande volume podem exigir reorganizar o aplicativo; esta configuração não muda para um plano pago.

## Verificar localmente

- npm run check:cloudflare: compila com banco fictício local, sem publicar.
- npm run test:access: verifica tokens criptográficos do provedor legado e a recusa de configuração de publicação incompatível com o modo gratuito.
- node --experimental-strip-types scripts/verify-free.mjs: testa o Worker compilado com D1 isolado em memória. Confere códigos de uso único, concorrência, sessão restrita à clínica, revogação, logout, expiração, arquivos privados, limite de tamanho e reserva de armazenamento. Não usa o banco remoto.
- node scripts/verify-cloudflare-http.mjs: verifica as entradas e recusas de acesso. Use PETSINA_VERIFY_URL com a origem HTTPS publicada; este teste não insere registros.

Para o desenvolvimento habitual, npm run build:client seguido de npm run dev mantém o login fictício local do scaffold. Esse login não é aceito na publicação Cloudflare.

## Android e iPhone

A área /cliente usa a API do próprio domínio. Nos builds nativos, EXPO_PUBLIC_API_URL deve conter a origem HTTPS publicada. Publicar na Cloudflare não gera binários nem envia o aplicativo às lojas; veja mobile/README.md para essas etapas.

Fontes: [Workers Free](https://developers.cloudflare.com/workers/platform/pricing/), [limites de D1](https://developers.cloudflare.com/d1/platform/limits/), [comportamento ao atingir a cota](https://developers.cloudflare.com/d1/observability/debug-d1/).
