# PetSINA Integration API v1

A primeira versão permite consultar os dados da empresa em outros sistemas. A API usa os mesmos registros do CRM e do aplicativo, respeitando a empresa associada à chave. Esta versão não cria, altera nem exclui registros.

Base de produção: `https://petsina-crm.josuefreire922.workers.dev/api/v1`

Contrato OpenAPI privado: `/api/v1/openapi.json` (fonte interna: `lib/integration-openapi.json`). Ele só abre com uma sessão autenticada do CRM ou com uma chave de integração ativa.

## Criar e usar uma chave

No CRM, um administrador abre **Configurações → Integrações**, identifica a integração, escolhe os dados que ela pode consultar e define a validade de 30, 90 ou 365 dias. Cada empresa pode ter até 20 chaves ativas.

A chave completa aparece somente após sua criação. Guarde-a nos segredos do servidor que fará a integração. O PetSINA armazena apenas seu hash; a lista do painel mostra um prefixo de identificação. Para substituir uma chave, crie outra, atualize o sistema consumidor e revogue a anterior.

Envie a chave no cabeçalho `Authorization`:

```sh
curl 'https://petsina-crm.josuefreire922.workers.dev/api/v1/pets?limit=50&page=1' \
  --header "Authorization: Bearer $PETSINA_API_KEY"
```

O formato da chave é `ps_live_` seguido por 32 caracteres aleatórios. Chaves não devem aparecer em parâmetros de URL, código de navegador ou aplicativo distribuído. As sessões de login do CRM e do aplicativo não substituem uma chave de integração.

A chave identifica exatamente uma empresa. Parâmetros `tenant` e `tenantId` são rejeitados nos endpoints privados. A revogação, o vencimento ou o bloqueio da empresa interrompem o acesso.

## Recursos e permissões

| Lista | Registro individual | Permissão | Campos retornados |
|---|---|---|---|
| `GET /pets` | `GET /pets/{id}` | `pets:read` | `id`, `name`, `tutorId`, `species`, `breed`, `sex`, `birth` |
| `GET /tutors` | `GET /tutors/{id}` | `tutors:read` | `id`, `name`, `email`, `phone` |
| `GET /appointments` | `GET /appointments/{id}` | `appointments:read` | `id`, `petId`, `date`, `time`, `duration`, `service`, `professional`, `unit`, `status`, `price`, `source` |
| `GET /units` | `GET /units/{id}` | `units:read` | `id`, `name`, `address` |
| `GET /services` | `GET /services/{id}` | `services:read` | `id`, `name` |

Os campos de texto ausentes são retornados como `""`. `duration` e `price` são números; duração é expressa em minutos e preço em reais. A data de nascimento usa `YYYY-MM-DD`, quando informada. As referências `petId` e `tutorId` são identificadores dos registros da empresa. Em agendamentos, `unit` e `professional` são nomes, não identificadores.

Não são exportados CPF, observações internas, fotos privadas, prontuários, diagnósticos, medicamentos, credenciais da equipe ou registros de auditoria. Os dados de contato dos tutores exigem a permissão específica `tutors:read`.

`services` apresenta o catálogo de tipos de serviço suportados pelo plano da empresa; não representa disponibilidade de horários, profissionais, habilitação para reserva ou tabela de preços. Os identificadores são `consultation`, `follow-up`, `vaccination`, `exam`, `grooming`, `bath`, `haircut` e `pet-shop`. Os quatro primeiros pertencem ao plano Clínico. Os nomes permanecem em português, como os registros do CRM.

## Paginação e filtros

Todas as listas aceitam `page` (padrão `1`), `limit` (padrão `50`, máximo `100`) e `revision` (opcional). Os valores devem ser inteiros positivos. Não repita um parâmetro. Parâmetros não documentados são rejeitados.

`GET /pets` também aceita `tutorId` para filtrar pelo identificador do tutor.

`GET /appointments` também aceita:

| Parâmetro | Valor |
|---|---|
| `from` | Data inicial inclusiva, `YYYY-MM-DD` |
| `to` | Data final inclusiva, `YYYY-MM-DD` |
| `petId` | Identificador exato do pet |
| `unit` | Nome exato da unidade |
| `status` | `Agendado`, `Confirmado`, `Check-in`, `Triagem`, `Em atendimento`, `Concluído`, `Cancelado` ou `Faltou` |

Datas inexistentes e intervalos invertidos são rejeitados. Os filtros fornecidos são combinados. Os endpoints individuais recebem somente o identificador no caminho.

Exemplo de lista:

```json
{
  "data": [
    {"id":"pet-123","name":"Rex","tutorId":"tutor-456","species":"Canina","breed":"SRD","sex":"Macho","birth":"2020-02-29"}
  ],
  "meta": {"apiVersion":"v1","tenantId":"empresa-123","revision":42,"page":1,"limit":50,"total":1,"totalPages":1}
}
```

Um registro individual retorna `data` como objeto e `meta` com `apiVersion`, `tenantId` e `revision`.

Para exportar várias páginas, capture `meta.revision` na primeira resposta e envie esse valor nas seguintes. Se qualquer dado da empresa mudar, a API retorna `409`. Reinicie a exportação pela primeira página para trabalhar com uma revisão consistente. A revisão é da empresa inteira, não somente do recurso consultado. A API não fornece um histórico incremental de alterações.

## Limites e erros

Cada chave permite até 120 consultas por minuto. O controle fica no banco compartilhado e funciona entre instâncias do serviço. Ao receber `429`, aguarde os segundos indicados em `Retry-After` antes de tentar novamente. Respostas com dados ou erros de autenticação usam `Cache-Control: no-store`.

Os erros da API privada seguem o formato:

```json
{"error":{"code":"invalid_request","message":"Descrição do problema"}}
```

| Status | Significado |
|---|---|
| `400` | Parâmetro ou filtro inválido |
| `401` | Chave ausente, inválida, expirada ou revogada |
| `403` | Permissão insuficiente ou empresa indisponível |
| `404` | Recurso ou registro não encontrado na empresa |
| `405` | Método não permitido; os dados são somente leitura |
| `409` | A revisão da empresa mudou durante a consulta |
| `429` | Limite de consultas excedido |
| `503` | Serviço temporariamente indisponível |

## Administração das chaves

Os endpoints administrativos usam a sessão do CRM e exigem administrador da empresa. Uma chave de integração não pode administrar outras chaves. As operações POST exigem o cabeçalho `Origin` igual à origem do CRM.

- `GET /api/integrations/keys?tenantId={id}` retorna `{ "keys": [...] }`.
- `POST /api/integrations/keys` com `{ "tenantId":"...", "action":"create", "name":"Minha integração", "scopes":["pets:read"], "expiresInDays":30 }` retorna `201` com `{ "key": {...}, "secret":"ps_live_..." }`.
- `POST /api/integrations/keys` com `{ "tenantId":"...", "action":"revoke", "id":"..." }` retorna `{ "ok":true }`.

Os metadados de chave contêm `id`, `name`, `prefix`, `scopes`, `createdAt`, `expiresAt`, `lastUsedAt` e `revokedAt`. Os horários são timestamps Unix em segundos; último uso e revogação podem ser `null`. Os erros administrativos usam `{ "error":"Descrição do problema" }`.

## Verificação local

Execute `npm run check:cloudflare` antes de `node --experimental-strip-types scripts/verify-integrations.mjs`. A suíte usa o Worker compilado, migrações reais e um banco Miniflare isolado; não acessa dados de produção. Ela cobre autenticação, permissões, separação entre empresas, campos exportados, paginação, revogação, vencimento, métodos de escrita e limite concorrente de consultas.
