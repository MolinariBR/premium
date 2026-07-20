# Release 1 — Fundacao Operacional Comercial

Versao: 1.0  
Status: proposta de implementacao  
Data: 20/07/2026  
Base arquitetural: ADR-001, ADR-003, ADR-004, ADR-005, ADR-006, ADR-007, ADR-008, ADR-010, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/README.md

## 1. Objetivo

Definir a primeira implementacao estrutural do Premium Lub ERP.

Esta release nao deve ser tratada como MVP, prototipo ou versao simplificada.

Ela representa a primeira fatia real da plataforma, com arquitetura correta, contratos reutilizaveis e fundacao suficiente para sustentar os modulos seguintes.

O foco inicial sera o fluxo comercial operacional:

```text
Cliente
↓
Produto / Servico
↓
Preco / Margem / Comissao / Flex
↓
Disponibilidade de estoque
↓
Orcamento
↓
Venda
↓
Aprovacao quando necessario
↓
Eventos, auditoria, read models e notificacoes
```

## 2. Nao e MVP

O termo MVP nao deve ser usado para esta entrega.

Motivo:

- pode induzir implementacao compactada demais;
- pode justificar atalhos errados;
- pode reduzir dominios que precisam nascer com fronteiras claras;
- pode gerar mock solto em tela;
- pode atrasar a arquitetura real.

Esta release deve ser limitada em escopo, mas nao limitada em rigor.

O que fica limitado:

- quantidade de fluxos;
- quantidade de telas;
- quantidade de integracoes externas reais;
- volume de dados;
- automacoes completas.

O que nao pode ser limitado:

- separacao de responsabilidades;
- permissionamento no backend;
- auditoria de acoes sensiveis;
- fonte de verdade;
- eventos;
- read models;
- contratos;
- validação de regras essenciais;
- testes dos fluxos criticos.

## 3. Resultado esperado

Ao final da Release 1, o sistema deve permitir executar uma venda/orcamento comercial realista, com dados persistidos e arquitetura pronta para evoluir.

Resultado pratico:

- usuario autenticado;
- usuario vinculado a unidade;
- cliente selecionado;
- produtos e servicos pesquisaveis;
- preco calculado pelo Pricing Service;
- margem, comissao e Flex explicaveis;
- estoque consultado e reservado quando aplicavel;
- orcamento criado e convertido;
- venda criada e fechada;
- excecao comercial encaminhada para aprovacao;
- eventos publicados via outbox;
- auditoria registrada;
- read models atualizados;
- frontend consumindo API real;
- mocks apenas como seed/fixtures, nao como verdade da tela.

## 4. Stack da release

Stack recomendada para iniciar:

| Camada | Tecnologia |
|---|---|
| Backend | Node.js + TypeScript + NestJS |
| Adaptador HTTP | Fastify |
| Banco principal | PostgreSQL |
| ORM | Prisma |
| SQL avancado | SQL nativo quando Prisma nao for suficiente |
| Vetores | pgvector preparado, uso opcional nesta release |
| Cache | Redis |
| Filas | BullMQ |
| Eventos | Outbox Pattern + PostgreSQL |
| Validacao | Zod ou DTOs validados com contrato equivalente |
| API | OpenAPI / Swagger |
| Frontend | React + TypeScript + Vite |
| UI | Tailwind + shadcn/ui |
| Estado servidor frontend | TanStack Query |
| Testes backend | Vitest/Jest + Supertest |
| Testes E2E | Playwright |
| Ambiente local | Docker Compose |

## 5. Principios de implementacao

### 5.1 Monolito modular primeiro

A primeira implementacao deve ser um monolito modular.

Os modulos precisam ter fronteiras claras, mas nao devem nascer como microservicos.

Separacao fisica prematura aumenta complexidade sem resolver o problema principal.

### 5.2 Backend decide

Frontend pode melhorar experiencia, ocultar botoes e evitar erros simples.

Mas toda decisao sensivel deve ser validada no backend:

- permissao;
- preco;
- desconto;
- margem;
- Flex;
- reserva;
- fechamento;
- aprovacao;
- auditoria.

### 5.3 Mock vira seed

Dados mockados devem existir como:

- seed do banco;
- fixture de teste;
- payload de contrato;
- cenario de demonstracao.

Nao devem existir como regra real dentro de componentes de tela.

### 5.4 Read model nao substitui fonte da verdade

Telas podem consumir read models.

Operacoes de escrita devem ocorrer nos comandos dos dominios e Platform Services.

### 5.5 Eventos desde o inicio

Mesmo com poucos modulos implementados, eventos e outbox devem existir desde a primeira release.

Isso evita reescrever o coracao do sistema depois.

## 6. Escopo funcional

### 6.1 Entra na Release 1

Entram:

- autenticacao basica;
- usuario e sessao;
- escopo organizacional minimo;
- permissao por acao;
- auditoria basica;
- outbox;
- cache basico;
- clientes;
- produtos;
- servicos;
- marcas;
- categorias;
- fornecedores principais;
- imagens de produtos;
- tabela de preco;
- calculo de margem;
- calculo de comissao;
- saldo Flex;
- desconto;
- acrescimo acima da tabela;
- disponibilidade de estoque;
- chegada prevista;
- carrinho comercial;
- orcamento;
- venda;
- aprovacao de excecao comercial;
- notificacao interna de aprovacao;
- read models para PDV, cliente, produto, carrinho e historico comercial.

### 6.2 Nao entra na Release 1

Nao entram como fluxo completo:

- emissao real de NF-e;
- conciliacao bancaria real;
- folha completa;
- eSocial;
- marketplace real;
- WhatsApp real em producao;
- BI empresarial completo;
- motor de IA com acoes reais;
- app mobile completo;
- integracoes externas definitivas;
- contabilizacao completa.

Esses itens podem ter stubs, eventos, contratos ou seeds quando forem necessarios para preservar arquitetura.

## 7. Modulos obrigatorios

### 7.1 Platform Foundation

Modulos:

```text
identity
permission
organization
audit
outbox
cache
localization
observability
```

Responsabilidade:

- autenticar;
- resolver usuario;
- resolver unidade;
- validar acao;
- registrar auditoria;
- publicar eventos;
- cachear leituras seguras;
- resolver data/fuso/moeda;
- instrumentar logs e traces.

### 7.2 Commercial Domain

Responsabilidade:

- carrinho;
- orcamento;
- venda;
- canal;
- vendedor;
- lifecycle comercial;
- conversao de orcamento em venda;
- fechamento comercial.

### 7.3 CRM Domain

Responsabilidade:

- cliente;
- contatos;
- carteira;
- segmento;
- canal preferido;
- historico comercial para o PDV;
- contexto de recompra e relacionamento.

### 7.4 Product Catalog Domain

Responsabilidade:

- produto;
- servico;
- codigo;
- nome;
- imagem;
- categoria;
- marca;
- fornecedor principal;
- unidade de medida;
- elegibilidade para venda;
- flags de estoque, lote e validade.

### 7.5 Pricing Service

Responsabilidade:

- preco base;
- preco final;
- margem;
- desconto;
- acrescimo;
- comissao;
- Flex gerado;
- Flex usado;
- explicacao de preco;
- sinalizacao de aprovacao necessaria.

### 7.6 Inventory Domain

Responsabilidade:

- saldo;
- disponibilidade;
- reserva;
- chegada prevista;
- unidade alternativa;
- validade/lote quando aplicavel;
- custo snapshot para Pricing.

### 7.7 Approval Service

Responsabilidade:

- solicitacao de aprovacao;
- alçada;
- aprovador elegivel;
- decisao;
- justificativa;
- SLA;
- evento de aprovacao/rejeicao.

### 7.8 Notification Service

Responsabilidade:

- alerta interno;
- badge;
- fila de atencao;
- notificacao de aprovacao pendente;
- notificacao de excecao comercial;
- notificacao de venda bloqueada por regra.

