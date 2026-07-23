# Spec — Permission & Security Service

Versão: 0.1
Status: Proposta técnica inicial
Data: 20/07/2026
Base arquitetural: ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md

## 1. Objetivo

Definir o modelo de permissão, segurança e autorização do Lub System: como usuários, cargos, papéis, unidades, empresas, recursos, ações, IA, MCP e processos internos devem validar acesso antes de ler dados, executar comandos ou disparar fluxos de negócio.

O Permission & Security Service é um Platform Service transversal, consumido por: aplicações web, app mobile, APIs, Business Process Orchestrator, Workflow Engine, Business Rules Engine, Domain Engines, Platform Services, AI Service, MCP Server e integrações externas.

## 2. Problema

Em um ERP, permissão não pode ser resolvida apenas com menus visíveis no frontend: o usuário pode ter acesso a uma tela, mas não a todas as ações dentro dela.

Exemplos: ver vendas da própria unidade mas não de todas; criar orçamento mas não conceder desconto acima da margem; ver cliente mas não o limite de crédito; consultar NF-e mas não cancelar; ver dashboard executivo mas não exportar; perguntar à IA sobre vendas mas não receber dados de outra filial; abrir uma transação financeira mas não baixar ou alterar vencimento.

Sem um modelo central, as regras se espalham por componentes, rotas, hooks, serviços e telas, gerando duplicidade, falhas de segurança e comportamento inconsistente.

## 3. Decisão

Usar um modelo combinado:

```text
RBAC + ABAC + Escopo Organizacional + Permissao por Acao + Permissao por Recurso
```

RBAC define o que um papel normalmente pode fazer; ABAC ajusta a decisão usando contexto; o escopo organizacional limita empresa, unidade, setor e equipe; permissão por ação define comandos específicos; permissão por recurso define acesso ao dado ou entidade.

## 4. Princípios

**4.1 Permissão no backend sempre** — o frontend pode esconder ou desabilitar elementos, mas a decisão final acontece no backend; nenhuma ação sensível deve depender apenas de regra visual.

**4.2 IA segue a permissão do usuário** — se o usuário não pode ver um dado pela aplicação, a IA também não pode usá-lo na resposta. Vale para Chat Lub AI, Copiloto de Analytics, MCP tools, relatórios gerados por IA, explicações de indicadores e busca semântica com pgvector.

**4.3 Negação vence permissão** — em conflito, `deny > allow`. Ex.: um gerente pode estar explicitamente bloqueado de aprovar descontos acima de 20% durante uma auditoria, mesmo tendo o papel de gerente.

**4.4 Menor privilégio possível** — permissões concedidas pelo mínimo necessário para executar a função.

**4.5 Auditoria em ações sensíveis** — aprovar desconto, baixar transação, cancelar NF-e, alterar limite de crédito, exportar relatório, consultar dados financeiros sensíveis, executar ação via IA.

**4.6 Permissão deve ser explicável** — o sistema responde "por que este usuário pode ou não pode fazer isso?", indicando papel, escopo, política aplicada, recurso, ação e motivo da negativa ou autorização.

## 5. Conceitos principais

- **Subject** (quem solicita): usuário, funcionário, cliente, fornecedor, sistema externo, worker interno, AI Agent, MCP Tool.
- **Resource** (o que é protegido): venda, orçamento, cliente, produto, transação financeira, nota fiscal, estoque, unidade, relatório, dashboard, widget, documento, arquivo, conversa de IA.
- **Action** (operação solicitada): `view, list, create, update, delete, approve, cancel, export, download, print, send, simulate, apply_discount, close_sale, issue_invoice, settle_transaction, ask_ai, execute_tool`.
- **Scope** (limite organizacional/contextual): Grupo Premium Lub, empresa, unidade, departamento, equipe, própria carteira, próprio usuário, todos os registros.
- **Policy** (regra declarativa) — ex.: "Vendedores podem criar vendas na própria unidade"; "Gerentes podem aprovar descontos até 20%"; "Diretores podem ver indicadores consolidados do grupo"; "IA só pode consultar dados dentro do escopo do usuário solicitante".

