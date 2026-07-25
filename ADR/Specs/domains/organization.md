# Spec — Domínio Organização

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-005, ADR-013, ADR-014, ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md

## 1. Objetivo

Definir o Domínio Organização do Lub System: responsável por grupo empresarial, empresas, unidades, filiais, lojas, oficinas, centros de distribuição, departamentos, equipes, centros de resultado, hierarquia, capacidades organizacionais, configurações herdadas e escopo operacional.

Responde: qual é a estrutura do Grupo Premium Lub, quem pertence a quem, qual unidade pertence a qual empresa, qual departamento pertence a qual unidade, qual equipe pertence a qual departamento, qual unidade pode vender/emitir NF-e/possui estoque, qual centro de resultado deve receber a operação, qual configuração é herdada ou sobrescrita, e qual escopo o usuário pode acessar.

## 2. Limite de responsabilidade

Organização não assume permissão, pessoas, financeiro, fiscal, estoque ou vendas.

| Responsabilidade | Dono |
|---|---|
| Estrutura organizacional, árvore, unidades, departamentos, equipes, centros e capacidades | Domínio Organização / Organizational Engine |
| Autenticação, usuário técnico e identidade de login | Identity Service |
| Autorização, RBAC, ABAC e permissão por recurso | Permission & Security Service |
| Funcionário, cargo, jornada e perfil funcional | People Engine |
| Conta bancária, caixa e transações | Financial Engine |
| Perfil fiscal, séries e documentos fiscais | Fiscal Engine / Tax Service |
| Estoque, armazém, rua, rack e local físico | Stock Engine / Place |
| Venda, PDV e orçamento | Commercial Engine |
| Arquivos e imagens de unidades | File Service |
| Busca de unidades/departamentos | Search Service |
| Auditoria | Audit Service |

## 3. Problema

ERPs tradicionais geralmente tratam empresa, filial, loja, departamento e equipe como estruturas fixas, gerando: dificuldade para mudar a estrutura da empresa, empresa/filial/unidade duplicadas em vários módulos, permissão por unidade inconsistente, fiscal e financeiro usando leituras diferentes de empresa, dashboards consolidados com regras escondidas, cadastro de departamentos sem relação clara com pessoas e processos, novas unidades exigindo alteração de código, centros de resultado confundidos com departamentos, e herança de configuração feita manualmente.

O Domínio Organização deve ser a base comum de escopo, hierarquia e governança estrutural.

## 4. Decisão

Implementar um Organizational Engine baseado em nós organizacionais hierárquicos.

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

O sistema não deve depender de uma hierarquia fixa do tipo `Empresa → Filial → Departamento`. Essa estrutura pode existir, mas apenas como uma configuração possível dentro de uma árvore mais flexível.

## 5. Princípios

**5.1 Tudo acontece dentro de um nó organizacional** — venda, nota, estoque, transação, OS, ticket, meta e dashboard carregam contexto organizacional.

**5.2 Tipo de unidade não deve virar tabela fixa** — grupo, empresa, filial, loja, oficina, CD, departamento e equipe são tipos de nó; novos tipos podem surgir sem alterar a estrutura central.

**5.3 Hierarquia deve ser flexível** — uma unidade pode ser empresa jurídica hoje e filial amanhã; o sistema suporta crescimento, reorganização e novas marcas sem quebrar domínios.

**5.4 Configuração pode ser herdada** — um nó pode herdar do pai: plano de contas, tabela de preço, série fiscal, política de desconto, centro de resultado, horário de funcionamento, impressora, conta bancária padrão, regras de aprovação.

**5.5 Sobrescrita precisa ser explicável** — quando uma configuração difere da herdada, o sistema mostra origem, valor herdado, valor sobrescrito, responsável, motivo e data.

**5.6 Centro de resultado não é departamento** — departamento representa estrutura humana/operacional; centro de resultado representa leitura gerencial/financeira. Podem se relacionar, mas não são a mesma entidade.

