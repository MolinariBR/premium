# Spec — Permission & Security Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-017, ADR-019B, ADR-019C, ADR-020, Stack.md

## 1. Objetivo

Definir o modelo de permissao, seguranca e autorizacao do Premium Lub ERP.

Este documento orienta como usuarios, cargos, papeis, unidades, empresas, recursos, acoes, IA, MCP e processos internos devem validar acesso antes de ler dados, executar comandos ou disparar fluxos de negocio.

O Permission & Security Service deve ser tratado como Platform Service transversal.

Ele sera consumido por:

- Aplicacoes web.
- Aplicativo mobile.
- APIs.
- Business Process Orchestrator.
- Workflow Engine.
- Business Rules Engine.
- Domain Engines.
- Platform Services.
- AI Service.
- MCP Server.
- Integracoes externas.

## 2. Problema

Em um ERP, permissao nao pode ser resolvida apenas com menus visiveis no frontend.

O usuario pode ter acesso a uma tela, mas nao a todas as acoes dentro dela.

Exemplos:

- Ver vendas da propria unidade, mas nao de todas as unidades.
- Criar orcamento, mas nao conceder desconto acima da margem.
- Ver cliente, mas nao visualizar limite de credito.
- Consultar NF-e, mas nao cancelar.
- Ver dashboard executivo, mas nao exportar dados.
- Perguntar para IA sobre vendas, mas nao receber dados de outra filial.
- Abrir uma transacao financeira, mas nao baixar ou alterar vencimento.

Sem um modelo central, as regras se espalham por componentes, rotas, hooks, servicos e telas. Isso gera duplicidade, falhas de seguranca e comportamento inconsistente.

## 3. Decisao

O Premium Lub ERP deve usar um modelo combinado:

```text
RBAC + ABAC + Escopo Organizacional + Permissao por Acao + Permissao por Recurso
```

Onde:

- RBAC define o que um papel normalmente pode fazer.
- ABAC ajusta a decisao usando contexto.
- Escopo organizacional limita empresa, unidade, setor e equipe.
- Permissao por acao define comandos especificos.
- Permissao por recurso define acesso ao dado ou entidade.

## 4. Principios

### 4.1 Permissao no backend sempre

O frontend pode esconder ou desabilitar elementos, mas a decisao final deve acontecer no backend.

Nenhuma acao sensivel deve depender apenas de regra visual.

### 4.2 IA segue a permissao do usuario

Se o usuario nao pode ver um dado pela aplicacao, a IA tambem nao pode usar esse dado na resposta.

Isso vale para:

- Chat Lub AI.
- Copiloto de Analytics.
- MCP tools.
- Relatorios gerados por IA.
- Explicacoes de indicadores.
- Busca semantica com pgvector.

### 4.3 Negacao vence permissao

Quando houver conflito:

```text
deny > allow
```

Exemplo:

Um usuario pode ter papel de gerente, mas estar explicitamente bloqueado de aprovar descontos acima de 20% durante uma auditoria.

### 4.4 Menor privilegio possivel

Permissoes devem ser concedidas pelo minimo necessario para executar a funcao.

### 4.5 Auditoria em acoes sensiveis

Acoes sensiveis devem gerar trilha de auditoria.

Exemplos:

- Aprovar desconto.
- Baixar transacao.
- Cancelar NF-e.
- Alterar limite de credito.
- Exportar relatorio.
- Consultar dados financeiros sensiveis.
- Executar acao via IA.

### 4.6 Permissao deve ser explicavel

O sistema deve conseguir responder:

```text
Por que este usuario pode ou nao pode fazer isso?
```

A explicacao deve indicar:

- Papel.
- Escopo.
- Politica aplicada.
- Recurso.
- Acao.
- Motivo da negativa ou autorizacao.

## 5. Conceitos principais

### 5.1 Subject

Entidade que solicita acesso.

Exemplos:

- Usuario.
- Funcionario.
- Cliente.
- Fornecedor.
- Sistema externo.
- Worker interno.
- AI Agent.
- MCP Tool.

### 5.2 Resource