## 6. Modelo de permissão

### 6.1 RBAC

Papéis iniciais recomendados:

| Papel | Descrição |
|---|---|
| admin_global | Administração técnica e configuração ampla |
| diretor | Visão executiva do grupo |
| gerente_unidade | Gestão operacional da unidade |
| gerente_financeiro | Gestão de transações, caixa, conciliação e relatórios financeiros |
| gerente_fiscal | Gestão fiscal, NF-e, compliance e documentos fiscais |
| gerente_estoque | Gestão de estoque, inventário, reposição e endereçamento |
| vendedor | PDV, orçamento, consulta de clientes e produtos |
| estoquista | Localização, separação, inventário e movimentação física |
| financeiro_operacional | Contas a pagar, contas a receber e conciliação |
| fiscal_operacional | Emissão, consulta e acompanhamento fiscal |
| rh_operacional | Pessoas, folha, eSocial e documentos internos |
| suporte | Chamados, triagem e acompanhamento |
| cliente_portal | Acesso externo limitado ao próprio relacionamento |
| fornecedor_portal | Acesso externo limitado a pedidos, documentos e pagamentos relacionados |

### 6.2 ABAC

Atributos comuns:

| Atributo | Exemplos |
|---|---|
| user.role | vendedor, gerente_unidade, diretor |
| user.department | Comercial, Financeiro, Fiscal |
| user.unit_id | Matriz, Imperatriz, Ananindeua |
| user.company_id | Empresa jurídica |
| user.status | ativo, suspenso, desligado |
| resource.type | sale, invoice, transaction, product |
| resource.unit_id | unidade dona do recurso |
| resource.owner_id | usuário responsável |
| resource.status | aberto, aprovado, cancelado, baixado |
| action | view, approve, cancel, export |
| risk_level | low, medium, high, critical |
| amount | valor financeiro |
| margin | margem da venda |
| discount | desconto aplicado |
| channel | web, mobile, api, ai, integration |
| time | horário da solicitação |

### 6.3 Escopo organizacional

| Escopo | Descrição |
|---|---|
| self | Apenas dados do próprio usuário |
| own_portfolio | Carteira de clientes ou vendas do usuário |
| team | Equipe direta |
| department | Departamento |
| unit | Unidade |
| company | Empresa |
| group | Grupo Premium Lub |
| external_relationship | Dados ligados ao cliente/fornecedor externo |

### 6.4 Permissão por ação

Cada ação relevante deve ser nomeada, ex.:

```text
sales.view
sales.create
sales.apply_discount
sales.close
sales.cancel
sales.convert_quote
sales.export

pricing.simulate
pricing.update_rule
pricing.approve_margin_exception

finance.transaction.view
finance.transaction.settle
finance.transaction.reopen
finance.transaction.export

invoice.view
invoice.issue
invoice.cancel
invoice.download_xml
invoice.download_pdf

ai.ask
ai.use_tool
ai.view_context
ai.generate_report
ai.execute_action
```

## 7. Matriz inicial de permissão

Ponto de partida — a implementação deve permitir configuração posterior.

