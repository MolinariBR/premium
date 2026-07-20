# Spec — Dominio Organizacao

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-005, ADR-013, ADR-014, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Dominio Organizacao do Premium Lub ERP.

Este dominio e responsavel por grupo empresarial, empresas, unidades, filiais, lojas, oficinas, centros de distribuicao, departamentos, equipes, centros de resultado, hierarquia, capacidades organizacionais, configuracoes herdadas e escopo operacional.

Ele responde:

- Qual e a estrutura do Grupo Premium Lub?
- Quem pertence a quem?
- Qual unidade pertence a qual empresa?
- Qual departamento pertence a qual unidade?
- Qual equipe pertence a qual departamento?
- Qual unidade pode vender?
- Qual unidade pode emitir NF-e?
- Qual unidade possui estoque?
- Qual centro de resultado deve receber a operacao?
- Qual configuracao e herdada?
- Qual configuracao foi sobrescrita?
- Qual escopo o usuario pode acessar?

## 2. Limite de responsabilidade

Organizacao nao deve assumir permissao, pessoas, financeiro, fiscal, estoque ou vendas.

| Responsabilidade | Dono |
|---|---|
| Estrutura organizacional, arvore, unidades, departamentos, equipes, centros e capacidades | Dominio Organizacao / Organizational Engine |
| Autenticacao, usuario tecnico e identidade de login | Identity Service |
| Autorizacao, RBAC, ABAC e permissao por recurso | Permission & Security Service |
| Funcionario, cargo, jornada e perfil funcional | People Engine |
| Conta bancaria, caixa e transacoes | Financial Engine |
| Perfil fiscal, series e documentos fiscais | Fiscal Engine / Tax Service |
| Estoque, armazem, rua, rack e local fisico | Stock Engine / Place |
| Venda, PDV e orcamento | Commercial Engine |
| Arquivos e imagens de unidades | File Service |
| Busca de unidades/departamentos | Search Service |
| Auditoria | Audit Service |

## 3. Problema

ERPs tradicionais geralmente tratam empresa, filial, loja, departamento e equipe como estruturas fixas.

Isso gera:

- dificuldade para mudar a estrutura da empresa;
- empresa, filial e unidade duplicadas em varios modulos;
- permissao por unidade inconsistente;
- fiscal usando uma leitura de empresa e financeiro usando outra;
- dashboards consolidados com regras escondidas;
- cadastro de departamentos sem relacao clara com pessoas e processos;
- novas unidades exigindo alteracao de codigo;
- centros de resultado confundidos com departamentos;
- heranca de configuracao feita manualmente.

O Dominio Organizacao deve ser a base comum de escopo, hierarquia e governanca estrutural.

## 4. Decisao

O Premium Lub ERP deve implementar um Organizational Engine baseado em nos organizacionais hierarquicos.

Fluxo conceitual:

```text
Grupo empresarial
↓
Nos organizacionais configuraveis
↓
Capacidades, configuracoes e relacionamentos
↓
Permission usa escopo organizacional
↓
Dominios executam processos dentro de um no
↓
Analytics, Search e IA consomem read models autorizados
```

O sistema nao deve depender de uma hierarquia fixa do tipo:

```text
Empresa → Filial → Departamento
```

Essa estrutura pode existir, mas deve ser apenas uma configuracao possivel dentro de uma arvore mais flexivel.

## 5. Principios

### 5.1 Tudo acontece dentro de um no organizacional

Venda, nota, estoque, transacao, OS, ticket, meta e dashboard precisam carregar contexto organizacional.

### 5.2 Tipo de unidade nao deve virar tabela fixa

Grupo, empresa, filial, loja, oficina, CD, departamento e equipe sao tipos de no.

Novos tipos podem surgir sem alterar a estrutura central.

### 5.3 Hierarquia deve ser flexivel

Uma unidade pode ser empresa juridica hoje e filial amanha.

O sistema deve suportar crescimento, reorganizacao e novas marcas sem quebrar dominios.

### 5.4 Configuracao pode ser herdada

Um no pode herdar configuracoes do pai:

- plano de contas;
- tabela de preco;
- serie fiscal;
- politica de desconto;
- centro de resultado;
- horario de funcionamento;
- impressora;
- conta bancaria padrao;
- regras de aprovacao.

### 5.5 Sobrescrita precisa ser explicavel