Entidade protegida.

Exemplos:

- Venda.
- Orcamento.
- Cliente.
- Produto.
- Transacao financeira.
- Nota fiscal.
- Estoque.
- Unidade.
- Relatorio.
- Dashboard.
- Widget.
- Documento.
- Arquivo.
- Conversa de IA.

### 5.3 Action

Operacao solicitada.

Exemplos:

```text
view
list
create
update
delete
approve
cancel
export
download
print
send
simulate
apply_discount
close_sale
issue_invoice
settle_transaction
ask_ai
execute_tool
```

### 5.4 Scope

Limite organizacional ou contextual.

Exemplos:

- Grupo Premium Lub.
- Empresa.
- Unidade.
- Departamento.
- Equipe.
- Propria carteira.
- Proprio usuario.
- Todos os registros.

### 5.5 Policy

Regra declarativa que permite ou nega uma acao.

Exemplo conceitual:

```text
Vendedores podem criar vendas na propria unidade.
Gerentes podem aprovar descontos ate 20%.
Diretores podem ver indicadores consolidados do grupo.
IA so pode consultar dados dentro do escopo do usuario solicitante.
```

## 6. Modelo de permissao

### 6.1 RBAC

RBAC define permissoes por papel.

Papeis iniciais recomendados:

| Papel | Descricao |
|---|---|
| admin_global | Administracao tecnica e configuracao ampla |
| diretor | Visao executiva do grupo |
| gerente_unidade | Gestao operacional da unidade |
| gerente_financeiro | Gestao de transacoes, caixa, conciliacao e relatorios financeiros |
| gerente_fiscal | Gestao fiscal, NF-e, compliance e documentos fiscais |
| gerente_estoque | Gestao de estoque, inventario, reposicao e enderecamento |
| vendedor | PDV, orcamento, consulta de clientes e produtos |
| estoquista | Localizacao, separacao, inventario e movimentacao fisica |
| financeiro_operacional | Contas a pagar, contas a receber e conciliacao |
| fiscal_operacional | Emissao, consulta e acompanhamento fiscal |
| rh_operacional | Pessoas, folha, eSocial e documentos internos |
| suporte | Chamados, triagem e acompanhamento |
| cliente_portal | Acesso externo limitado ao proprio relacionamento |
| fornecedor_portal | Acesso externo limitado a pedidos, documentos e pagamentos relacionados |

### 6.2 ABAC

ABAC usa atributos para ajustar decisoes.

Atributos comuns:

| Atributo | Exemplos |
|---|---|
| user.role | vendedor, gerente_unidade, diretor |
| user.department | Comercial, Financeiro, Fiscal |
| user.unit_id | Matriz, Imperatriz, Ananindeua |
| user.company_id | Empresa juridica |
| user.status | ativo, suspenso, desligado |
| resource.type | sale, invoice, transaction, product |
| resource.unit_id | unidade dona do recurso |
| resource.owner_id | usuario responsavel |
| resource.status | aberto, aprovado, cancelado, baixado |
| action | view, approve, cancel, export |
| risk_level | low, medium, high, critical |
| amount | valor financeiro |
| margin | margem da venda |
| discount | desconto aplicado |
| channel | web, mobile, api, ai, integration |
| time | horario da solicitacao |

### 6.3 Escopo organizacional

Todo acesso deve considerar estrutura organizacional.

Escopos padrao:

| Escopo | Descricao |
|---|---|
| self | Apenas dados do proprio usuario |
| own_portfolio | Carteira de clientes ou vendas do usuario |
| team | Equipe direta |
| department | Departamento |
| unit | Unidade |
| company | Empresa |
| group | Grupo Premium Lub |
| external_relationship | Dados ligados ao cliente/fornecedor externo |

### 6.4 Permissao por acao

Cada acao relevante deve ser nomeada.

Exemplo:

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

## 7. Matriz inicial de permissao

Esta matriz e apenas ponto de partida. A implementacao deve permitir configuracao posterior.