| Módulo | Ação | Vendedor | Estoquista | Gerente Unidade | Financeiro | Fiscal | Diretor |
|---|---|---:|---:|---:|---:|---:|---:|
| Vendas | Criar venda | Sim | Não | Sim | Não | Não | Sim |
| Vendas | Aplicar desconto comum | Sim | Não | Sim | Não | Não | Sim |
| Vendas | Aprovar desconto alto | Não | Não | Sim | Não | Não | Sim |
| Vendas | Cancelar venda faturada | Não | Não | Condicional | Não | Condicional | Sim |
| Orçamento | Criar orçamento | Sim | Não | Sim | Não | Não | Sim |
| Estoque | Ver estoque | Sim | Sim | Sim | Condicional | Não | Sim |
| Estoque | Ajustar saldo | Não | Condicional | Sim | Não | Não | Sim |
| Financeiro | Ver transações | Não | Não | Condicional | Sim | Não | Sim |
| Financeiro | Baixar transação | Não | Não | Não | Sim | Não | Sim |
| Fiscal | Ver NF-e | Condicional | Não | Sim | Condicional | Sim | Sim |
| Fiscal | Emitir NF-e | Não | Não | Condicional | Não | Sim | Sim |
| Fiscal | Cancelar NF-e | Não | Não | Não | Não | Sim | Sim |
| Analytics | Ver unidade | Sim | Condicional | Sim | Sim | Sim | Sim |
| Analytics | Ver grupo | Não | Não | Não | Condicional | Condicional | Sim |
| IA | Perguntar sobre próprio contexto | Sim | Sim | Sim | Sim | Sim | Sim |
| IA | Perguntar sobre grupo | Não | Não | Não | Condicional | Condicional | Sim |
| IA | Executar ação sensível | Não | Não | Condicional | Condicional | Condicional | Sim |

## 8. Modelo de decisão

**Entrada:**
```json
{
  "subject": {
    "id": "usr_123",
    "type": "user",
    "roles": ["vendedor"],
    "company_id": "cmp_001",
    "unit_id": "unit_matriz",
    "department_id": "dept_comercial"
  },
  "action": "sales.apply_discount",
  "resource": {
    "type": "sale",
    "id": "sale_456",
    "company_id": "cmp_001",
    "unit_id": "unit_matriz",
    "owner_id": "usr_123",
    "status": "draft"
  },
  "context": {
    "channel": "web",
    "discount": 12,
    "margin": 28.4,
    "amount": 2982.6,
    "risk_level": "medium"
  }
}
```

**Saída (allow):**
```json
{
  "allowed": true,
  "effect": "allow",
  "reason": "Usuario vendedor pode aplicar desconto dentro do limite da politica comercial.",
  "policy_id": "pol_sales_discount_standard",
  "scope": "own_portfolio",
  "requires_approval": false,
  "audit_required": true
}
```

**Saída (deny):**
```json
{
  "allowed": false,
  "effect": "deny",
  "reason": "Desconto acima do limite permitido para o papel vendedor.",
  "policy_id": "pol_sales_discount_limit",
  "scope": "own_portfolio",
  "requires_approval": true,
  "approval_flow": "sales.high_discount.approval",
  "audit_required": true
}
```

## 9. API conceitual

**Verificar permissão** — `POST /platform/permissions/check`, usado por backend, BPO, MCP, AI Service e frontend em cenários de preflight.

**Listar permissões efetivas do usuário** — `GET /platform/permissions/effective-me`, usado para montar menus, desabilitar botões, ajustar filtros e definir escopo visual.

**Explicar permissão** — `POST /platform/permissions/explain`, usado por suporte, auditoria, UI administrativa e mensagens de bloqueio.

**Simular permissão** — `POST /platform/permissions/simulate`, usado por administrador para testar mudanças, validar política antes de publicar e simular impacto em usuários.

## 10. Modelo de dados sugerido

Tabelas principais:
```text
identity.users
identity.roles
identity.permissions
identity.role_permissions
identity.user_roles
identity.groups
identity.user_groups

platform.policies
platform.policy_rules
platform.policy_assignments
platform.permission_decisions
platform.permission_audit_logs
```

`platform.policies`: `id, code, name, description, status, effect, priority, valid_from, valid_until, created_at, updated_at`

`platform.policy_rules`: `id, policy_id, subject_selector, resource_selector, action_selector, condition_expression, effect, requires_approval, approval_flow, risk_level`

`platform.permission_decisions`: `id, subject_id, subject_type, action, resource_type, resource_id, decision, reason, policy_id, context_hash, created_at`

