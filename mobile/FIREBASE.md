# PetSINA: Cloudflare + Firebase

O D1 continua sendo a fonte dos cadastros, pets, agenda e registros clínicos. Firebase oferece Authentication, FCM e Crashlytics. Não instalamos Firestore, Storage, Functions ou Analytics e não habilitamos faturamento.

## Criar o projeto gratuito

### Estado da configuração em 15/09/2026

O projeto `petsina-c9fab` está no plano Spark, com Email/Password e Google ativados. O provedor Google usa o nome público PetSINA e `sinasite99@gmail.com` como e-mail de suporte. Foram cadastrados Android e iOS (`com.sina.petsina`) e um aplicativo Web para a prévia. A configuração pública da prévia está no `.env` local ignorado, o Worker usa o mesmo ID de projeto e `petsina.josuefreire922.workers.dev` está autorizado no Authentication. Firebase Hosting não foi habilitado. O cliente Web do Google está informado em `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` para os builds nativos.

Os arquivos locais `mobile/google-services.json` e `mobile/GoogleService-Info.plist` foram baixados novamente após ativar o Google e passaram pela introspecção nativa do Expo. Eles e o `.env` permanecem ignorados pelo Git. Para o login Google funcionar no aplicativo Android instalado, ainda é necessário registrar no Firebase o SHA-1 do certificado usado pelo development build, EAS ou Google Play. A conta de serviço real foi validada via OAuth e seus campos necessários estão nos secrets `FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY` do Worker; a cópia JSON local foi removida. O FCM está pronto para Android, mas a entrega ainda deve ser verificada em um aparelho. APNs ainda requer uma conta Apple Developer. Não foi realizado um cadastro real com confirmação de e-mail; os testes de autorização anteriores usam tokens simulados.