**5.7 Organização é base de permissão** — Permission usa a árvore organizacional para escopo: próprio usuário, carteira, equipe, departamento, unidade, empresa, grupo.

## 6. Capacidades

**6.1 Nós organizacionais** — criar, editar, ativar/inativar, definir tipo/pai, mover na hierarquia, definir código/nome/responsável/status/dados básicos/capacidades/configurações, consultar filhos e ancestrais.

**6.2 Tipos de nó iniciais** — grupo empresarial, empresa jurídica, filial, unidade, loja, oficina, centro de distribuição, escritório, depósito, departamento, equipe, área, centro administrativo, parceiro operacional.

**6.3 Capacidades organizacionais** — um nó pode declarar: vende, compra, emite documento fiscal, possui estoque, transfere estoque, executa serviço, possui financeiro/caixa/RH/atendimento/logística, consolida indicadores, permite portal externo.

**6.4 Configurações herdadas** — tabela de preço, regra de desconto, centro de resultado padrão, plano de contas, conta bancária padrão, série fiscal, perfil fiscal, horário de funcionamento, política de estoque, política de aprovação, canais de comunicação, templates, impressoras, parâmetros de dashboard.

**6.5 Centros de resultado** — criar, vincular unidade/departamento, definir hierarquia gerencial, ativar/inativar, usar em financeiro/compras/analytics, auditar alterações.

**6.6 Unidades e departamentos** — listar, abrir detalhe, vincular gestor/equipe/pessoas, consultar indicadores autorizados e processos vinculados.

**6.7 Escopo consolidado** — consolidar grupo/empresa/unidade/departamento, comparar unidades, filtrar por estrutura, aplicar escopo em dashboards, busca e IA.

## 7. Entidades principais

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

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Place | ADR-013 / Places |
| Relationship | ADR-014 / Relationships |
| Identity | ADR-017 |
| Funcionário/equipe | Pessoas+ |
| Permissões | Permission & Security |
| Perfil fiscal | Fiscal / Tax |
| Conta bancária | Financeiro |
| Estoque/local físico | Inventário |
| Arquivos/imagens | File Service |
| Indicadores | Analytics |

## 8. Lifecycles

**Nó organizacional:** `draft → active`
Estados alternativos: `inactive, under_reorganization, blocked, archived, merged, closed`

**Mudança organizacional:** `draft → submitted → approved → scheduled → applied`
Estados alternativos: `rejected, cancelled, rolled_back, failed`

**Configuração:** `inherited → overridden → active`
Estados alternativos: `deprecated, invalid, expired, reverted_to_parent`

**Centro de resultado:** `draft → active`
Estados alternativos: `inactive, merged, archived`

## 9. Modelagem de hierarquia

Cada nó tem no máximo um pai ativo na hierarquia principal. Um nó pode ter relacionamentos adicionais via Relationship, mas a árvore principal precisa ser simples para escopo e herança.

**Exemplo:**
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

O motor deve responder: ancestrais de um nó, descendentes de um nó, irmãos de um nó, nó raiz, unidade operacional mais próxima, empresa jurídica responsável, grupo controlador, departamentos de uma unidade, equipes de um departamento, usuários dentro do escopo.

## 10. Processos principais

**Criar nova unidade:** usuário cria nó → define tipo e pai → define capacidades → define dados fiscais/financeiros mínimos quando aplicável → define configurações herdadas ou sobrescritas → Permission cria/sugere escopos iniciais → Search indexa unidade → Analytics passa a considerar a unidade em projections.

**Mover unidade na hierarquia:** usuário solicita mudança → Organizational Engine calcula impacto → Permission valida ação → domínios afetados recebem simulação de impacto → mudança é aprovada → evento é publicado → read models são reconstruídos quando necessário.

