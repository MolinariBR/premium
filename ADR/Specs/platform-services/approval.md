# Spec — Approval Service

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-006, ADR-008, ADR-017, ADR-018, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/audit.md, Specs/platform-services/communication.md

## 1. Objetivo

Definir o Approval Service do Premium Lub ERP.

Este Platform Service e responsavel por solicitacoes de aprovacao, politicas de alcada, roteamento de aprovadores, decisoes, delegacao, escalonamento, SLA, evidencias, comentarios, historico e auditoria de aprovacoes.

Ele atende aprovacoes de:

- desconto e margem;
- uso de saldo Flex;
- pedido de venda;
- orcamento;
- compra;
- pagamento;
- baixa financeira;
- cancelamento fiscal;
- correcao fiscal;
- alteracao cadastral sensivel;
- comissao;
- contrato;
- acao sensivel sugerida por IA;
- mudanca organizacional.

## 2. Limite de responsabilidade

Approval Service gerencia o ciclo de vida da aprovacao.

Ele nao executa o processo de negocio aprovado.

| Responsabilidade | Dono |
|---|---|
| Criar, rotear, decidir, delegar e escalar aprovacao | Approval Service |
| Definir se uma acao exige aprovacao | Dominio / Business Rules Engine |
| Coordenar o processo completo | Business Process Orchestrator |
| Definir proxima etapa operacional | Workflow Engine |
| Validar se usuario pode aprovar | Permission & Security |
| Registrar trilha de decisao | Audit Service |
| Notificar aprovadores e solicitantes | Communication Service |
| Armazenar anexos e evidencias | File Service |
| Gerar documento de aprovacao ou relatorio | Reporting & Print |
| Sugerir analise, risco ou resumo | AI Service |

## 3. Problema

Aprovacoes costumam nascer espalhadas em telas, planilhas, conversas e regras pontuais.

Isso gera:

- aprovacao sem trilha;
- desconto aprovado sem contexto de margem;
- compra aprovada sem comparativo;
- pagamento liberado sem alçada;
- cancelamento fiscal sem justificativa;
- aprovador incorreto por unidade ou cargo;
- SLA invisivel;
- dependencia de mensagens informais;
- dificuldade para auditar decisoes;
- IA sugerindo acoes sem governanca.

Approval Service deve transformar aprovacao em processo formal, contextual e auditavel.

## 4. Decisao

O Premium Lub ERP deve implementar Approval Service como Platform Service transversal.

Fluxo conceitual:

```text
Dominio ou BPO identifica necessidade de aprovacao
↓
Business Rules calcula regra, risco e politica aplicavel
↓
Approval Service cria approval_request
↓
Permission valida aprovadores elegiveis
↓
Communication notifica aprovadores
↓
Aprovador aprova, rejeita ou solicita ajuste
↓
Approval Service publica evento de decisao
↓
BPO / Workflow avanca, bloqueia ou retorna etapa
↓
Audit registra trilha completa
```

A aprovacao deve carregar snapshot do contexto no momento da solicitacao.

## 5. Principios

### 5.1 Aprovacao e decisao, nao execucao

Approval Service decide se uma solicitacao foi aprovada, rejeitada ou devolvida.

A execucao continua sendo responsabilidade do dominio, do BPO ou do Platform Service especializado.

### 5.2 Toda aprovacao precisa de contexto

Uma aprovacao deve informar:

- motivo;
- solicitante;
- unidade;
- recurso afetado;
- valor;
- margem;
- risco;
- regra violada;
- impacto previsto;
- evidencias;
- aprovadores exigidos.

### 5.3 Aprovador precisa ser elegivel

Nao basta ter acesso a tela.

O aprovador deve possuir permissao, escopo organizacional, alçada e ausencia de conflito de interesse.

### 5.4 Aprovacao deve ser auditavel

Toda decisao deve preservar:

- quem decidiu;
- quando decidiu;
- de onde decidiu;
- justificativa;
- dados antes da decisao;
- dados depois da decisao;
- permissao usada;
- politica aplicada.

### 5.5 IA nao aprova sozinha

IA pode explicar, resumir evidencias, simular impacto e preparar decisao.

Aprovacao efetiva deve passar por permissao explicita, politica formal e auditoria.

### 5.6 SLA deve ser parte do fluxo

Aprovacao pendente deve ter tempo esperado, aviso, escalonamento e responsavel de contingencia.

## 6. Capacidades

### 6.1 Solicitacoes

Deve permitir:

