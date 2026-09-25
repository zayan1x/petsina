# PetSINA: estado do produto e validação local

Atualizado em 25/09/2026. **PetSINA é um único produto centrado no pet**: o app do tutor e o painel PetSINA Pro são duas interfaces do mesmo serviço. O perfil pessoal do animal pertence à conta do tutor; a clínica conserva seus próprios registros e só os dados de um pet vinculado são exibidos na sua linha do tempo.

| Visão | Estado no código | O que falta para considerar pronto |
| --- | --- | --- |
| 1. Um app, vida do pet em um lugar | App do tutor e CRM compartilham conta, agenda e vínculo de pet | Unificar comunicação e navegação do produto; medir uso real |
| 2. Pet como centro | Perfil pessoal, foto, nascimento, preferências, família, rotinas e memórias; histórico clínico vinculado de várias empresas | Migração de dados e controle de consentimento por vínculo mais completos |
| 3. MVP enxuto | Login, perfil, descoberta, estabelecimentos, reserva e CRM básico implementados | Testar de ponta a ponta com clínica e tutores reais; corrigir falhas observadas |
| 4. Primeiro parceiro hiperlocal | Onboarding de empresa, unidade, horários, equipe, identidade e divulgação disponíveis | Conseguir e acompanhar presencialmente a primeira clínica; não é algo que código comprove |
| 5. Pro R$219 / Founders R$119 | Painel e estrutura de planos existem, mas preços legados aparecem e não há cobrança | Definir oferta, elegibilidade Founders, contrato e ativar faturamento apenas após validação |
| 6. Internacional US$49 inicial | País, fuso, idioma e moeda por região têm base; preço local por país não foi comercialmente definido | Validar US$49 em teste e definir preços próprios nos demais países |
| 7. Marketplace | Busca de parceiros, serviços e disponibilidade integrada; busca de locais externos por Google Places | Estratégia e integração de agenda para não parceiros; distinguir parceiros na experiência |
| 8. Pet shops | Catálogo, estoque, pedido para retirada/entrega e pagamento direto ao estabelecimento implementados | Validar pedido real, confirmação pelo lojista, retirada/entrega e exceções; sem ERP fiscal |
| 9. Meu Pet | Perfil, foto, aniversário, agenda, peso clínico, memórias e rotina existem | Favoritos e histórico pessoal mais completos; PetSINA ID fica para depois |
| 10. Carteirinha PetSINA | Resumo de vacinas e compartilhamento em PDF; registros clínicos agora exibem a origem | Validar com profissionais; não tratar resumo como documento oficial ou prova de assinatura |
| 11. Espaço Pet | Não implementado | Inventário e curadoria de locais pet-friendly, depois mapa/filtros |
| 12. Adoção | Não implementada | Perfis de ONGs e animais; gestão de interessados é fase posterior |
| 13. Criadores/canis | Não implementado | Diretório de descoberta/contato e regras de publicação; **sem compra no app** |
| 14. Comunidade | Não implementada | Somente após retenção no núcleo do produto; exigir moderação e privacidade |
| 15. PetSINA Clube | Não implementado | Testar benefício real antes da assinatura B2C; R$19,90 é hipótese |
| 16. Visão global, validação local | Regionalização e isolamento por empresa/unidade têm base | Revisão jurídica/local, tradução completa, preços por mercado e operação local |

## Sequência de execução

1. **Uma clínica:** configurar unidade, serviços, equipe, horários e marca com o parceiro; criar tutores/pets com consentimento; fazer reservas reais e acompanhar cancelamento, atendimento e retorno. Registrar semanalmente reservas iniciadas, concluídas, falhas, comparecimento e tempo gasto pela recepção.
2. **Cinco clínicas:** resolver os problemas repetidos do fluxo de reserva, vínculo do pet e painel. Confirmar que cada unidade só lê e altera seus próprios dados.
3. **Dez clínicas:** testar onboarding sem acompanhamento intensivo, catálogo/pedidos com pet shops e disposição de pagar pelo Pro. Definir preço e Founders por contrato.
4. **Cinquenta clínicas e nova região:** automatizar suporte, cobrança e operações; só então priorizar Espaço Pet, adoção e outras frentes conforme demanda observada.

Não apresentar telas futuras como serviços ativos. Checkout Stripe, Club, PetSINA ID, assinatura digital, integrações de escrita e documentos oficiais requerem implementação e validação próprias.
