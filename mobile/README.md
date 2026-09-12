# PetSINA — aplicativo do tutor

Aplicativo nativo React Native + Expo SDK 57 para Android e iOS. Um único PetSINA nas lojas; nome, logotipo, cores, contatos e dados da clínica mudam conforme o vínculo do tutor. O painel administrativo continua na raiz do repositório.

## O que está implementado

- Início, pets e perfil; agenda com reservas de 30 minutos e verificação de conflitos no servidor.
- Vacinas, resumos de atendimentos finalizados, pesos e documentos emitidos, restritos aos pets do tutor.
- PDF gerado no aparelho e compartilhado pela interface do sistema; arquivos temporários removidos após compartilhar.
- Lembretes locais opcionais uma hora antes do cuidado; sem mensagens push remotas. Sincronização ao voltar ao app.
- Login por código aleatório de uso único, emitido no painel em **Configurações → App PetSINA**. Expira em 30 minutos. Sessão de 30 dias, revogável, armazenada com SecureStore no Android/iOS. O servidor guarda apenas hashes dos códigos/tokens.
- Modo de demonstração explícito, com dados fictícios em memória. A demonstração não grava no painel.

## Executar

Requer Node 22.13 ou posterior. Dentro de `mobile`:

```sh
npm ci
npm start
# prévia das telas no navegador
npm run web
# verificação
npm run typecheck
npm run export
```

Para testar funções nativas, use um development build ou Expo Go compatível com SDK 57. Notificações, armazenamento seguro e compartilhamento precisam de validação em Android/iPhone reais antes da loja. A prévia web mostra as telas e a demonstração; os lembretes dependem do app instalado. O token da prévia web fica apenas em memória.

## Conexão com o painel

1. Instale também as dependências do painel, aplique as migrações em `drizzle` e execute o servidor.
2. Copie `.env.example` para `.env` e defina `EXPO_PUBLIC_API_URL` com a origem da API, sem o sufixo `/api/mobile`. Reinicie o Expo após alterar variáveis.
3. No painel, selecione a clínica e entre em **Configurações → App PetSINA**. Gere um código para um tutor e entregue por um canal privado. Não publique códigos em issues, commits ou capturas de tela.
4. Cole o código no aplicativo. Ative reservas e configure abertura/encerramento no painel. Bloqueios da agenda devem cobrir dias sem atendimento, feriados e intervalos. Os horários seguem America/Sao_Paulo; a tela oferece os próximos 14 dias e a API limita a janela a 90 dias.

O backend implementado usa os mesmos dados D1 do painel e mantém acesso isolado por clínica e tutor. Rotas: `POST /api/mobile` (trocar código/reservar), `GET /api/mobile` (dados/horários), `DELETE /api/mobile` (sair deste dispositivo), `GET /api/mobile/file` (imagens permitidas). A emissão/revogação administrativa usa `POST /api/mobile/access`, protegido pelo login do painel.

**Hospedagem na Cloudflare:** a raiz foi adaptada para publicar diretamente em Workers com D1/R2 e login da equipe por Cloudflare Access. Os tutores continuam usando bearer tokens próprios. A área web é exportada junto do painel em `/cliente` e usa a API do mesmo domínio. A configuração e a publicação estão em [`../CLOUDFLARE.md`](../CLOUDFLARE.md). Depois do deploy, use a origem HTTPS do Worker como `EXPO_PUBLIC_API_URL` dos builds Android/iOS. Não proteja todo o Worker com Access, pois isso impediria a conexão do app nativo.

Em Android emulador, `10.0.2.2` aponta para o computador; celulares físicos precisam alcançar o servidor pela rede. Nunca use `localhost` como servidor de produção. A demonstração no navegador funciona sem servidor. Chamadas web entre origens exigem proxy/CORS restrito; o app nativo não depende de CORS.

## Gerar Android e iPhone

O projeto usa geração nativa contínua: `android/` e `ios/` são produzidos pelo Expo, não versionados. `eas.json` prepara APK de teste, simulador iOS e AAB/IPA de loja. Os identificadores iniciais são `com.sina.petsina`; confirme a disponibilidade nas contas da SINA antes do primeiro envio.

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform ios --profile preview
# após configurar ambiente production, backend e credenciais:
npx eas-cli build --platform all --profile production
```

O ambiente EAS `production` precisa de `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_PRIVACY_URL` e `EXPO_PUBLIC_SUPPORT_EMAIL`. A configuração impede gerar um release de loja sem esses valores. São públicos, portanto nunca coloque chaves privadas neles. `EAS_PROJECT_ID` é opcional se o EAS já gravou o ID no app.config.ts.

**Ainda não publicado e sem binários assinados:** faltam acesso às contas Google Play Console e Apple Developer/App Store Connect da SINA, vínculo do projeto Expo/EAS, assinatura dos builds, backend HTTPS acessível e política de privacidade publicada. Depois, testar em dispositivos, preparar capturas reais, informações de privacidade e instruções de acesso para revisão, enviar às lojas e aguardar aprovação. A geração em nuvem é possível a partir do Windows; compilação iOS local exige macOS/Xcode.

## Limites desta versão

Não há pagamentos no app, mensagens push remotas, modo offline para dados clínicos, cancelamento automático pelo tutor nem verificação de assinatura digital. Para cancelar ou alterar uma reserva, o tutor contata a clínica. A exclusão do acesso remove a sessão do aparelho; exclusão/correção de cadastro é solicitada à clínica pelo contato exibido. Dados clínicos não são apagados automaticamente. A política final e o processo público de solicitação de exclusão devem ser definidos pela SINA antes da publicação.

Referências: [Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/), [EAS Build](https://docs.expo.dev/build/setup/), [SecureStore](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/), [revisão da App Store](https://developer.apple.com/app-store/review/guidelines/).

## Verificações desta entrega

- TypeScript do painel e do app: aprovado.
- Build de produção do painel: aprovado, incluindo as três rotas mobile. O invólucro de build do plugin Sites falha ao localizar o npm neste Windows; o comando direto do projeto (`node scripts/run-framework.mjs build`) concluiu.
- Exportação do JavaScript de Android, iOS e web: aprovada. Isso não é um APK/IPA assinado nem substitui a validação em aparelhos.
- Configuração nativa e plugins Android/iOS: validados por `expo config --type introspect`.
- Integração com D1 local: código de uso único, isolamento entre tutores, documentos não publicados ocultos, reserva persistente, idempotência, conflitos, versão desatualizada, revogação e saída do aparelho aprovados. O teste reproduzível `node scripts/verify-mobile.mjs` é executado na raiz, com painel em `localhost:5173`, migrações aplicadas e a base local padrão do starter. Ele cria e remove apenas uma clínica exclusiva de teste.
- Prévia web respondeu HTTP 200. Interações nativas em aparelhos e revisão visual das lojas ainda pendentes.

O `npm audit` apontou 11 avisos moderados transitivos na cadeia de ferramentas Expo/Xcode, originados em `uuid`. O código de Xcode usa `uuid.v4`; o aviso reporta funções v3/v5/v6 com buffer. Não foi aplicado o downgrade incompatível sugerido pelo npm. Nenhum aviso alto/crítico foi reportado nessa verificação. Reavaliar dependências no preparo do release.

`LICENSE` preserva a licença do scaffold original da Expo; não define a política comercial da SINA.