**Alterar configuração herdada:** usuário abre configuração → sistema mostra origem herdada → usuário cria sobrescrita → Permission valida → auditoria registra valor anterior/novo e motivo → domínios afetados recebem evento.

**Abrir detalhe de unidade:** usuário seleciona unidade → Permission filtra dados pelo escopo → read model da unidade é carregado → UI exibe pessoas, departamentos, capacidades e indicadores → detalhes sensíveis ficam em drawer/abas autorizadas.

**Criar centro de resultado:** usuário cria centro → define hierarquia gerencial → vincula unidades/departamentos quando aplicável → Financeiro e Compras passam a consumir → Analytics passa a projetar resultados.

## 11. UI/UX operacional

**Página `/unidades`** — visão premium já estabelecida no projeto; lista/grid de unidades; filtros por tipo/status/estado-cidade/capacidade; busca por unidade, CNPJ, cidade, gestor ou capacidade; cards compactos de indicadores; detalhe de unidade ao clicar; sem substituir a UI antiga se ela for o padrão visual aprovado — melhorias devem preservar o estilo do projeto.

**Detalhe de unidade** — identificação, tipo, empresa jurídica, endereço, gestor, capacidades, departamentos, equipes, pessoas, fiscal resumido, financeiro resumido autorizado, estoque/logística quando aplicável, indicadores, timeline, auditoria.

**Departamentos** — página/detalhe mostra: nome, unidade, gestor, pessoas, equipes, metas, processos, indicadores, pendências, relação com permissão.

**Árvore organizacional** — visualização com hierarquia, capacidade por nó, configurações herdadas, escopo de permissão e impacto de mudanças.

**Fila de atenção `!`** — unidade sem gestor, unidade sem capacidade obrigatória, departamento sem pessoas, centro de resultado sem vínculo, configuração fiscal/financeira pendente, herança quebrada, mudança organizacional pendente.

**Leitura organizacional `?`** — explica de onde vem uma configuração, por que usuário pode ver uma unidade, qual impacto de mover unidade, diferença entre departamento e centro de resultado, quais domínios usam uma unidade, quais permissões são afetadas.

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

**Publicados:**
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

**Consumidos:**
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

## 14. Permissões

Mínimas: `organization.node.view, organization.node.create, organization.node.update, organization.node.move, organization.node.activate, organization.node.inactivate, organization.capability.view, organization.capability.manage, organization.setting.view, organization.setting.override, organization.setting.revert, organization.unit.view, organization.department.view, organization.department.manage, organization.result_center.view, organization.result_center.manage, organization.change_request.view, organization.change_request.approve, organization.export`.

Sensíveis: mover nó organizacional, alterar empresa jurídica de uma unidade, alterar capacidade fiscal/financeira, alterar centro de resultado, sobrescrever configuração herdada, inativar unidade, aprovar mudança organizacional, exportar estrutura.

## 15. Inteligência artificial

O Copiloto Organizacional responde com hierarquia, escopo, configurações e impacto, respeitando Permission.

Perguntas esperadas: "Por que vejo esta unidade?", "Qual configuração está sendo herdada?", "O que acontece se mover essa filial?", "Quais unidades podem emitir NF-e?", "Quais departamentos não possuem gestor?", "Qual centro de resultado está sem vínculo?", "Quais unidades aparecem no grupo?", "Essa equipe pertence a qual departamento?"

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

Resposta ruim: "A estrutura organizacional possui relações entre unidades."
Resposta melhor: "Você vê a Unidade Matriz porque seu usuário tem escopo `unit` nessa unidade e herda acesso ao Departamento Comercial abaixo dela. Você não vê Ananindeua porque ela pertence a outro ramo da árvore e não existe permissão de grupo para o seu papel."

## 16. Indicadores