1. Na [Firebase Console](https://console.firebase.google.com/), crie o projeto PetSINA. Desative Google Analytics nesta etapa e mantenha o plano Spark.
2. Em Authentication → Sign-in method, habilite Email/Password e Google. Configure os modelos de confirmação e recuperação de senha. O login do Google usa popup na prévia e o SDK nativo no Android/iOS; Apple continua dependendo da conta Apple Developer.
3. Cadastre um aplicativo Android com pacote **com.sina.petsina** e baixe `google-services.json`.
4. Cadastre um aplicativo iOS com bundle ID **com.sina.petsina** e baixe `GoogleService-Info.plist`.
5. Cadastre um aplicativo Web apenas para a prévia da mesma interface. Copie a configuração pública e autorize o domínio da prévia em Authentication → Settings → Authorized domains. Não habilite Firebase Hosting.
6. Copie `mobile/.env.example` para `mobile/.env`, preencha os campos públicos e os caminhos dos dois arquivos. Só então mude `EXPO_PUBLIC_FIREBASE_ENABLED=true`.
7. Adicione `FIREBASE_PROJECT_ID` a `vars` em `.cloudflare/production.json`. O ID deve ser o mesmo nos três aplicativos. Faça o deploy para aplicar as migrações e a configuração.

Configuração pública não é chave administrativa. Não coloque arquivos de conta de serviço, chaves privadas ou senhas em `EXPO_PUBLIC_*`, Git, mensagens ou ZIPs. Os arquivos nativos estão ignorados no Git.

## Login e vinculação

O app cria a conta no Firebase, envia confirmação de e-mail e permite recuperar senha. O servidor só aceita ID tokens RS256 assinados pelo Firebase, com projeto, emissor, validade e e-mail confirmado verificados. Um UID ou e-mail enviado pelo cliente não concede acesso.

Ao entrar, o tutor já recebe seu espaço pessoal e pode cadastrar os próprios pets com nome, espécie, raça, sexo e foto. Esses dados ficam nas tabelas `mobile_accounts` e `mobile_account_pets`, separados por UID do Firebase. Para acessar dados clínicos de um estabelecimento, o cliente usa uma vez o código emitido pela recepção. A vinculação UID → clínica → tutor fica em `mobile_firebase_links`. O consumo da mesma senha de convite é atômico, inclusive entre duas contas concorrentes. A recepção pode revogar a vinculação e os dispositivos via acesso já existente. O login anterior por código continua disponível.

O espaço pessoal não depende de uma clínica. A próxima etapa da integração relacionará cada pet criado pelo tutor aos prontuários mantidos separadamente pelos estabelecimentos, sem transferir a propriedade do perfil pessoal para a clínica.

O SDK nativo mantém a sessão Firebase no aparelho. A sessão D1 anterior permanece no SecureStore. A prévia Web usa a persistência local do Firebase, permitindo fechar e abrir novamente sem digitar a senha enquanto a sessão continuar válida.

Excluir a conta requer confirmação e senha novamente, exclui o usuário Firebase e remove suas vinculações/dispositivos do D1. Registros clínicos ficam com a clínica. Se a remoção do D1 falhar após excluir o usuário, tente novamente enquanto o ID token ainda for válido ou solicite revogação à recepção. A validação local de JWT não consulta revogação no Firebase: tokens emitidos anteriormente podem permanecer válidos até expirar; a remoção das vinculações corta o acesso aos registros imediatamente.

## Notificações nativas

O perfil oferece ativar/desativar notificações. O usuário concede permissão no aparelho; o token FCM é registrado no D1 junto ao UID, clínica, tutor e idioma. Rotação de token e troca de idioma atualizam o cadastro. Sair desativa o token no aparelho. A desvinculação remove dispositivos do vínculo. Tokens inativos há 90 dias não recebem envios; respostas FCM UNREGISTERED removem o cadastro.

Na Cloudflare, o emissor precisa dos secrets `FIREBASE_CLIENT_EMAIL` e `FIREBASE_PRIVATE_KEY`, de uma conta de serviço do mesmo projeto com permissão de envio FCM. Cadastre-os pelo armazenamento de secrets do Worker; nunca adicione essas credenciais a `vars` ou ao app. Envio usa OAuth2 e FCM HTTP v1, sem Firebase Functions. Ative a API Firebase Cloud Messaging no projeto. No iOS, configure também uma chave APNs em Project settings → Cloud Messaging; criar essa chave exige a conta Apple Developer.

Salvar/atualizar um agendamento ou vacinação envia um aviso genérico aos dispositivos vinculados, quando o emissor está configurado. Não incluímos nomes de pets nem detalhes clínicos na tela bloqueada. FCM não agenda lembretes futuros: os lembretes locais de uma hora antes continuam disponíveis no app. A entrega remota é best effort; uma falha não desfaz o atendimento salvo.

Notificações e Crashlytics funcionam em um build nativo com os módulos Firebase, não na prévia do navegador ou Expo Go. Depois de configurar, gere um development build e teste em Android e iPhone físicos antes de publicar nas lojas. Um novo build é necessário ao adicionar os arquivos nativos ou módulos.

## Diagnóstico opcional

Crashlytics começa com coleta desativada em `firebase.json`. O perfil permite ativar/desativar diagnóstico. Não adicionamos UID, e-mail, pets ou documentos aos relatórios. Desativar apaga relatórios ainda não enviados. Atualize a política de privacidade e as declarações das lojas antes de ativar o diagnóstico em produção.

## Verificação

- `npm run test:firebase`: assinatura, validade, projeto, e-mail confirmado e tokens falsificados.
- `npm run test:free`: testes isolados do Worker/D1, incluindo dois usuários disputando o mesmo convite, isolamento, dispositivos e remoção dos vínculos.
- `npm run test:i18n`: cobertura dos textos e troca de idioma.
- `npm --prefix mobile run typecheck`: interface e adaptadores nativos/Web.

Sem projeto/arquivos/secrets reais, as integrações externas ficam desativadas. Os testes usam chaves locais e respostas Google simuladas; não demonstram envio real de e-mail, push ou relatórios.

Referências: [Expo + Firebase](https://docs.expo.dev/guides/using-firebase/), [React Native Firebase](https://rnfirebase.io/), [validação de ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [preços](https://firebase.google.com/pricing).