- criar solicitacao;
- submeter solicitacao;
- cancelar solicitacao;
- reabrir quando permitido;
- anexar evidencias;
- adicionar comentario;
- vincular documento;
- vincular transacao;
- vincular processo BPO;
- consultar historico;
- consultar pendencias por usuario, unidade e modulo.

### 6.2 Politicas de aprovacao

Deve permitir configurar:

- tipo de aprovacao;
- regra de elegibilidade;
- nivel de alcada;
- aprovacao simples;
- aprovacao em cadeia;
- aprovacao paralela;
- aprovacao por maioria;
- aprovacao obrigatoria por papel;
- aprovacao por valor;
- aprovacao por margem;
- aprovacao por risco;
- SLA por tipo;
- escalonamento;
- delegacao;
- bloqueio por conflito de interesse.

### 6.3 Decisoes

Deve permitir:

- aprovar;
- rejeitar;
- solicitar ajuste;
- delegar;
- escalar;
- expirar;
- aprovar em lote quando permitido;
- registrar justificativa obrigatoria;
- registrar divergencia;
- registrar decisao assistida por IA.

### 6.4 Fila de aprovacao

Deve oferecer fila por:

- minhas pendencias;
- pendencias da unidade;
- pendencias do cargo;
- pendencias vencidas;
- pendencias de alto risco;
- pendencias por processo;
- pendencias por valor;
- pendencias delegadas;
- pendencias escaladas.

### 6.5 Evidencias

Deve suportar:

- documentos;
- notas;
- imagens;
- contratos;
- XML;
- DANFE;
- comprovantes;
- cotacoes;
- comparativos;
- historico do cliente;
- historico do fornecedor;
- snapshot de margem;
- snapshot de estoque;
- simulacao de impacto.

## 7. Entidades

### 7.1 approval_request

Representa a solicitacao principal.

Campos minimos:

- `id`
- `type`
- `status`
- `business_domain`
- `business_process`
- `resource_type`
- `resource_id`
- `requester_user_id`
- `organization_scope`
- `reason`
- `risk_level`
- `priority`
- `amount`
- `currency`
- `margin_percent`
- `policy_id`
- `workflow_instance_id`
- `bpo_process_id`
- `context_snapshot_id`
- `sla_due_at`
- `created_at`
- `submitted_at`
- `closed_at`

### 7.2 approval_policy

Representa politica reutilizavel.

Campos minimos:

- `id`
- `name`
- `type`
- `status`
- `business_domain`
- `scope`
- `condition_expression`
- `approval_mode`
- `required_approver_roles`
- `required_approver_count`
- `amount_threshold`
- `margin_threshold`
- `risk_threshold`
- `sla_minutes`
- `escalation_policy`
- `created_at`
- `updated_at`

### 7.3 approval_step

Representa etapa de aprovacao.

Campos minimos:

- `id`
- `approval_request_id`
- `sequence`
- `mode`
- `status`
- `required_role`
- `assigned_user_id`
- `assigned_group_id`
- `started_at`
- `due_at`
- `decided_at`

### 7.4 approval_decision

Representa decisao tomada.

Campos minimos:

- `id`
- `approval_request_id`
- `approval_step_id`
- `decision`
- `decider_user_id`
- `decision_reason`
- `permission_decision_id`
- `ai_assistance_id`
- `created_at`

### 7.5 Outras entidades

```text
approval_comment
approval_attachment
approval_context_snapshot
approval_delegation
approval_escalation
approval_sla
approval_batch
approval_conflict
approval_policy_version
```

## 8. Lifecycle

### 8.1 Solicitacao

```text
draft
↓
submitted
↓
pending
↓
in_review
↓
approved
```

Estados alternativos:

```text
rejected
changes_requested
cancelled
expired
escalated
```

### 8.2 Etapa

```text
pending
↓
assigned
↓
decided
```

Estados alternativos:

```text
skipped
delegated
expired
escalated
```

## 9. Processos iniciais

### 9.1 Excecao comercial

Exemplos:

- desconto acima do permitido;
- margem abaixo do minimo;
- uso de Flex acima do limite;
- venda para cliente com risco financeiro;
- alteracao de tabela de preco.

Resultado esperado:

```text
commercial.discount_exception_requested
↓
approval.request_created
↓
approval.approved ou approval.rejected
↓
BPO continua ou bloqueia venda
```

### 9.2 Compra

Exemplos:

- pedido de compra acima da alcada;
- fornecedor com score baixo;
- compra emergencial;
- divergencia entre cotacoes;
- antecipacao de reposicao.