## 8. Estrutura de pastas alvo

Estrutura recomendada:

```text
backend/
  apps/
    api/
    worker/
  packages/
    contracts/
    db/
    platform/
      identity/
      permission/
      organization/
      audit/
      outbox/
      cache/
      localization/
      observability/
      approval/
      notification/
      pricing/
    domains/
      commercial/
      crm/
      product-catalog/
      inventory/
    shared/
      errors/
      validation/
      logger/
      events/
      testing/

Frontend-user/
  src/
    pages/
    components/
    data/
    services/
    hooks/
    types/
```

Essa estrutura pode ser adaptada ao repositorio real, mas as fronteiras logicas devem ser preservadas.

## 9. Modelo de dados inicial

### 9.1 Foundation

Entidades minimas:

```text
user
session
role
permission_policy
permission_assignment
organization_node
organization_membership
audit_record
outbox_event
cache_policy
```

### 9.2 CRM

Entidades minimas:

```text
party
customer_profile
customer_contact
customer_address
customer_wallet_assignment
customer_preference
customer_credit_snapshot
customer_flex_balance
customer_commercial_history
```

### 9.3 Produto e Catalogo

Entidades minimas:

```text
catalog_item
catalog_product
catalog_service
catalog_category
catalog_brand
catalog_supplier_link
catalog_item_image
catalog_item_code
catalog_item_attribute
```

### 9.4 Pricing

Entidades minimas:

```text
price_table
price_table_item
pricing_rule
pricing_simulation
pricing_explanation
commission_rule
flex_rule
flex_ledger
margin_policy
```

### 9.5 Inventory

Entidades minimas:

```text
stock_location
stock_balance
stock_reservation
stock_movement
stock_lot
stock_cost_snapshot
stock_arrival_forecast
```

### 9.6 Commercial

Entidades minimas:

```text
commercial_cart
commercial_cart_item
commercial_quote
commercial_quote_item
commercial_sale
commercial_sale_item
commercial_channel
commercial_lifecycle
commercial_document_link
```

### 9.7 Approval e Notification

Entidades minimas:

```text
approval_request
approval_policy
approval_step
approval_decision
notification
notification_recipient
notification_rule
```

## 10. Read models iniciais

Read models obrigatorios:

```text
pdv_product_search_rm
pdv_customer_search_rm
pdv_cart_summary_rm
pdv_product_availability_rm
pdv_customer_context_rm
commercial_quote_summary_rm
commercial_sale_summary_rm
approval_inbox_rm
notification_counter_rm
seller_day_summary_rm
```

### 10.1 pdv_product_search_rm

Deve conter:

- codigo curto;
- tipo: produto/servico/kit;
- nome;
- nome curto;
- imagem principal;
- marca;
- categoria;
- fornecedor principal;
- preco exibivel;
- estoque disponivel;
- chegada prevista;
- elegibilidade para venda;
- tags de busca.

### 10.2 pdv_customer_context_rm

Deve conter:

- cliente;
- CPF/CNPJ;
- tipo: varejo/atacado;
- segmento;
- tabela de preco;
- limite disponivel;
- saldo Flex;
- canal preferido;
- contato principal;
- ultima compra;
- ticket medio;
- notas/documentos recentes;
- alertas comerciais.

### 10.3 pdv_cart_summary_rm

Deve conter:

- itens;
- subtotal;
- desconto;
- acrescimo;
- total;
- margem media;
- comissao estimada;
- Flex disponivel;
- Flex usado;
- Flex gerado;
- aprovacao necessaria;
- bloqueios.

## 11. Contratos HTTP iniciais

### 11.1 Auth e contexto

```text
POST /auth/login
POST /auth/logout
GET /me
GET /me/permissions
GET /me/organization-context
```

### 11.2 Busca PDV

```text
GET /pdv/search/products?q=&unit_id=&channel=
GET /pdv/search/customers?q=&unit_id=
GET /pdv/products/{item_id}/availability?unit_id=
GET /pdv/customers/{customer_id}/context?unit_id=
```

