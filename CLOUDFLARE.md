# PetSINA na Cloudflare

O destino é **Cloudflare Workers**, com D1 para registros e R2 privado para anexos. O mesmo Worker entrega `/` (escolha de acesso), `/cliente` (app do tutor), `/clinica` (painel) e as APIs. Não é um projeto estático de Pages e não gera `.next/routes-manifest.json`.

## Preparação local

Requer Node >= 22.13. Instale as duas aplicações:

```sh
npm ci
npm --prefix mobile ci
npm run check:cloudflare
npm run test:access
```

`check:cloudflare` compila cliente e servidor usando recursos locais, com o login da equipe bloqueado. Não publica nada. Para conferir o resultado local, execute `npm start -- --port 8787` e `node scripts/verify-cloudflare-http.mjs`. O desenvolvimento habitual usa `npm run build:client` e `npm run dev`; o login fictício do Sites só existe nessa prévia local.

## Conectar a conta e os recursos

1. Entre pelo fluxo oficial `npx wrangler login` e confira a conta com `npx wrangler whoami`.
2. Confira recursos existentes antes de criar: `npx wrangler d1 list` e `npx wrangler r2 bucket list`. Para uma instalação nova, crie `petsina-db` com `npx wrangler d1 create petsina-db` e `petsina-files` com `npx wrangler r2 bucket create petsina-files`. Se houver várias contas, selecione a conta da SINA. O bucket deve permanecer privado; os arquivos são servidos pelas APIs autenticadas.
3. Em Workers & Pages, confira o subdomínio `workers.dev` da conta. A URL prevista é `petsina.<subdominio>.workers.dev`.
4. Configure Cloudflare Access conforme a seção seguinte.
5. Copie `cloudflare/production.example.json` para `.cloudflare/production.json`, substituindo conta, banco, bucket, domínio da equipe Access, AUD e e-mail administrador pelos valores reais. A pasta `.cloudflare` está fora do Git. Não coloque tokens de API nesse arquivo.

O provisionamento de recursos pode exigir habilitar produtos ou um meio de pagamento na conta. Uma alteração de plano precisa ser decidida pelo titular; o código não contrata planos.

## Login da equipe

Em Zero Trust, configure um provedor One-time PIN ou um provedor de identidade já usado pela SINA. Crie uma aplicação **Self-hosted** para o hostname do PetSINA e o caminho `/clinica`. Use uma política Allow que inclua apenas os e-mails liberados. Copie o Application Audience (AUD) para `CF_ACCESS_AUD` e a origem `https://<equipe>.cloudflareaccess.com` para `CF_ACCESS_TEAM_DOMAIN`.

Proteja somente a entrada da clínica. A home, `/cliente`, `/app-cliente/*` e `/api/mobile*` precisam continuar acessíveis sem uma sessão Access; os clientes usam códigos e sessões próprios. Evite habilitar a proteção de todo o Worker, que bloquearia o app nativo. Cadastre o hostname/caminho também no Access ao adicionar um domínio próprio.

O servidor verifica assinatura, emissor, audiência e validade do JWT da Cloudflare, recebido no cabeçalho ou cookie `CF_Authorization`. As APIs da equipe continuam exigindo essa identidade mesmo fora do caminho protegido. Cabeçalhos `oai-authenticated-user-*` enviados pela internet são ignorados nesse destino.

Somente `SINA_OWNER_EMAIL`, após login verificado, pode inicializar a administração de uma base nova. Outros profissionais precisam do e-mail liberado no Access **e** de vínculo ativo na equipe da clínica. Não altere o e-mail de inicialização como forma de transferir uma administração já existente.

## Publicar

```sh
npm run deploy:cloudflare
```

O comando valida a configuração, recompila, aplica as migrações versionadas ao D1 remoto e publica o Worker com os arquivos do cliente. Ele recusa a configuração fictícia de teste. As migrações adicionam tabelas; não enviam os dados locais. Uma base nova cria uma clínica fictícia Petvia no primeiro acesso do administrador, que pode criar a clínica real em Administração SINA.

Após publicar, confira a home e a área do cliente, entre em `/clinica`, gere um código de teste em Configurações → App PetSINA e valide a entrada do tutor. Confira também que arquivos privados e gravações anônimas são recusados. O script `verify-cloudflare-http.mjs` aceita `PETSINA_VERIFY_URL` com a origem HTTPS publicada para esses testes de recusa, sem inserir registros.

## Aplicativo das lojas

A versão web em `/cliente` usa a API do próprio domínio. Nos builds nativos, configure `EXPO_PUBLIC_API_URL` com a origem HTTPS publicada. O código Android/iOS está em `mobile/`; a publicação na Cloudflare não gera nem envia o aplicativo às lojas. As etapas de assinatura, testes em aparelhos e envio estão em `mobile/README.md`.

Referências: [Vinext no Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), [Access por hostname e caminho](https://developers.cloudflare.com/workers/configuration/cloudflare-access/), [validação do JWT](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/).
