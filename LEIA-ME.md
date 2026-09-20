# Projeto SINA · Gestão veterinária white label

Esta é a versão inicial funcional do aplicativo web para clínicas veterinárias e pet shops. Petvia é a marca fictícia usada para demonstrar a personalização de cada empresa.

Agora o projeto também inclui o **PetSINA**, aplicativo para os tutores usarem no Android e no iPhone. Ele reúne pets, agenda, vacinas, histórico e documentos, com a identidade de cada clínica. Seu código está na pasta `mobile`.

O endereço principal abre a landing page do PetSINA e oferece acesso ao login do painel. A prévia da experiência Android/iPhone continua em `/cliente`. O painel da equipe permanece separado em `/clinica`; nele, **Configurações → App PetSINA** permite gerar o código de acesso de um tutor e configurar reservas. A distribuição nas lojas depende das contas da SINA e da assinatura dos aplicativos. O preparo está explicado em `mobile/README.md`.

## Explorar o aplicativo

1. Abra o painel de visão geral para ver a agenda e os indicadores.
2. Em **Tutores e pets**, cadastre primeiro o tutor e depois o pet.
3. Em **Agenda**, crie um horário, faça o check-in e inicie o atendimento.
4. Em **Atendimentos**, preencha o prontuário; os rascunhos são salvos automaticamente após o login.
5. Em **Configurações → Marca e empresa**, altere nome, logotipo, cores e contatos. É possível ocultar a identificação SINA do rodapé.
6. Em **Administração SINA**, gerencie as empresas, planos e módulos. Cada empresa tem seus próprios cadastros.

O menu de perfil no canto superior direito permite ao administrador visualizar as áreas de cada função. Essa prévia visual não altera as permissões reais da conta. Os acessos reais são conferidos no servidor.

## Executar o código

Requer Node.js 22.13 ou mais recente, com npm. Extraia o ZIP e abra um terminal na pasta que contém `package.json`.

```sh
npm run install:ci
npm --prefix mobile ci
npm run build:client
npm run build
```

Na primeira execução, com o banco local ainda vazio, aplique a migração:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_reflective_boom_boom.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_elite_silver_samurai.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0002_cooing_toad.sql
```

Esse comando inicial não deve ser repetido sobre tabelas já criadas. Em seguida, inicie a prévia:

```sh
npm run dev
```

Abra o endereço informado no terminal, normalmente `http://localhost:5173/`. No desenvolvimento local, **Entrar na clínica** utiliza a identidade fictícia do ambiente de testes. Na Cloudflare Free, a equipe entra com códigos de uso único emitidos pela administração, com acesso por 7 dias.

## Arquivos incluídos

- `app/`: telas, formulários, estilos e rotas da API.
- `lib/`: regras de negócio, dados demonstrativos e estado da aplicação.
- `db/` e `drizzle/`: definição do banco e migrações.
- `components/`: componentes de interface e acessibilidade.
- `package.json` e `package-lock.json`: dependências e comandos.
- `README.md`: funcionalidades, verificações e limites técnicos.

O ZIP contém o código e as instruções. Dependências instaladas, credenciais, anexos enviados e dados do banco local não são incluídos.

## Estado da entrega

O código passou pela verificação TypeScript, pela compilação de produção e pelos testes locais dos principais fluxos de persistência e integridade. Não houve teste visual automatizado no navegador.

A hospedagem escolhida é a Cloudflare Free, sem ativação de R2, Zero Trust ou plano pago. O código e os comandos estão preparados; a configuração da conta e o envio estão descritos em `CLOUDFLARE.md`. O arquivo `.openai/hosting.json` preserva a identificação original do projeto, sem impedir a publicação direta na Cloudflare.

Este é um MVP demonstrativo. Login próprio da marca, WhatsApp, pagamentos online, assinatura digital, domínio personalizado e automações externas ainda precisam de integração. Os limites adicionais e os requisitos antes do uso comercial estão descritos em `README.md`.