## 11. Frontend

O frontend consome permissões efetivas para melhorar UX, mas não é fonte de verdade.

| Estado | Comportamento visual |
|---|---|
| Usuário pode executar | Botão normal |
| Usuário não pode executar | Botão oculto ou desabilitado |
| Usuário pode solicitar aprovação | Botão visível com indicação de aprovação |
| Usuário pode ver parcialmente | Dados mascarados ou resumidos |
| Usuário não pode ver | Conteúdo removido da resposta e da UI |

Mensagem ruim: "Acesso negado." Mensagem melhor: "Você pode consultar vendas da sua unidade, mas esta venda pertence a outra unidade."

Componentes podem receber permissões efetivas:
```tsx
<Can action="sales.apply_discount" resource={sale}>
  <Button>Aplicar desconto</Button>
</Can>
```
Mas o backend deve validar novamente no comando.

## 12. IA e MCP

**Permission Guard obrigatório** — toda ferramenta MCP usada pela IA passa por ele:

```text
Pergunta do usuario
↓
AI Service identifica contexto
↓
MCP Tool candidata
↓
Permission Guard valida subject/action/resource/scope
↓
Tool executa apenas se permitido
↓
Resposta retorna com dados permitidos
↓
Auditoria registra uso
```

A IA responde dentro do escopo autorizado. Ex.: vendedor pergunta "Como está a receita da empresa este mês?" → resposta esperada: "Posso analisar sua carteira e sua unidade. Para receita consolidada do grupo, é necessário permissão executiva."

Ferramentas MCP devem declarar: `tool_name, required_permission, resource_type, risk_level, reads_data, writes_data, requires_approval, audit_required`. Exemplo:

```json
{
  "tool_name": "consultar_transacoes_financeiras",
  "required_permission": "finance.transaction.view",
  "resource_type": "financial_transaction",
  "risk_level": "high",
  "reads_data": true,
  "writes_data": false,
  "requires_approval": false,
  "audit_required": true
}
```

O Prompt Builder deve receber apenas dados autorizados — não basta instruir a LLM a ignorar dados proibidos; eles não devem entrar no prompt.

## 13. Business Process Orchestrator

BPO consulta permissão antes de coordenar processo. Ex. em venda:

```text
Usuario fecha venda
↓
BPO valida sales.close
↓
BPO valida pricing.apply_discount se houver desconto
↓
BPO valida invoice.issue se emitir NF-e
↓
BPO valida finance.receivable.create
↓
BPO executa processo
```

Nem toda negativa bloqueia definitivamente — algumas decisões retornam `requires_approval = true` e `approval_flow = sales.high_discount.approval`, acionando o Approval Engine.

## 14. Auditoria

Gera auditoria: login, logout, falha de login, mudança de senha, mudança de papel, mudança de permissão, exportação, download de documento fiscal, baixa financeira, cancelamento, aprovação, alteração de preço, uso de saldo Flex, consulta sensível por IA, tool MCP sensível.

Campos: `id, actor_id, actor_type, action, resource_type, resource_id, decision, policy_id, ip_address, user_agent, channel, request_id, correlation_id, created_at, metadata`.

Toda ação relevante carrega `correlation_id`, conectando requisição HTTP, processo BPO, jobs, eventos, decisão de permissão, auditoria e resposta da IA.

## 15. Políticas iniciais por domínio

**Comercial** — vendedor cria orçamento/venda na própria unidade e consulta clientes da própria carteira; desconto dentro da margem autorizada é livre, acima exige aprovação; saldo Flex respeita política comercial e limite do cliente; gerente da unidade aprova exceções da própria unidade.

**Financeiro** — financeiro operacional visualiza e baixa transações autorizadas; baixa acima de limite exige aprovação; alteração de vencimento é auditada; exportação exige permissão específica; diretor vê consolidado do grupo.