### 11.3 Carrinho

```text
POST /commercial/carts
GET /commercial/carts/{cart_id}
POST /commercial/carts/{cart_id}/items
PATCH /commercial/carts/{cart_id}/items/{item_id}
DELETE /commercial/carts/{cart_id}/items/{item_id}
POST /commercial/carts/{cart_id}/simulate-pricing
POST /commercial/carts/{cart_id}/apply-flex
POST /commercial/carts/{cart_id}/apply-discount
POST /commercial/carts/{cart_id}/reserve-stock
```

### 11.4 Orcamento

```text
POST /commercial/quotes
GET /commercial/quotes/{quote_id}
POST /commercial/quotes/{quote_id}/revalidate
POST /commercial/quotes/{quote_id}/convert-to-sale
POST /commercial/quotes/{quote_id}/cancel
```

### 11.5 Venda

```text
POST /commercial/sales
GET /commercial/sales/{sale_id}
POST /commercial/sales/{sale_id}/close
POST /commercial/sales/{sale_id}/cancel
GET /commercial/sales
```

### 11.6 Approval e Notification

```text
GET /approval/inbox
GET /approval/requests/{request_id}
POST /approval/requests/{request_id}/approve
POST /approval/requests/{request_id}/reject
GET /notifications
GET /notifications/unread-count
POST /notifications/{notification_id}/read
```

## 12. Eventos iniciais

Eventos obrigatorios:

```text
auth.user_logged_in
commercial.cart_created
commercial.cart_item_added
commercial.cart_item_removed
commercial.cart_pricing_simulated
commercial.quote_created
commercial.quote_revalidated
commercial.quote_converted
commercial.sale_created
commercial.sale_closed
commercial.sale_cancelled
pricing.margin_exception_required
pricing.flex_usage_requires_approval
inventory.reservation_created
inventory.reservation_released
approval.request_created
approval.request_approved
approval.request_rejected
notification.created
audit.record_created
```

Todos os eventos de negocio devem passar por outbox.

## 13. Fluxos obrigatorios

### 13.1 Login e contexto

Fluxo:

```text
Usuario faz login
↓
Identity valida credenciais
↓
Permission resolve papeis
↓
Organization resolve unidade ativa
↓
Audit registra login
↓
Frontend recebe contexto operacional
```

Critico:

- login nao deve depender de mock;
- frontend deve saber usuario, unidade e permissoes;
- permissao final permanece no backend.

### 13.2 Busca de cliente

Fluxo:

```text
Usuario pesquisa cliente
↓
Search/read model retorna lista compacta
↓
Usuario seleciona cliente
↓
CRM retorna contexto comercial autorizado
↓
Carrinho recebe customer_id
```

Critico:

- resultado de busca nao deve mostrar detalhes sensiveis demais;
- contexto completo fica abaixo da busca ou em drawer;
- limite, credito e Flex respeitam permissao.

### 13.3 Busca de produto

Fluxo:

```text
Usuario pesquisa produto/servico
↓
Product Search RM retorna itens
↓
Inventory RM informa disponibilidade
↓
Pricing simula preco exibivel
↓
Usuario adiciona item ao carrinho
```

Critico:

- produto e servico devem conviver;
- codigo deve ser curto: PRD-0014, SRV-0543;
- imagem deve vir de File/Catalog;
- estoque e chegada prevista devem estar visiveis.

### 13.4 Carrinho

Fluxo:

```text
Item entra no carrinho
↓
Commercial valida lifecycle
↓
Pricing recalcula total, margem, comissao e Flex
↓
Inventory valida disponibilidade
↓
Read model de carrinho atualiza
```

Critico:

- cada ajuste de quantidade recalcula precificacao;
- remover item atualiza totais;
- carrinho nao deve duplicar textos desnecessarios;
- informacoes de comissao/Flex aparecem em um lugar claro.