### 9.3 Financeiro

Exemplos:

- pagamento alto;
- baixa manual;
- desconto financeiro;
- juros removidos;
- renegociacao;
- conciliação divergente.

### 9.4 Fiscal

Exemplos:

- cancelamento de NF-e;
- carta de correcao;
- inutilizacao;
- emissao com alerta de compliance;
- reprocessamento fiscal sensivel.

### 9.5 Pessoas e organizacao

Exemplos:

- alteracao de cargo;
- mudanca de permissao;
- ajuste de comissao;
- aprovacao de folha;
- mudanca de centro de resultado;
- alteracao de unidade.

### 9.6 IA

Exemplos:

- executar acao sugerida;
- alterar regra;
- exportar dado sensivel;
- gerar comunicacao sensivel;
- simular impacto com dado restrito.

## 10. APIs conceituais

```text
GET /approval/requests
POST /approval/requests
GET /approval/requests/{request_id}
POST /approval/requests/{request_id}/submit
POST /approval/requests/{request_id}/approve
POST /approval/requests/{request_id}/reject
POST /approval/requests/{request_id}/request-changes
POST /approval/requests/{request_id}/cancel
POST /approval/requests/{request_id}/delegate
POST /approval/requests/{request_id}/escalate
GET /approval/inbox
GET /approval/policies
POST /approval/policies
PATCH /approval/policies/{policy_id}
GET /approval/policies/{policy_id}/versions
POST /approval/batches
POST /approval/batches/{batch_id}/approve
```

## 11. Eventos

### 11.1 Eventos publicados

```text
approval.request_created
approval.request_submitted
approval.request_assigned
approval.request_approved
approval.request_rejected
approval.request_changes_requested
approval.request_cancelled
approval.request_expired
approval.request_delegated
approval.request_escalated
approval.sla_warning
approval.sla_breached
approval.policy_created
approval.policy_updated
approval.policy_archived
approval.batch_approved
```

### 11.2 Eventos consumidos

```text
commercial.discount_exception_requested
pricing.margin_exception_required
pricing.flex_usage_requires_approval
purchasing.order_pending_approval
financial.payment_pending_approval
financial.writeoff_requested
fiscal.cancel_requested
fiscal.correction_requested
organization.change_request_submitted
people.commission_statement_created
analytics.simulation_action_requested
ai.action_requires_approval
```

## 12. Permissoes

Permissoes iniciais:

```text
approval.request.view
approval.request.create
approval.request.submit
approval.request.cancel
approval.request.approve
approval.request.reject
approval.request.delegate
approval.request.escalate
approval.request.comment
approval.request.attach
approval.inbox.view
approval.batch.approve
approval.policy.view
approval.policy.manage
approval.sensitive.view
approval.export
```

Regras:

- Solicitante nao deve aprovar a propria solicitacao quando houver conflito.
- Aprovador deve estar dentro do escopo organizacional da solicitacao.
- Aprovacao por valor deve respeitar alcada do cargo ou papel.
- Aprovacao financeira deve considerar conta, unidade e centro de resultado.
- Aprovacao fiscal deve considerar papel fiscal autorizado.
- Aprovacao assistida por IA deve registrar `ai_assistance_id`.

## 13. IA e MCP

### 13.1 Papel da IA

IA pode:

- explicar por que a aprovacao foi exigida;
- resumir evidencias;
- comparar com historico;
- apontar riscos;
- sugerir decisao;
- simular impacto;
- preparar resposta ao solicitante;
- montar checklist para aprovador.

IA nao deve:

- aprovar sem Permission Guard;
- ignorar politica de alcada;
- executar processo aprovado diretamente;
- ocultar risco ou justificativa;
- acessar evidencia sem permissao.

### 13.2 Tools conceituais

```text
approval_list_inbox
approval_get_request
approval_get_policy
approval_explain_request
approval_summarize_evidence
approval_check_user_eligibility
approval_prepare_decision
approval_simulate_impact
approval_list_history
```

### 13.3 Exemplo de resposta esperada

Pergunta:

```text
Por que essa venda precisa de aprovacao?
```

Resposta esperada:

```text
Essa venda precisa de aprovacao porque o desconto reduz a margem para 18%,
abaixo do minimo de 24% da Tabela Atacado A. O cliente esta com credito ok,
mas o uso de Flex soma R$ 420,00 e ultrapassa o limite automatico da unidade.
O aprovador elegivel e gerente_unidade da Matriz. Se aprovado, a comissao
estimada do vendedor cai R$ 12,40.
```