Quando uma configuracao for diferente da herdada, o sistema deve mostrar:

- origem da configuracao;
- valor herdado;
- valor sobrescrito;
- responsavel;
- motivo;
- data.

### 5.6 Centro de resultado nao e departamento

Departamento representa estrutura humana/operacional.

Centro de resultado representa leitura gerencial/financeira.

Eles podem se relacionar, mas nao devem ser a mesma entidade.

### 5.7 Organizacao e base de permissao

Permission usa a arvore organizacional para escopo:

- proprio usuario;
- carteira;
- equipe;
- departamento;
- unidade;
- empresa;
- grupo.

## 6. Capacidades

### 6.1 Nos organizacionais

Deve permitir:

- criar no;
- editar no;
- ativar/inativar;
- definir tipo;
- definir pai;
- mover na hierarquia;
- definir codigo;
- definir nome;
- definir responsavel;
- definir status;
- definir dados basicos;
- definir capacidades;
- definir configuracoes;
- consultar filhos;
- consultar ancestrais.

### 6.2 Tipos de no

Tipos iniciais:

- grupo empresarial;
- empresa juridica;
- filial;
- unidade;
- loja;
- oficina;
- centro de distribuicao;
- escritorio;
- deposito;
- departamento;
- equipe;
- area;
- centro administrativo;
- parceiro operacional.

### 6.3 Capacidades organizacionais

Um no pode declarar capacidades:

- vende;
- compra;
- emite documento fiscal;
- possui estoque;
- transfere estoque;
- executa servico;
- possui financeiro;
- possui caixa;
- possui RH;
- possui atendimento;
- possui logistica;
- consolida indicadores;
- permite portal externo.

### 6.4 Configuracoes herdadas

Deve permitir configurar e herdar:

- tabela de preco;
- regra de desconto;
- centro de resultado padrao;
- plano de contas;
- conta bancaria padrao;
- serie fiscal;
- perfil fiscal;
- horario de funcionamento;
- politica de estoque;
- politica de aprovacao;
- canais de comunicacao;
- templates;
- impressoras;
- parametros de dashboard.

### 6.5 Centros de resultado

Deve permitir:

- criar centro de resultado;
- vincular unidade;
- vincular departamento;
- definir hierarquia gerencial;
- ativar/inativar;
- usar em financeiro;
- usar em compras;
- usar em analytics;
- auditar alteracoes.

### 6.6 Unidades e departamentos

Deve permitir:

- listar unidades;
- abrir detalhe de unidade;
- listar departamentos;
- abrir detalhe de departamento;
- vincular gestor;
- vincular equipe;
- vincular pessoas;
- consultar indicadores autorizados;
- consultar processos vinculados.

### 6.7 Escopo consolidado

Deve permitir:

- consolidar grupo;
- consolidar empresa;
- consolidar unidade;
- consolidar departamento;
- comparar unidades;
- filtrar por estrutura;
- aplicar escopo em dashboards, busca e IA.

## 7. Entidades principais

### 7.1 Entidades do dominio

```text
organization_node
organization_node_type
organization_hierarchy
organization_capability
organization_setting
organization_setting_override
organization_cost_center
organization_result_center
organization_unit_profile
organization_department_profile
organization_team_profile
organization_scope_snapshot
organization_change_request
organization_calendar
organization_business_hours
```

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Place | ADR-013 / Places |
| Relationship | ADR-014 / Relationships |
| Identity | ADR-017 |
| Funcionario/equipe | Pessoas+ |
| Permissoes | Permission & Security |
| Perfil fiscal | Fiscal / Tax |
| Conta bancaria | Financeiro |
| Estoque/local fisico | Inventario |
| Arquivos/imagens | File Service |
| Indicadores | Analytics |

## 8. Lifecycles

### 8.1 No organizacional

```text
draft
↓
active
```

Estados alternativos:

```text
inactive
under_reorganization
blocked
archived
merged
closed
```

### 8.2 Mudanca organizacional

```text
draft
↓
submitted
↓
approved
↓
scheduled
↓
applied
```

Estados alternativos:

```text
rejected
cancelled
rolled_back
failed
```

### 8.3 Configuracao

```text
inherited
↓
overridden
↓
active
```

Estados alternativos:

```text
deprecated
invalid
expired
reverted_to_parent
```

### 8.4 Centro de resultado