| Modulo | Acao | Vendedor | Estoquista | Gerente Unidade | Financeiro | Fiscal | Diretor |
|---|---|---:|---:|---:|---:|---:|---:|
| Vendas | Criar venda | Sim | Nao | Sim | Nao | Nao | Sim |
| Vendas | Aplicar desconto comum | Sim | Nao | Sim | Nao | Nao | Sim |
| Vendas | Aprovar desconto alto | Nao | Nao | Sim | Nao | Nao | Sim |
| Vendas | Cancelar venda faturada | Nao | Nao | Condicional | Nao | Condicional | Sim |
| Orcamento | Criar orcamento | Sim | Nao | Sim | Nao | Nao | Sim |
| Estoque | Ver estoque | Sim | Sim | Sim | Condicional | Nao | Sim |
| Estoque | Ajustar saldo | Nao | Condicional | Sim | Nao | Nao | Sim |
| Financeiro | Ver transacoes | Nao | Nao | Condicional | Sim | Nao | Sim |
| Financeiro | Baixar transacao | Nao | Nao | Nao | Sim | Nao | Sim |
| Fiscal | Ver NF-e | Condicional | Nao | Sim | Condicional | Sim | Sim |
| Fiscal | Emitir NF-e | Nao | Nao | Condicional | Nao | Sim | Sim |
| Fiscal | Cancelar NF-e | Nao | Nao | Nao | Nao | Sim | Sim |
| Analytics | Ver unidade | Sim | Condicional | Sim | Sim | Sim | Sim |
| Analytics | Ver grupo | Nao | Nao | Nao | Condicional | Condicional | Sim |
| IA | Perguntar sobre proprio contexto | Sim | Sim | Sim | Sim | Sim | Sim |
| IA | Perguntar sobre grupo | Nao | Nao | Nao | Condicional | Condicional | Sim |
| IA | Executar acao sensivel | Nao | Nao | Condicional | Condicional | Condicional | Sim |

## 8. Modelo de decisao

### 8.1 Entrada da decisao

Toda decisao deve receber:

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

### 8.2 Saida da decisao

Toda decisao deve retornar:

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

Quando negar:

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

### 9.1 Verificar permissao

```http
POST /platform/permissions/check
```

Uso:

- Backend.
- BPO.
- MCP.
- AI Service.
- Frontend em cenarios de preflight.

### 9.2 Listar permissoes efetivas do usuario

```http
GET /platform/permissions/effective-me
```

Uso:

- Montar menus.
- Desabilitar botoes.
- Ajustar filtros.
- Definir escopo visual.

### 9.3 Explicar permissao

```http
POST /platform/permissions/explain
```

Uso:

- Suporte.
- Auditoria.
- UI administrativa.
- Mensagens de bloqueio.

### 9.4 Simular permissao

```http
POST /platform/permissions/simulate
```

Uso:

- Administrador testar mudancas.
- Validar politica antes de publicar.
- Simular impacto em usuarios.

## 10. Modelo de dados sugerido

### 10.1 Tabelas principais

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

### 10.2 Campos importantes

`platform.policies`

```text
id
code
name
description
status
effect
priority
valid_from
valid_until
created_at
updated_at
```

`platform.policy_rules`

```text
id
policy_id
subject_selector
resource_selector
action_selector
condition_expression
effect
requires_approval
approval_flow
risk_level
```

`platform.permission_decisions`

```text
id
subject_id
subject_type
action
resource_type
resource_id
decision
reason
policy_id
context_hash
created_at
```

## 11. Frontend

### 11.1 O frontend nao decide seguranca

O frontend deve consumir permissoes efetivas para melhorar UX, mas nao deve ser fonte de verdade.

### 11.2 Comportamentos esperados

| Estado | Comportamento visual |
|---|---|
| Usuario pode executar | Botao normal |
| Usuario nao pode executar | Botao oculto ou desabilitado |
| Usuario pode solicitar aprovacao | Botao visivel com indicacao de aprovacao |
| Usuario pode ver parcialmente | Dados mascarados ou resumidos |
| Usuario nao pode ver | Conteudo removido da resposta e da UI |