### 13.5 Excecao comercial

Fluxo:

```text
Usuario aplica desconto/Flex/acrescimo
↓
Pricing simula impacto
↓
Pricing indica se exige aprovacao
↓
BPO cria approval_request
↓
Notification alerta aprovador
↓
Aprovador decide
↓
Venda continua ou fica bloqueada
```

Critico:

- excecao nao pode ser aplicada apenas no frontend;
- aprovacao precisa de justificativa;
- vendedor deve entender motivo e impacto;
- aprovador ve contexto completo.

### 13.6 Orcamento para venda

Fluxo:

```text
Carrinho vira orcamento
↓
Orcamento recebe validade
↓
Pricing snapshot e preservado
↓
Antes de converter, preco/estoque sao revalidados
↓
Orcamento aprovado vira venda
```

Critico:

- orcamento antigo nao converte sem revalidar;
- divergencias aparecem claramente;
- usuario entende o que mudou.

### 13.7 Fechamento de venda

Fluxo:

```text
Usuario solicita fechamento
↓
Permission valida close_sale
↓
Pricing revalida preco
↓
Inventory reserva estoque
↓
Commercial fecha venda
↓
Outbox publica eventos
↓
Audit registra acao
↓
Read models atualizam
```

Critico:

- fechamento deve ser idempotente;
- estoque e preco sao revalidados no servidor;
- erro deve indicar proxima acao.

## 14. Regras comerciais iniciais

Regras obrigatorias:

- vendedor cria venda apenas no proprio escopo;
- gerente pode aprovar excecao conforme alçada;
- produto inativo nao pode ser vendido;
- servico inativo nao pode ser vendido;
- produto sem estoque pode entrar como orcamento, mas nao fechar venda sem regra especifica;
- item com chegada prevista deve exibir data;
- desconto abaixo da margem minima exige aprovacao;
- uso de Flex acima do limite exige aprovacao;
- acrescimo acima da tabela gera Flex conforme regra;
- comissao deve ser recalculada apos desconto/Flex;
- orcamento vencido exige revalidacao;
- venda cancelada nao pode gerar novo efeito sem fluxo de estorno futuro.

## 15. Permissoes iniciais

Permissoes minimas:

```text
auth.login
commercial.cart.create
commercial.cart.update
commercial.quote.create
commercial.quote.convert
commercial.sale.create
commercial.sale.close
commercial.sale.cancel
commercial.discount.apply
commercial.flex.apply
commercial.margin_exception.request
crm.customer.search
crm.customer.context.view
crm.customer.credit.view
catalog.item.search
catalog.item.view
inventory.availability.view
inventory.reservation.create
pricing.simulate
pricing.explain
approval.request.view
approval.request.approve
approval.request.reject
notification.view
audit.view_sensitive
```

## 16. Auditoria obrigatoria

Auditar:

- login;
- busca sensivel de cliente quando retornar credito;
- selecao de cliente;
- criacao de carrinho;
- aplicacao de desconto;
- uso de Flex;
- simulacao com excecao;
- solicitacao de aprovacao;
- decisao de aprovacao;
- reserva de estoque;
- fechamento de venda;
- cancelamento de venda;
- conversao de orcamento.

Nao auditar como evento de negocio cada leitura simples de produto publico interno.

## 17. Cache inicial

Cache permitido:

- permissoes resolvidas;
- contexto organizacional do usuario;
- busca de produto por curto periodo;
- busca de cliente por curto periodo;
- availability read model por TTL curto;
- carrinho summary read model;
- notification count;
- approval inbox count.

Regras:

- preco deve ser revalidado antes de fechar venda;
- estoque deve ser revalidado antes de reservar;
- permissao deve invalidar em mudanca de papel;
- dados financeiros/credito devem ter TTL curto;
- cache nao deve conter resposta sensivel sem escopo.

## 18. Seeds oficiais

Seeds devem representar cenario realista da Premium Lub.

### 18.1 Organizacao

Criar:

- Grupo Premium Lub;
- unidades comerciais;
- centros de resultado;
- departamentos iniciais;
- vendedores;
- gerente comercial;
- gerente financeiro;
- usuario admin.

### 18.2 Clientes

Criar:

- cliente varejo PF;
- cliente atacado PJ;
- oficina mecanica;
- frota/transportadora;
- cliente com credito ok;
- cliente com limite reduzido;
- cliente com recompra pendente;
- cliente sem cadastro completo.

### 18.3 Catalogo

Criar:

- lubrificantes;
- filtros;
- aditivos;
- servicos de oficina;
- kits;
- produtos com estoque;
- produtos sem estoque;
- produtos com chegada prevista;
- produto com lote/validade;
- produto inativo.

### 18.4 Pricing

Criar:

- tabela varejo;
- tabela atacado A;
- tabela oficina;
- regra de comissao;
- regra de margem minima;
- regra de Flex;
- regra de desconto por campanha;
- regra que exige aprovacao.

### 18.5 Estoque

Criar:

- saldo por unidade;
- reserva;
- chegada prevista;
- localizacao de estoque;
- custo medio;
- ultimo custo;
- lote com validade.

## 19. Frontend da Release 1

O `Frontend-user` deve consumir contratos reais ou mocks via camada de service compatível com API.

Telas impactadas:

- login;
- vendas;
- produtos e servicos;
- perfil funcional;
- notificacoes;
- aprovacoes/fila quando existir;
- analytics apenas como consumidor de read models quando necessario.

### 19.1 Pagina de vendas

A pagina de vendas deve ser focada em:

- PDV;
- orcamento;
- busca de cliente;
- busca de produto;
- carrinho;
- preco/margem/comissao/Flex;
- disponibilidade;
- detalhe em drawer;
- aprovacao quando necessario.

Nao deve duplicar:

- dashboard de desempenho do vendedor;
- historico/pipeline completo;
- cards de IA que pertencem a Analytics;
- dados de perfil do funcionario.

### 19.2 Produtos no PDV

Deve suportar:

- visao tabela;
- visao grid;
- imagem;
- codigo em coluna propria;
- nome sem duplicidade;
- marca;
- fornecedor;
- estoque;
- chegada prevista;
- botao de adicionar/remover;
- stepper de quantidade.

### 19.3 Cliente no PDV

Busca deve:

- encontrar cliente por nome, CPF/CNPJ, telefone ou segmento;
- carregar cliente selecionado abaixo da barra de busca;
- abrir drawer de detalhes;
- nao mostrar detalhe completo dentro do dropdown.

Drawer deve exibir:

- cadastro;
- contatos;
- tipo varejo/atacado;
- tabela;
- limite;
- Flex;
- historico de compras;
- documentos;
- preferencia de canal;
- notas comerciais;
- oportunidade.

## 20. Backend da Release 1

### 20.1 Camadas

Cada modulo deve separar:

```text
controller
application service
domain service
repository
dto/schema
events
read model updater
tests
```

### 20.2 Comandos e queries

Comandos alteram estado.

Queries leem read models ou fontes autorizadas.

Exemplos:

```text
AddCartItemCommand
ApplyFlexCommand
CreateQuoteCommand
ConvertQuoteToSaleCommand
CloseSaleCommand
RequestCommercialApprovalCommand

SearchPdvProductsQuery
SearchCustomersQuery
GetCustomerContextQuery
GetCartSummaryQuery
GetApprovalInboxQuery
```

### 20.3 Outbox

Toda escrita que publica evento deve gravar transacao e outbox no mesmo commit.

Worker processa outbox depois.

Falha de publicacao nao pode corromper a escrita.

## 21. Testes obrigatorios

### 21.1 Unitarios

Testar:

- calculo de preco;
- margem;
- comissao;
- Flex;
- regra de aprovacao;
- disponibilidade;
- permissao;
- periodo/localizacao;
- lifecycle de orcamento/venda.

### 21.2 Integracao HTTP

Testar:

- login;
- busca de produto;
- busca de cliente;
- criar carrinho;
- adicionar/remover item;
- aplicar desconto;
- aplicar Flex;
- criar orcamento;
- converter orcamento;
- fechar venda;
- aprovar/rejeitar excecao.

### 21.3 E2E

Fluxos Playwright:

- login e abrir vendas;
- buscar cliente atacado;
- adicionar produto com estoque;
- ajustar quantidade;
- aplicar desconto permitido;
- fechar venda;
- criar orcamento;
- converter orcamento;
- tentar desconto que exige aprovacao;
- aprovar como gerente;
- continuar venda.

## 22. Criterios de pronto

A Release 1 so deve ser considerada pronta quando:

1. Frontend nao depende de mock solto em componente para o fluxo principal.
2. Seeds oficiais reproduzem os cenarios comerciais.
3. Login retorna contexto de usuario, unidade e permissao.
4. PDV busca cliente e produto por API/service.
5. Carrinho recalcula totais no backend.
6. Pricing explica preco, margem, comissao e Flex.
7. Estoque informa disponibilidade e chegada prevista.
8. Excecao comercial cria approval_request.
9. Aprovacao altera o fluxo comercial.
10. Eventos sao gravados via outbox.
11. Auditoria registra acoes sensiveis.
12. Read models alimentam as telas principais.
13. Testes unitarios e HTTP cobrem os fluxos criticos.
14. E2E cobre pelo menos venda normal e venda com aprovacao.
15. OpenAPI documenta os contratos iniciais.

## 23. Ordem de implementacao recomendada

1. Criar workspace backend e Docker Compose.
2. Configurar PostgreSQL, Prisma, Redis e BullMQ.
3. Criar modulo de Identity/Auth.
4. Criar Organization minima.
5. Criar Permission Guard.
6. Criar Audit Service.
7. Criar Outbox.
8. Criar Cache wrapper.
9. Criar Localization basica.
10. Criar Catalog.
11. Criar CRM.
12. Criar Inventory availability.
13. Criar Pricing.
14. Criar Commercial cart.
15. Criar Quote.
16. Criar Sale.
17. Criar Approval.
18. Criar Notification.
19. Criar read model workers.
20. Conectar Frontend-user.
21. Criar testes E2E.
22. Refinar UI/UX com dados reais.

## 24. Riscos

| Risco | Tratamento |
|---|---|
| Release virar prototipo | Proibir mock solto e exigir persistencia real |
| Comercial absorver responsabilidades demais | Respeitar contratos com Pricing, Inventory, CRM e Approval |
| Frontend decidir regra sensivel | Backend como autoridade |
| Read model divergir da verdade | Outbox, workers e reconciliacao |
| Flex virar desconto informal | Ledger, regra e auditoria |
| Estoque vendido sem reserva | Revalidacao e reserva no fechamento |
| Aprovacao ficar paralela ao fluxo | BPO/Commercial deve bloquear ate decisao |
| Escopo crescer demais | Manter foco no fluxo comercial estrutural |

## 25. Decisoes adiadas

Ficam adiadas:

- provedor real de WhatsApp;
- emissao real de NF-e;
- conciliacao bancaria;
- app mobile;
- IA executando actions;
- motor fiscal completo;
- financeiro completo;
- integrações externas de producao;
- BI executivo completo;
- microservicos.

Essas decisoes nao devem bloquear a Release 1, desde que os contratos e eventos estejam preparados para evolucao.

## 26. Resultado arquitetural

Ao concluir esta release, o Premium Lub ERP deixa de ser apenas interface e documentacao.

Ele passa a ter:

- primeira fundacao backend real;
- dominio comercial funcional;
- Platform Services provados em fluxo concreto;
- dados persistidos;
- eventos;
- auditoria;
- read models;
- frontend conectado;
- caminho claro para Fiscal, Financeiro, Logistica, Pessoas e Analytics.

Essa e a ponte correta entre os ADRs e a implementacao.