**Fiscal** — fiscal operacional emite NF-e conforme unidade autorizada; cancelamento exige permissão específica e auditoria; download de XML/DANFE é registrado; rejeições são vistas por fiscal e gerente responsável.

**Estoque** — estoquista consulta e movimenta estoque da própria unidade; ajuste de saldo exige permissão ou aprovação; inventário é executado por equipe autorizada; produtos críticos podem exigir dupla confirmação.

**Analytics** — usuário vê indicadores do próprio escopo; gerente vê unidade; diretor vê grupo; exportação de dashboard exige permissão; copiloto só analisa dados dentro do escopo do usuário.

## 16. Erros e respostas padronizadas

| Código | Uso |
|---|---|
| AUTH_REQUIRED | Usuário não autenticado |
| PERMISSION_DENIED | Usuário autenticado sem permissão |
| SCOPE_DENIED | Escopo inválido para o usuário |
| APPROVAL_REQUIRED | Ação possível apenas com aprovação |
| POLICY_INACTIVE | Política desativada ou fora de vigência |
| RESOURCE_LOCKED | Recurso bloqueado por estado/lifecycle |
| AI_CONTEXT_DENIED | IA não pode acessar contexto solicitado |
| TOOL_PERMISSION_DENIED | MCP tool bloqueada por permissão |

Resposta de API:
```json
{
  "error": "PERMISSION_DENIED",
  "message": "Voce nao possui permissao para baixar esta transacao.",
  "details": {
    "action": "finance.transaction.settle",
    "resource_type": "financial_transaction",
    "reason": "Acao restrita ao Financeiro Operacional ou Diretor."
  }
}
```

## 17. Performance e cache

Permissões efetivas podem ser cacheadas por usuário. Chave sugerida: `permissions:effective:{user_id}:{version}`.

Invalidar cache quando: usuário muda de papel, papel muda permissão, política muda, usuário muda unidade/departamento, usuário é suspenso, grupo de permissão muda.

Para ações críticas (baixar transação, aprovar desconto, cancelar NF-e, alterar limite, executar ação via IA), revalidar contexto atual em vez de depender só do cache.

## 18. Riscos

| Risco | Mitigação |
|---|---|
| Regras espalhadas pelo frontend | Backend como fonte final de decisão |
| IA vazar dados sem permissão | Permission Guard antes do retrieval e antes da tool |
| Políticas complexas demais cedo | Começar com RBAC + escopo e evoluir ABAC gradualmente |
| Cache permissivo após mudança | Versionamento e invalidação agressiva |
| Mensagens ruins de bloqueio | Explain API e motivos padronizados |
| Administração confusa | UI futura para simular permissão antes de publicar política |

## 19. Fora de escopo nesta versão

Tela administrativa final de permissões, linguagem definitiva de policy DSL, integração com Keycloak, MFA completo, SSO corporativo, assinatura digital, criptografia campo a campo, segregação física por tenant. Esses temas podem virar Specs próprios quando necessário.

## 20. Critérios de aceite

- Existe endpoint para checar permissão.
- Existe endpoint para permissões efetivas do usuário.
- A API valida ações sensíveis no backend.
- O frontend consome permissões para esconder/desabilitar ações.
- A IA respeita o escopo do usuário.
- MCP tools declaram permissões exigidas.
- Ações sensíveis geram auditoria.
- Decisões negadas são explicáveis.
- BPO consulta permissão antes de processos compostos.
- Cache de permissões pode ser invalidado por mudança de política.

## 21. Próximos passos

1. Definir modelo mínimo de tabelas em Prisma/PostgreSQL.
2. Criar contrato OpenAPI do Permission Service.
3. Mapear permissões iniciais por módulo.
4. Definir Permission Guard para API.
5. Definir Permission Guard para MCP tools.
6. Criar padrão frontend para `Can`, `usePermissions` e estados bloqueados.
7. Criar auditoria mínima para ações sensíveis.
8. Criar Spec complementar de `search.md`, pois busca e IA dependem diretamente de permissão.