### 11.3 Evitar mensagens genericas

Mensagem ruim:

```text
Acesso negado.
```

Mensagem melhor:

```text
Voce pode consultar vendas da sua unidade, mas esta venda pertence a outra unidade.
```

### 11.4 Permissao em componentes

Componentes podem receber permissoes efetivas:

```tsx
<Can action="sales.apply_discount" resource={sale}>
  <Button>Aplicar desconto</Button>
</Can>
```

Mas o backend deve validar novamente no comando.

## 12. IA e MCP

### 12.1 Permission Guard obrigatorio

Toda ferramenta MCP usada pela IA deve passar pelo Permission Guard.

Fluxo:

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

### 12.2 Escopo de resposta

A IA deve responder dentro do escopo autorizado.

Exemplo:

Usuario vendedor pergunta:

```text
Como esta a receita da empresa este mes?
```

Resposta esperada:

```text
Posso analisar sua carteira e sua unidade. Para receita consolidada do grupo, e necessario permissao executiva.
```

### 12.3 Ferramentas sensiveis

Ferramentas MCP devem declarar:

```text
tool_name
required_permission
resource_type
risk_level
reads_data
writes_data
requires_approval
audit_required
```

Exemplo:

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

### 12.4 Prompt Builder

O Prompt Builder deve receber apenas dados autorizados.

Nao basta instruir a LLM a ignorar dados proibidos. Dados proibidos nao devem entrar no prompt.

## 13. Business Process Orchestrator

### 13.1 BPO consulta permissao antes de coordenar processo

Exemplo em venda:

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

### 13.2 Permissao pode gerar aprovacao

Nem toda negativa deve bloquear definitivamente.

Algumas decisoes devem retornar:

```text
requires_approval = true
approval_flow = sales.high_discount.approval
```

Nesse caso, o BPO deve acionar o Approval Engine.

## 14. Auditoria

### 14.1 Eventos auditaveis

Devem gerar auditoria:

- Login.
- Logout.
- Falha de login.
- Mudanca de senha.
- Mudanca de papel.
- Mudanca de permissao.
- Exportacao.
- Download de documento fiscal.
- Baixa financeira.
- Cancelamento.
- Aprovacao.
- Alteracao de preco.
- Uso de saldo Flex.
- Consulta sensivel por IA.
- Tool MCP sensivel.

### 14.2 Campos da auditoria

```text
id
actor_id
actor_type
action
resource_type
resource_id
decision
policy_id
ip_address
user_agent
channel
request_id
correlation_id
created_at
metadata
```

### 14.3 Correlation ID

Toda acao relevante deve carregar `correlation_id`.

Isso permite conectar:

- Requisicao HTTP.
- Processo BPO.
- Jobs.
- Eventos.
- Decisao de permissao.
- Auditoria.
- Resposta da IA.

## 15. Politicas iniciais por dominio

### 15.1 Comercial

Regras iniciais:

- Vendedor cria orcamento e venda na propria unidade.
- Vendedor consulta clientes da propria carteira e clientes disponiveis para venda.
- Vendedor pode aplicar desconto dentro da margem autorizada.
- Desconto acima da margem exige aprovacao.
- Uso de saldo Flex deve respeitar politica comercial e limite do cliente.
- Gerente da unidade pode aprovar excecoes da propria unidade.

### 15.2 Financeiro

Regras iniciais:

- Financeiro operacional pode visualizar e baixar transacoes autorizadas.
- Baixa acima de limite definido exige aprovacao.
- Alteracao de data de vencimento deve ser auditada.
- Exportacao financeira exige permissao especifica.
- Diretor pode ver consolidado do grupo.

### 15.3 Fiscal

Regras iniciais:

- Fiscal operacional pode emitir NF-e conforme unidade autorizada.
- Cancelamento fiscal exige permissao especifica e auditoria.
- Download de XML e DANFE deve ser registrado.
- Rejeicoes fiscais podem ser vistas por fiscal e gerente responsavel.

### 15.4 Estoque

Regras iniciais:

- Estoquista pode consultar e movimentar estoque da propria unidade.
- Ajuste de saldo exige permissao ou aprovacao.
- Inventario pode ser executado por equipe autorizada.
- Produtos criticos podem exigir dupla confirmacao.

### 15.5 Analytics

Regras iniciais:

- Usuario ve indicadores do proprio escopo.
- Gerente ve unidade.
- Diretor ve grupo.
- Exportacao de dashboard exige permissao.
- Copiloto so analisa dados dentro do escopo do usuario.

## 16. Erros e respostas padronizadas

### 16.1 Codigo de erro

| Codigo | Uso |
|---|---|
| AUTH_REQUIRED | Usuario nao autenticado |
| PERMISSION_DENIED | Usuario autenticado sem permissao |
| SCOPE_DENIED | Escopo invalido para o usuario |
| APPROVAL_REQUIRED | Acao possivel apenas com aprovacao |
| POLICY_INACTIVE | Politica desativada ou fora de vigencia |
| RESOURCE_LOCKED | Recurso bloqueado por estado/lifecycle |
| AI_CONTEXT_DENIED | IA nao pode acessar contexto solicitado |
| TOOL_PERMISSION_DENIED | MCP tool bloqueada por permissao |

### 16.2 Resposta de API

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

### 17.1 Cache de permissoes efetivas

Permissoes efetivas podem ser cacheadas por usuario.

Chave sugerida:

```text
permissions:effective:{user_id}:{version}
```

### 17.2 Invalidacao

Invalidar cache quando:

- Usuario muda de papel.
- Papel muda permissao.
- Politica muda.
- Usuario muda unidade/departamento.
- Usuario e suspenso.
- Grupo de permissao muda.

### 17.3 Decisoes sensiveis nao devem depender so do cache

Para acoes criticas, revalidar contexto atual.

Exemplos:

- Baixar transacao.
- Aprovar desconto.
- Cancelar NF-e.
- Alterar limite.
- Executar acao via IA.

## 18. Riscos

| Risco | Mitigacao |
|---|---|
| Regras espalhadas pelo frontend | Backend como fonte final de decisao |
| IA vazar dados sem permissao | Permission Guard antes do retrieval e antes da tool |
| Politicas complexas demais cedo | Comecar com RBAC + escopo e evoluir ABAC gradualmente |
| Cache permissivo apos mudanca | Versionamento e invalidacao agressiva |
| Mensagens ruins de bloqueio | Explain API e motivos padronizados |
| Administracao confusa | UI futura para simular permissao antes de publicar politica |

## 19. Fora de escopo nesta versao

Nao sera definido em detalhe agora:

- Tela administrativa final de permissoes.
- Linguagem definitiva de policy DSL.
- Integracao com Keycloak.
- MFA completo.
- SSO corporativo.
- Assinatura digital.
- Criptografia campo a campo.
- Segregacao fisica por tenant.

Esses temas podem virar Specs proprios quando necessario.

## 20. Criterios de aceite

Este Spec sera considerado implementado quando:

- Existir endpoint para checar permissao.
- Existir endpoint para permissoes efetivas do usuario.
- A API validar acoes sensiveis no backend.
- O frontend consumir permissoes para esconder/desabilitar acoes.
- A IA respeitar o escopo do usuario.
- MCP tools declararem permissoes exigidas.
- Acoes sensiveis gerarem auditoria.
- Decisoes negadas forem explicaveis.
- BPO consultar permissao antes de processos compostos.
- Cache de permissoes puder ser invalidado por mudanca de politica.

## 21. Proximos passos

1. Definir modelo minimo de tabelas em Prisma/PostgreSQL.
2. Criar contrato OpenAPI do Permission Service.
3. Mapear permissoes iniciais por modulo.
4. Definir Permission Guard para API.
5. Definir Permission Guard para MCP tools.
6. Criar padrao frontend para `Can`, `usePermissions` e estados bloqueados.
7. Criar auditoria minima para acoes sensiveis.
8. Criar Spec complementar de `search.md`, pois busca e IA dependem diretamente de permissao.