```text
draft
↓
active
```

Estados alternativos:

```text
inactive
merged
archived
```

## 9. Modelagem de hierarquia

### 9.1 Regra base

Cada no deve ter no maximo um pai ativo na hierarquia principal.

Um no pode ter relacionamentos adicionais via Relationship, mas a arvore principal precisa ser simples para escopo e heranca.

### 9.2 Exemplo

```text
Grupo Premium Lub
├── Empresa Premium Lub MA
│   ├── Unidade Matriz
│   │   ├── Departamento Comercial
│   │   ├── Departamento Financeiro
│   │   └── Equipe Balcao
│   └── Centro de Distribuicao
└── Empresa Premium Auto Center
    └── Oficina Imperatriz
```

### 9.3 Consultas esperadas

O motor deve responder:

- ancestrais de um no;
- descendentes de um no;
- irmaos de um no;
- no raiz;
- unidade operacional mais proxima;
- empresa juridica responsavel;
- grupo controlador;
- departamentos de uma unidade;
- equipes de um departamento;
- usuarios dentro do escopo.

## 10. Processos principais

### 10.1 Criar nova unidade

1. Usuario cria no organizacional.
2. Define tipo e pai.
3. Define capacidades.
4. Define dados fiscais/financeiros minimos quando aplicavel.
5. Define configuracoes herdadas ou sobrescritas.
6. Permission cria ou sugere escopos iniciais.
7. Search indexa unidade.
8. Analytics passa a considerar a unidade em projections.

### 10.2 Mover unidade na hierarquia

1. Usuario solicita mudanca.
2. Organizational Engine calcula impacto.
3. Permission valida acao.
4. Dominios afetados recebem simulacao de impacto.
5. Mudanca e aprovada.
6. Evento e publicado.
7. Read models sao reconstruidos quando necessario.

### 10.3 Alterar configuracao herdada

1. Usuario abre configuracao.
2. Sistema mostra origem herdada.
3. Usuario cria sobrescrita.
4. Permission valida.
5. Auditoria registra valor anterior, novo e motivo.
6. Dominios afetados recebem evento.

### 10.4 Abrir detalhe de unidade

1. Usuario seleciona unidade.
2. Permission filtra dados pelo escopo.
3. Read model da unidade e carregado.
4. UI exibe pessoas, departamentos, capacidades e indicadores.
5. Detalhes sensiveis ficam em drawer/abas autorizadas.

### 10.5 Criar centro de resultado

1. Usuario cria centro.
2. Define hierarquia gerencial.
3. Vincula unidades/departamentos quando aplicavel.
4. Financeiro e Compras passam a consumir.
5. Analytics passa a projetar resultados.

## 11. UI/UX operacional

### 11.1 Pagina `/unidades`

Deve conter:

- visao premium ja estabelecida no projeto;
- lista/grid de unidades;
- filtros por tipo, status, estado/cidade e capacidade;
- busca por unidade, CNPJ, cidade, gestor ou capacidade;
- cards compactos de indicadores;
- detalhe de unidade ao clicar;
- sem substituir a UI antiga se ela for o padrao visual aprovado;
- melhorias devem preservar estilo do projeto.

### 11.2 Detalhe de unidade

Deve mostrar:

- identificacao;
- tipo;
- empresa juridica;
- endereco;
- gestor;
- capacidades;
- departamentos;
- equipes;
- pessoas;
- fiscal resumido;
- financeiro resumido autorizado;
- estoque/logistica quando aplicavel;
- indicadores;
- timeline;
- auditoria.

### 11.3 Departamentos

Pagina/detalhe de departamento deve mostrar:

- nome;
- unidade;
- gestor;
- pessoas;
- equipes;
- metas;
- processos;
- indicadores;
- pendencias;
- relacao com permissao.

### 11.4 Arvore organizacional

Deve existir visualizacao de arvore quando util:

- hierarquia;
- capacidade por no;
- configuracoes herdadas;
- escopo de permissao;
- impacto de mudancas.

### 11.5 Fila de atencao

Botao compacto `!` abre drawer com:

- unidade sem gestor;
- unidade sem capacidade obrigatoria;
- departamento sem pessoas;
- centro de resultado sem vinculo;
- configuracao fiscal pendente;
- configuracao financeira pendente;
- heranca quebrada;
- mudanca organizacional pendente.