## 14. UI/UX esperada

### 14.1 Fila de aprovacao

A interface deve priorizar leitura rapida:

- risco;
- valor;
- modulo;
- solicitante;
- unidade;
- SLA;
- motivo;
- acao esperada.

### 14.2 Drawer de aprovacao

O drawer deve exibir:

- resumo da solicitacao;
- impacto financeiro;
- regra aplicada;
- aprovadores exigidos;
- linha do tempo;
- evidencias;
- historico do recurso;
- comentarios;
- permissoes usadas;
- botoes de decisao.

Botoes esperados:

- Aprovar.
- Rejeitar.
- Solicitar ajuste.
- Delegar.
- Escalar.

### 14.3 Indicadores

Cards sugeridos:

- Pendentes.
- Vencidas.
- Valor em aprovacao.
- Tempo medio de decisao.
- Rejeitadas no periodo.
- Aprovadas com ressalva.

### 14.4 Atalhos

Padrao visual recomendado:

- `!` para fila de atencao.
- `?` para leitura e explicacao.
- tres pontos para acoes secundarias.
- drawer para detalhe completo.

## 15. Observabilidade

Metricas minimas:

- aprovacoes criadas por tipo;
- aprovacoes pendentes por SLA;
- tempo medio de aprovacao;
- taxa de rejeicao;
- taxa de solicitacao de ajuste;
- aprovacoes escaladas;
- aprovacoes delegadas;
- aprovacoes vencidas;
- erro ao rotear aprovador;
- conflito de interesse detectado.

Logs minimos:

- criacao de solicitacao;
- politica selecionada;
- aprovadores resolvidos;
- decisao registrada;
- notificacao disparada;
- escalonamento;
- delegacao;
- erro de permissao;
- erro de regra.

## 16. Auditoria

Toda aprovacao deve auditar:

- criacao;
- submissao;
- atribuicao;
- decisao;
- justificativa;
- comentario;
- anexo;
- delegacao;
- escalonamento;
- expiracao;
- alteracao de politica;
- acesso a evidencia sensivel.

O registro de auditoria deve carregar:

- `approval_request_id`;
- `policy_id`;
- `resource_type`;
- `resource_id`;
- `workflow_instance_id`;
- `bpo_process_id`;
- `permission_decision_id`;
- `correlation_id`;
- `trace_id`.

## 17. Criterios de aceite

1. Nenhuma aprovacao sensivel acontece apenas no frontend.
2. Toda solicitacao possui contexto, motivo, politica e status.
3. Toda decisao possui usuario, permissao, data e justificativa quando exigida.
4. Aprovador inelegivel nao consegue aprovar mesmo com acesso visual.
5. Solicitante nao aprova a propria solicitacao quando houver conflito configurado.
6. Approval publica eventos de lifecycle.
7. Communication e acionado apenas para notificar, nao para decidir.
8. Audit registra trilha completa.
9. IA consegue explicar solicitacoes sem executar decisao.
10. BPO consegue continuar ou bloquear processo a partir do evento de aprovacao.

## 18. Fora do escopo

Nao pertence ao Approval Service:

- calcular preco;
- calcular imposto;
- emitir nota fiscal;
- executar pagamento;
- reservar estoque;
- enviar mensagem diretamente ao provedor;
- definir permissao de usuario;
- substituir Workflow;
- substituir Business Rules;
- substituir BPO;
- manter cadastro de funcionarios.

## 19. Riscos

| Risco | Mitigacao |
|---|---|
| Aprovacao virar regra de negocio duplicada | Business Rules define necessidade; Approval gerencia decisao |
| Aprovador incorreto por escopo | Permission Guard obrigatorio |
| Processo parado por ausencia de aprovador | Delegacao, escalonamento e SLA |
| Aprovacao informal fora do sistema | Bloquear execucao sem approval_request aprovado |
| Excesso de aprovacoes travando operacao | Politicas graduais por risco, valor e margem |
| IA sugerir decisao arriscada | IA apenas assiste; decisao passa por permissao e auditoria |
| Auditoria incompleta | Audit Service obrigatorio em todos os eventos sensiveis |

## 20. Resultado esperado

Approval Service deve reduzir decisao informal, retrabalho e risco operacional.

O resultado esperado e uma camada unica de aprovacao capaz de atender Comercial, Financeiro, Fiscal, Compras, Pessoas, Organizacao e IA sem duplicar fluxo em cada modulo.