Unidades ativas, empresas jurídicas ativas, departamentos ativos, equipes ativas, unidades sem gestor, departamentos sem gestor, centros de resultado ativos, centros sem vínculo, configurações sobrescritas, mudanças organizacionais pendentes, unidades com capacidade fiscal/estoque/venda, usuários por unidade, funcionários por departamento, indicadores consolidados por grupo/unidade.

## 17. Auditoria

Auditar: nó criado/alterado/movido/inativado, capacidade alterada, configuração sobrescrita/revertida, centro de resultado criado/alterado, departamento criado/alterado, gestor alterado, mudança aprovada, consulta de escopo sensível, exportação.

Dados obrigatórios: usuário, nó organizacional, tipo, pai anterior, pai novo, campo alterado, valor anterior, valor novo, motivo quando sensível, horário, correlation id.

## 18. Observabilidade

Métricas: `organization_tree_query_latency_ms, organization_scope_resolution_latency_ms, organization_setting_resolution_latency_ms, organization_node_move_count, organization_setting_override_count, organization_scope_snapshot_update_count, organization_tree_rebuild_latency_ms, organization_invalid_hierarchy_count`.

Alertas: hierarquia inválida, ciclo detectado na árvore, unidade ativa sem empresa jurídica quando exigido, unidade ativa sem gestor, configuração crítica ausente, escopo de permissão não resolvido, projection organizacional atrasada, alteração sensível fora do padrão.

## 19. Regras de consistência

Nó ativo precisa ter tipo, e pai (exceto raiz). Deve existir apenas uma raiz principal por grupo. Árvore não pode ter ciclo. Mover nó recalcula escopos e projections afetadas. Unidade que emite NF-e precisa de perfil fiscal aplicável. Unidade com financeiro precisa de configuração financeira mínima. Unidade com estoque precisa estar relacionada a locais de estoque. Departamento não substitui centro de resultado; centro de resultado pode se relacionar com departamento, mas tem lifecycle próprio. Configuração herdada informa origem; sobrescrita é auditada. Permission resolve escopo pelo Organizational Engine.

## 20. UI/UX esperada

Organização deve ser simples para consulta e rigorosa para mudança. Deve conter: página de unidades visualmente consistente com o projeto, detalhe de unidade moderno, detalhe de departamento, árvore organizacional para administração, drawer para configurações e impactos, ação `!` para pendências, ação `?` para leitura organizacional, indicadores compactos, foco em escopo e capacidade, confirmação forte para mudanças sensíveis.

Evitar: trocar UI aprovada sem necessidade, misturar departamento com centro de resultado, mostrar configurações fiscais/financeiras completas para usuário sem permissão, esconder origem de configuração herdada, permitir mudança estrutural sem impacto, usar unidade como texto solto em cada módulo, permitir hierarquia inconsistente.

## 21. Critérios de aceite

- Organizational Engine controla árvore, nós, tipos, capacidades e configurações.
- Domínios referenciam `organization_id`/`node_id` em vez de criar estrutura própria.
- Permission resolve escopo usando Organização.
- Unidades e departamentos têm detalhe operacional.
- Configurações herdadas e sobrescritas são explicáveis.
- Centros de resultado têm lifecycle separado de departamentos.
- Mudanças estruturais geram eventos e auditoria.
- Read models organizacionais alimentam Search, Analytics e IA.
- UI de `/unidades` preserva o estilo aprovado e abre detalhe ao selecionar unidade.
- IA explica acesso, herança e impacto sem violar permissão.

## 22. Fora de escopo nesta versão

Consolidação societária completa, contabilidade legal completa por empresa, governança jurídica de holding, gestão de franquias completa, múltiplos grupos independentes no mesmo deploy, reorganização automática por IA, MDM corporativo completo.

## 23. Próximos passos

1. Criar Spec do Platform Service Communication.
2. Criar Spec do Platform Service Approval.
3. Criar Spec do Platform Service Notification.
4. Mapear página `/unidades` contra este spec.
5. Revisar permissões por escopo organizacional em todos os domínios.