### 11.6 Leitura organizacional

Botao compacto `?` explica:

- de onde vem uma configuracao;
- por que usuario pode ver uma unidade;
- qual impacto de mover unidade;
- diferenca entre departamento e centro de resultado;
- quais dominios usam uma unidade;
- quais permissões sao afetadas.

## 12. APIs conceituais

```http
GET /organization/nodes
POST /organization/nodes
GET /organization/nodes/{node_id}
PATCH /organization/nodes/{node_id}
POST /organization/nodes/{node_id}/activate
POST /organization/nodes/{node_id}/inactivate
POST /organization/nodes/{node_id}/move
GET /organization/nodes/{node_id}/ancestors
GET /organization/nodes/{node_id}/descendants
GET /organization/nodes/{node_id}/settings
PATCH /organization/nodes/{node_id}/settings
GET /organization/nodes/{node_id}/capabilities
PATCH /organization/nodes/{node_id}/capabilities
GET /organization/units
GET /organization/departments
GET /organization/result-centers
POST /organization/result-centers
GET /organization/scope
POST /organization/change-requests
POST /organization/change-requests/{request_id}/approve
```

## 13. Eventos

### 13.1 Eventos publicados

```text
organization.node_created
organization.node_updated
organization.node_activated
organization.node_inactivated
organization.node_moved
organization.capability_updated
organization.setting_overridden
organization.setting_reverted
organization.result_center_created
organization.result_center_updated
organization.department_created
organization.department_updated
organization.change_request_submitted
organization.change_request_approved
organization.change_applied
organization.scope_snapshot_updated
```

### 13.2 Eventos consumidos

```text
people.employee_created
people.employee_transferred
permission.role_assigned
financial.account_created
fiscal.issuer_profile_updated
inventory.location_created
commercial.sale_closed
analytics.projection_failed
file.available
```

## 14. Permissoes

Permissoes minimas:

- `organization.node.view`
- `organization.node.create`
- `organization.node.update`
- `organization.node.move`
- `organization.node.activate`
- `organization.node.inactivate`
- `organization.capability.view`
- `organization.capability.manage`
- `organization.setting.view`
- `organization.setting.override`
- `organization.setting.revert`
- `organization.unit.view`
- `organization.department.view`
- `organization.department.manage`
- `organization.result_center.view`
- `organization.result_center.manage`
- `organization.change_request.view`
- `organization.change_request.approve`
- `organization.export`

Permissoes sensiveis:

- mover no organizacional;
- alterar empresa juridica de uma unidade;
- alterar capacidade fiscal;
- alterar capacidade financeira;
- alterar centro de resultado;
- sobrescrever configuracao herdada;
- inativar unidade;
- aprovar mudanca organizacional;
- exportar estrutura.

## 15. Inteligencia artificial

O Copiloto Organizacional deve responder com hierarquia, escopo, configuracoes e impacto, respeitando Permission.

Perguntas esperadas:

- "Por que vejo esta unidade?"
- "Qual configuracao esta sendo herdada?"
- "O que acontece se mover essa filial?"
- "Quais unidades podem emitir NF-e?"
- "Quais departamentos nao possuem gestor?"
- "Qual centro de resultado esta sem vinculo?"
- "Quais unidades aparecem no grupo?"
- "Essa equipe pertence a qual departamento?"

Tools candidatas:

```text
organization_get_node
organization_get_tree
organization_get_scope
organization_get_settings
organization_explain_setting_inheritance
organization_simulate_move
organization_list_units
organization_list_departments
organization_list_result_centers
organization_explain_user_access
```

Resposta ruim:

```text
A estrutura organizacional possui relacoes entre unidades.
```

Resposta melhor:

```text
Voce ve a Unidade Matriz porque seu usuario tem escopo `unit` nessa unidade e herda acesso ao Departamento Comercial abaixo dela. Voce nao ve Ananindeua porque ela pertence a outro ramo da arvore e nao existe permissao de grupo para o seu papel.
```

## 16. Indicadores

Indicadores minimos:

- unidades ativas;
- empresas juridicas ativas;
- departamentos ativos;
- equipes ativas;
- unidades sem gestor;
- departamentos sem gestor;
- centros de resultado ativos;
- centros sem vinculo;
- configuracoes sobrescritas;
- mudancas organizacionais pendentes;
- unidades com capacidade fiscal;
- unidades com estoque;
- unidades com venda;
- usuarios por unidade;
- funcionarios por departamento;
- indicadores consolidados por grupo/unidade.

