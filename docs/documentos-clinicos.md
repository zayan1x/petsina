# Documentos clínicos veterinários

O módulo prepara três modelos para impressão e **assinatura manuscrita pelo médico-veterinário**: receita simples, atestado sanitário ou de saúde animal e solicitação de exames. O registro fica arquivado no sistema com uma cópia dos dados utilizados na preparação, mas o código interno de verificação não é uma assinatura eletrônica nem comprova a autenticidade de um PDF não assinado. A clínica deve conservar sua via e entregar a via pertinente ao responsável pelo animal, conforme a regra aplicável a cada documento.

## Campos e validação

- Todos: data, estabelecimento e endereço, telefone/e-mail, paciente (nome, espécie, raça, sexo, idade/nascimento), responsável (nome, CPF, endereço), profissional ativo e CRMV. Os dados cadastrais faltantes impedem a preparação; a assinatura é colhida após a impressão.
- Atestado: finalidade, estado de saúde observado no exame, achados clínicos, medidas sanitárias oficiais verificadas, imunizações e eventuais restrições/validade. O sistema não preenche afirmações clínicas automaticamente.
- Receita simples: indicação clínica e, por medicamento, nome, concentração, apresentação, dose, via, frequência, duração, quantidade total e instruções. O veterinário deve verificar a adequação do tratamento e se o produto requer receituário especial.
- Solicitação de exames: exames, indicação clínica, amostra/modalidade, prioridade e orientações de preparo/coleta. Quando o procedimento exigir consentimento, a requisição não substitui o termo de consentimento do responsável.

Os registros preparados são imutáveis; uma correção gera um novo registro. Documentos pendentes de assinatura não aparecem no portal do responsável. O sistema **não emite notificação de receita de controle especial** nem assina documentos digitalmente. Um fluxo futuro de assinatura e disponibilização deve garantir autoria, autenticidade, integridade e confidencialidade antes de marcar um documento como emitido eletronicamente.

## Referências oficiais consultadas

- [CFMV, Resolução nº 1.321/2020, texto atualizado](https://manual.cfmv.gov.br/arquivos/resolucao/1321.pdf): arts. 3º a 5º e 10, especialmente identificação, assinatura, informações do animal e do responsável, atestado sanitário e consentimento para exames.
- [MAPA, orientações para cadastro de veterinários e notificações no SIPEAGRO](https://www.gov.br/agricultura/pt-br/assuntos/insumos-agropecuarios/insumos-pecuarios/produtos-veterinarios/versao-2019/cadastro-de-medicos-veterinarios): produtos veterinários sujeitos a controle especial usam notificação e cadastro próprios.

Esta implementação é um modelo operacional. A responsabilidade pelo conteúdo clínico, pela conferência de exigências específicas do produto/exame e pela assinatura permanece com o profissional habilitado.