## 17. Auditoria

Auditar:

- no criado;
- no alterado;
- no movido;
- no inativado;
- capacidade alterada;
- configuracao sobrescrita;
- configuracao revertida;
- centro de resultado criado/alterado;
- departamento criado/alterado;
- gestor alterado;
- mudanca aprovada;
- consulta de escopo sensivel;
- exportacao.

Dados obrigatorios:

- usuario;
- no organizacional;
- tipo;
- pai anterior;
- pai novo;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- horario;
- correlation id.

## 18. Observabilidade

Metricas:

```text
organization_tree_query_latency_ms
organization_scope_resolution_latency_ms
organization_setting_resolution_latency_ms
organization_node_move_count
organization_setting_override_count
organization_scope_snapshot_update_count
organization_tree_rebuild_latency_ms
organization_invalid_hierarchy_count
```

Alertas:

- hierarquia invalida;
- ciclo detectado na arvore;
- unidade ativa sem empresa juridica quando exigido;
- unidade ativa sem gestor;
- configuracao critica ausente;
- escopo de permissao nao resolvido;
- projection organizacional atrasada;
- alteracao sensivel fora do padrao.

## 19. Regras de consistencia

- No ativo precisa ter tipo.
- No ativo precisa ter pai, exceto raiz.
- Deve existir apenas uma raiz principal por grupo.
- Arvore nao pode ter ciclo.
- Mover no deve recalcular escopos e projections afetadas.
- Unidade que emite NF-e precisa ter perfil fiscal aplicavel.
- Unidade com financeiro precisa ter configuracao financeira minima.
- Unidade com estoque precisa estar relacionada a locais de estoque.
- Departamento nao deve substituir centro de resultado.
- Centro de resultado pode se relacionar com departamento, mas tem lifecycle proprio.
- Configuracao herdada deve informar origem.
- Sobrescrita deve ser auditada.
- Permission deve resolver escopo pelo Organizational Engine.

## 20. UI/UX esperada

Organizacao deve ser simples para consulta e rigorosa para mudanca.

Deve conter:

- pagina de unidades visualmente consistente com o projeto;
- detalhe de unidade moderno;
- detalhe de departamento;
- arvore organizacional para administracao;
- drawer para configuracoes e impactos;
- acao `!` para pendencias;
- acao `?` para leitura organizacional;
- indicadores compactos;
- foco em escopo e capacidade;
- confirmacao forte para mudancas sensiveis.

O que evitar:

- trocar UI aprovada sem necessidade;
- misturar departamento com centro de resultado;
- mostrar configuracoes fiscais/financeiras completas para usuario sem permissao;
- esconder origem de configuracao herdada;
- permitir mudanca estrutural sem impacto;
- usar unidade como texto solto em cada modulo;
- permitir hierarquia inconsistente.

## 21. Criterios de aceite

Este Spec sera considerado implementado quando:

- Organizational Engine controlar arvore, nos, tipos, capacidades e configuracoes.
- Dominios referenciarem organization_id/node_id em vez de criar estrutura propria.
- Permission resolver escopo usando Organizacao.
- Unidades e departamentos tiverem detalhe operacional.
- Configuracoes herdadas e sobrescritas forem explicaveis.
- Centros de resultado tiverem lifecycle separado de departamentos.
- Mudancas estruturais gerarem eventos e auditoria.
- Read models organizacionais alimentarem Search, Analytics e IA.
- UI de `/unidades` preservar o estilo aprovado e abrir detalhe ao selecionar unidade.
- IA explicar acesso, heranca e impacto sem violar permissao.

## 22. Fora de escopo nesta versao

Nao sera definido agora:

- consolidacao societaria completa;
- contabilidade legal completa por empresa;
- governanca juridica de holding;
- gestao de franquias completa;
- multiplos grupos independentes no mesmo deploy;
- reorganizacao automatica por IA;
- MDM corporativo completo.

## 23. Proximos passos

1. Criar Spec do Platform Service Communication.
2. Criar Spec do Platform Service Approval.
3. Criar Spec do Platform Service Notification.
4. Mapear pagina `/unidades` contra este spec.
5. Revisar permissões por escopo organizacional em todos os dominios.
