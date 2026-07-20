# Spec — AI Service

Versao: 0.1  
Status: Proposta tecnica inicial  
Data: 20/07/2026  
Base arquitetural: ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/platform-services/permission-security.md, Specs/platform-services/search.md

## 1. Objetivo

Definir o AI Service do Premium Lub ERP.

O AI Service e um Platform Service transversal responsavel por oferecer inteligencia contextual para usuarios, telas, dashboards, processos, documentos e ferramentas internas.

Ele deve permitir:

- Chat Lub AI.
- Copiloto contextual por tela.
- Copiloto de Analytics.
- Explicacao de indicadores.
- Comparacao de cenarios.
- Previsoes assistidas.
- Recomendacoes de acao.
- Relatorios assistidos.
- Uso seguro de MCP tools.
- RAG com pgvector.
- Auditoria de uso da IA.

## 2. Problema

IA em ERP nao pode ser apenas um chat generico.

Se a IA nao tiver contexto estruturado, ela responde de forma vaga.  
Se tiver contexto demais, pode poluir a experiencia ou vazar dados.  
Se puder usar ferramentas sem controle, vira risco operacional.  
Se nao registrar auditoria, nao serve para ambiente empresarial.

O Premium Lub precisa de uma IA que funcione como camada de inteligencia operacional, respeitando permissao, escopo, rastreabilidade e UX de cada aplicacao.

## 3. Decisao

O Premium Lub ERP deve implementar um AI Service com a seguinte composicao:

```text
AI Gateway
Context Manager
Prompt Builder
Retrieval Service
Tool Router
Permission Guard
Conversation Store
Recommendation Service
Simulation Service
Audit Trail
Provider Adapter
```

A LLM nao sera fonte de verdade.

Ela deve consumir contexto autorizado, chamar ferramentas autorizadas e produzir respostas explicaveis dentro da experiencia definida pela aplicacao.

## 4. Principios

### 4.1 IA nao substitui regras de negocio

Regras comerciais, fiscais, financeiras e operacionais continuam nos dominios, no BRE, no BPO e nos Platform Services.

A IA pode explicar, sugerir e simular. Ela nao deve alterar estado operacional sem ferramenta autorizada e trilha de auditoria.

### 4.2 IA sempre recebe contexto estruturado

Toda interacao deve montar contexto a partir de:

- Usuario.
- Permissoes.
- Unidade.
- Empresa.
- Tela atual.
- Modulo atual.
- Entidade selecionada.
- Periodo.
- Filtros ativos.
- Read models.
- Search Service.
- Historico de conversa, quando aplicavel.

### 4.3 Dados proibidos nao entram no prompt

Nao basta pedir para a LLM ignorar dados proibidos.

O AI Service deve impedir que dados nao autorizados entrem no contexto enviado ao modelo.

### 4.4 Ferramentas precisam de contrato

Toda tool usada pela IA deve declarar:

- Nome.
- Descricao.
- Entrada.
- Saida.
- Permissao exigida.
- Escopo.
- Risco.
- Se le dados.
- Se escreve dados.
- Se exige aprovacao.
- Se exige auditoria.

### 4.5 UX pertence a aplicacao

A IA pode retornar texto, fatos, sugestoes, acoes e dados estruturados.

Mas a aplicacao decide como renderizar.

Regra importante:

```text
O chat do Analytics nao deve renderizar OpenUI livre.
```

No Analytics, a IA deve atualizar estado controlado da tela, como:

- Dados previstos no grafico.
- Destaques visuais.
- Insights laterais.
- Explicacao textual.
- Recomendacoes.
- Simulacoes aplicadas.

Nao deve inserir componentes arbitrarios dentro do chat.

### 4.6 IA deve ser auditavel

Consultas sensiveis, tools, simulacoes, relatorios e acoes devem ser auditados.

## 5. Componentes

### 5.1 AI Gateway

Ponto de entrada unico para chamadas de IA.

Responsavel por:

- Receber mensagens.
- Identificar canal.
- Validar usuario.
- Aplicar rate limit.
- Definir tipo de tarefa.
- Encaminhar para o fluxo correto.
- Padronizar resposta.

### 5.2 Context Manager

Responsavel por construir o contexto da interacao.

Contextos possiveis:

- Empresa inteira.
- Unidade.
- Modulo.
- Tela.
- Dashboard.
- Widget.
- Documento.
- Cliente.
- Produto.
- Venda.
- Transacao.
- Nota fiscal.
- Funcionario.

### 5.3 Prompt Builder

Responsavel por transformar contexto autorizado em prompt.

Deve:

- Inserir apenas dados permitidos.
- Evitar contexto excessivo.
- Priorizar facts estruturados.
- Incluir objetivo da tarefa.
- Incluir formato de resposta esperado.
- Incluir restricoes de seguranca.
- Incluir idioma padrao: portugues do Brasil.

### 5.4 Retrieval Service

Responsavel por recuperar informacoes relevantes.

Fontes:

- Search Service.
- Read Models.
- Projections.
- Documentos indexados.
- pgvector.
- Historico autorizado.
- Dados de contexto da tela.

### 5.5 Tool Router

Responsavel por escolher e executar tools.

Pode acionar:

- MCP tools.
- APIs internas.
- Platform Services.
- Domain Engines.
- BPO, para processos compostos.

### 5.6 Permission Guard

Responsavel por validar acesso antes de:

- Recuperar dados.
- Executar tool.
- Gerar relatorio.
- Simular cenario sensivel.
- Executar acao.

### 5.7 Conversation Store

Responsavel por armazenar conversas, quando necessario.

Deve armazenar:

- Mensagens.
- Contexto resumido.
- Escopo.
- Usuario.
- Canal.
- Ferramentas usadas.
- Fontes.
- Decisoes.
- Custos aproximados.

Nao deve armazenar dados sensiveis completos quando um resumo seguro for suficiente.

### 5.8 Recommendation Service

Responsavel por transformar analises em recomendacoes acionaveis.

Exemplos:

- "Repor produto X na unidade Y."
- "Revisar margem do fornecedor Z."
- "Priorizar cobranca de transacoes vencidas."
- "Oferecer produto complementar no PDV."
- "Abrir aprovacao para desconto acima do limite."

### 5.9 Simulation Service

Responsavel por simular cenarios sem alterar dados reais.

Exemplos:

- Transferir estoque entre unidades.
- Alterar preco.
- Aplicar desconto.
- Mudar campanha.
- Ajustar meta.
- Projetar ruptura.
- Projetar recompra.

### 5.10 Provider Adapter

Camada que isola provedores de LLM.

O sistema nao deve ficar preso a um unico provedor.

## 6. Tipos de experiencia

### 6.1 Chat Lub AI

Experiencia mais aberta.

Pode:

- Responder perguntas gerais do ERP.
- Ajudar em navegacao.
- Buscar documentos.
- Explicar processos.
- Acionar tools permitidas.
- Gerar relatorios.

### 6.2 Copiloto contextual

Experiencia lateral ou embutida em telas especificas.

Deve saber automaticamente:

- Tela atual.
- Filtros.
- Registro selecionado.
- Modulo.
- Unidade.
- Periodo.

### 6.3 Copiloto de Analytics

Experiencia especializada em indicadores, graficos e cenarios.

Deve permitir:

- Analisar.
- Explicar.
- Comparar.
- Prever.
- Simular.
- Sugerir acoes.

Ele deve alterar dados de visualizacao de forma controlada, nao criar UI arbitraria.

### 6.4 IA em processos

IA pode apoiar processos do BPO.

Exemplos:

- Classificar prioridade.
- Sugerir aprovador.
- Resumir documento.
- Detectar anomalia.
- Sugerir regra.

Mas a execucao final continua sob BPO, BRE, Permission Service e auditoria.

## 7. Fluxos principais

### 7.1 Pergunta simples com contexto

```text
Usuario pergunta
↓
AI Gateway recebe
↓
Context Manager monta contexto
↓
Permission Guard define escopo
↓
Retrieval Service consulta Search/Read Models
↓
Prompt Builder monta prompt
↓
Provider Adapter chama LLM
↓
Resposta retorna
↓
Audit Trail registra quando necessario
```

### 7.2 Pergunta com tool

```text
Usuario pergunta
↓
AI Gateway identifica necessidade de tool
↓
Tool Router seleciona tool candidata
↓
Permission Guard valida permissao
↓
Tool executa via MCP/API/Service
↓
Resultado volta ao AI Service
↓
Prompt Builder cria resposta final
↓
Audit Trail registra tool e fontes
```

### 7.3 Simulacao de cenario

```text
Usuario pede simulacao
↓
AI Gateway identifica parametros
↓
Context Manager inclui filtros e widget/tela atual
↓
Permission Guard valida acesso aos dados
↓
Simulation Service calcula cenario
↓
AI Service gera explicacao
↓
Aplicacao atualiza grafico ou painel controlado
↓
Audit Trail registra simulacao
```

### 7.4 Acao sensivel

```text
Usuario solicita acao
↓
AI Service identifica comando
↓
Permission Guard valida acao
↓
Se exige aprovacao, BPO aciona Approval Engine
↓
Se autorizado, BPO executa processo
↓
Evento e auditoria sao registrados
↓
IA informa resultado
```

## 8. Contexto

### 8.1 Contexto minimo

Toda chamada deve conter:

```json
{
  "user": {
    "id": "usr_123",
    "roles": ["vendedor"],
    "company_id": "cmp_001",
    "unit_id": "unit_matriz"
  },
  "channel": "web",
  "module": "sales",
  "screen": "vendas",
  "locale": "pt-BR"
}
```

### 8.2 Contexto de Analytics

```json
{
  "dashboard_id": "analytics",
  "widget_id": "revenue_monthly",
  "widget_title": "Receita Mensal",
  "metric": "revenue",
  "period": "current_month",
  "filters": {
    "unit": "Grupo Premium Lub",
    "category": "Lubrificantes"
  },
  "selected_series": ["realizado", "projetado"]
}
```

### 8.3 Contexto de PDV

```json
{
  "sale_id": "sale_draft_123",
  "customer_id": "party_456",
  "cart_items": [
    {
      "product_id": "prd_0014",
      "quantity": 2,
      "margin": 40.0
    }
  ],
  "seller_id": "usr_123",
  "unit_id": "unit_matriz"
}
```

## 9. Contrato de resposta

### 9.1 Resposta textual simples

```json
{
  "type": "answer",
  "message": "A queda veio principalmente da reducao de vendas na categoria Lubrificantes na unidade Centro.",
  "sources": ["projection.analytics.monthly_revenue"],
  "confidence": "medium"
}
```

### 9.2 Resposta com facts e recomendacoes

```json
{
  "type": "analysis",
  "message": "A margem caiu porque o custo medio subiu e o desconto aplicado aumentou.",
  "facts": [
    "Custo medio subiu 6,2%.",
    "Desconto medio subiu de 8% para 12%.",
    "Fornecedor Mobil concentrou 61% do impacto."
  ],
  "recommendations": [
    {
      "label": "Revisar tabela atacado",
      "priority": "high",
      "action": "pricing.review_table"
    }
  ]
}
```

### 9.3 Resposta com simulacao visual controlada

```json
{
  "type": "simulation",
  "message": "Ao mover 30 unidades para a unidade com maior giro, a ruptura projetada cai e a receita prevista sobe.",
  "visual_update": {
    "target": "current_widget",
    "series": [
      {
        "name": "Projetado com IA",
        "data": [72, 76, 81, 86, 90]
      }
    ],
    "annotations": [
      {
        "label": "Transferencia simulada",
        "index": 2
      }
    ]
  },
  "facts": [
    "Unidade destino vende 2,4x mais o item.",
    "Unidade origem tem cobertura para 46 dias.",
    "Risco de ruptura cai de 3 dias para 1 dia."
  ]
}
```

### 9.4 Resposta com acao bloqueada

```json
{
  "type": "blocked",
  "message": "Voce pode simular este desconto, mas nao pode aplica-lo sem aprovacao.",
  "required_permission": "sales.apply_high_discount",
  "approval_flow": "sales.high_discount.approval"
}
```

## 10. Tools

### 10.1 Registro de tools

Cada tool deve ser registrada com:

```text
name
description
input_schema
output_schema
required_permission
resource_type
risk_level
reads_data
writes_data
requires_approval
audit_required
timeout_ms
owner_service
```

### 10.2 Categorias de tools

| Categoria | Exemplos |
|---|---|
| Busca | buscar_global, buscar_entidade, buscar_contexto |
| Analytics | consultar_widget, comparar_indicadores, simular_cenario |
| Comercial | consultar_cliente, consultar_produto, simular_preco |
| Financeiro | consultar_transacoes, resumir_contas, simular_fluxo |
| Fiscal | consultar_nfe, explicar_rejeicao, verificar_pendencias |
| Estoque | consultar_estoque, localizar_produto, simular_transferencia |
| Comunicacao | gerar_mensagem, enviar_recibo, preparar_whatsapp |
| Relatorios | gerar_relatorio, exportar_resumo |

### 10.3 Tools de escrita

Tools que alteram estado devem ser tratadas como risco maior.

Exemplos:

- Aplicar desconto.
- Baixar transacao.
- Cancelar nota.
- Enviar mensagem.
- Criar tarefa.
- Abrir aprovacao.
- Alterar preco.

Essas tools devem passar por:

- Permission Guard.
- Validacao de entrada.
- BPO, quando houver processo composto.
- Auditoria.
- Idempotencia.

## 11. MCP

### 11.1 Papel do MCP

MCP e a camada de exposicao de ferramentas para a IA.

Ele nao deve substituir:

- APIs oficiais.
- Permission Service.
- Search Service.
- Audit Service.
- BPO.

### 11.2 Regra de acesso

```text
MCP Tool -> API/Platform Service -> Permission Guard -> Execucao
```

Nao permitido:

```text
MCP Tool -> Banco direto sem permissao
```

### 11.3 Separacao por experiencia

O mesmo backend de IA pode atender experiencias diferentes:

- Chat Lub AI.
- Copiloto Analytics.
- Copiloto Vendas.
- Copiloto Fiscal.

Mas cada experiencia deve ter:

- Escopo proprio.
- Tools permitidas.
- Formato de resposta.
- Limite de risco.
- Politica de auditoria.

## 12. Prompt Builder

### 12.1 Estrutura recomendada

```text
System policy
Security policy
User identity and scope
Current application context
Task
Authorized facts
Available tools
Output contract
Conversation summary
User message
```

### 12.2 Evitar respostas genericas

O Prompt Builder deve obrigar a resposta a usar:

- Modulo atual.
- Pergunta real do usuario.
- Dados recuperados.
- Indicador ou entidade selecionada.
- Recomendacao concreta quando houver base.

Resposta ruim:

```text
O modulo preditivo cruza ruptura, recompra, atraso e churn.
```

Resposta melhor:

```text
A ruptura projetada do Filtro Diesel caiu de 4 para 2 dias porque a unidade Matriz tem cobertura excedente e a unidade Ananindeua tem giro 38% maior nos ultimos 21 dias.
```

## 13. Memoria e historico

### 13.1 Tipos de memoria

| Tipo | Uso |
|---|---|
| Conversa curta | Continuidade da interacao atual |
| Resumo de conversa | Retomar contexto sem guardar tudo |
| Preferencias do usuario | Configuracoes e padroes autorizados |
| Conhecimento operacional | Procedimentos validados da empresa |
| Vetores | Busca semantica e RAG |

### 13.2 O que nao guardar sem criterio

- Senhas.
- Tokens.
- Dados bancarios completos.
- Dados pessoais desnecessarios.
- XML fiscal completo no prompt.
- Conversas sensiveis sem retencao definida.

## 14. Auditoria e custos

### 14.1 O que auditar

- Perguntas com dados sensiveis.
- Uso de tools.
- Simulacoes.
- Relatorios.
- Exportacoes.
- Acoes bloqueadas.
- Acoes executadas.
- Erros do provider.
- Mudancas de configuracao de IA.

### 14.2 Campos de auditoria

```text
id
conversation_id
message_id
user_id
module
screen
action
tool_name
resource_type
resource_id
permission_decision_id
provider
model
input_tokens
output_tokens
estimated_cost
latency_ms
created_at
metadata
```

### 14.3 Controle de custo

O AI Service deve permitir:

- Limite por usuario.
- Limite por modulo.
- Limite por tipo de tarefa.
- Cache de contexto.
- Resumo de conversa.
- Uso de modelo menor para tarefas simples.
- Bloqueio de operacoes caras sem aprovacao.

## 15. Provider Adapter

### 15.1 Objetivo

Isolar a aplicacao do provedor de LLM.

O contrato interno deve permitir trocar ou combinar provedores.

### 15.2 Capacidades necessarias

| Capacidade | Necessidade |
|---|---|
| Chat | Obrigatoria |
| Tool calling | Obrigatoria |
| Structured output | Obrigatoria |
| Embeddings | Obrigatoria |
| Streaming | Recomendado |
| Vision | Futuro |
| Batch | Futuro |

## 16. Frontend e UX

### 16.1 Estados visuais

Toda experiencia de IA deve prever:

- Idle.
- Pensando.
- Buscando contexto.
- Usando ferramenta.
- Simulando.
- Respondendo.
- Bloqueado por permissao.
- Erro.

### 16.2 Copiloto Analytics

O Copiloto Analytics deve ter:

- Modo painel.
- Modo chat.
- Contexto automatico por widget.
- Acoes rapidas: analisar, explicar, comparar, prever.
- Resposta humana e especifica por modulo.
- Atualizacao visual controlada do grafico.
- Historico curto da conversa.

### 16.3 Evitar poluicao visual

Nao exibir detalhes tecnicos permanentes como:

- Nome interno da tool.
- Lista de MCPs.
- Prompt bruto.
- Escopo tecnico completo.
- IDs internos desnecessarios.

Essas informacoes podem existir em modo debug/admin, nao na UX principal.

## 17. Seguranca

### 17.1 Ataques e riscos

| Risco | Mitigacao |
|---|---|
| Prompt injection | Separar dados de instrucoes e validar tools |
| Vazamento de dados | Permission Guard antes do retrieval |
| Tool abusiva | Registro de tool, permissao, risco e auditoria |
| Resposta inventada | Fontes, facts e limite de confianca |
| Acao indevida | BPO + aprovacao + idempotencia |
| Custo excessivo | Rate limit, budgets e modelos por tarefa |
| Contexto velho | source_version, indexed_at e read models atualizados |

### 17.2 Conteudo nao confiavel

Dados vindos de documentos, clientes, fornecedores, notas e mensagens devem ser tratados como conteudo nao confiavel.

Eles podem informar fatos, mas nao podem sobrescrever instrucoes do sistema.

## 18. API conceitual

### 18.1 Enviar mensagem

```http
POST /platform/ai/conversations/{conversation_id}/messages
```

### 18.2 Criar conversa

```http
POST /platform/ai/conversations
```

### 18.3 Consultar contexto

```http
POST /platform/ai/context/resolve
```

### 18.4 Simular cenario

```http
POST /platform/ai/simulations
```

### 18.5 Executar tool

```http
POST /platform/ai/tools/{tool_name}/execute
```

### 18.6 Listar tools disponiveis

```http
GET /platform/ai/tools?module=analytics
```

## 19. Modelo de dados sugerido

```text
ai.conversations
ai.messages
ai.context_snapshots
ai.tool_calls
ai.retrieval_events
ai.recommendations
ai.simulations
ai.provider_requests
ai.audit_logs
ai.user_preferences
```

## 20. Eventos

### 20.1 Eventos publicados

```text
ai.conversation.created
ai.message.received
ai.context.resolved
ai.retrieval.completed
ai.tool.called
ai.tool.completed
ai.tool.failed
ai.simulation.created
ai.recommendation.created
ai.response.generated
ai.permission.denied
```

### 20.2 Eventos consumidos

```text
search.document.indexed
dashboard.widget.updated
sale.created
sale.updated
transaction.updated
invoice.updated
inventory.updated
permission.policy.updated
```

## 21. Observabilidade

### 21.1 Metricas

```text
ai_request_latency_ms
ai_provider_latency_ms
ai_tool_latency_ms
ai_context_size_tokens
ai_input_tokens
ai_output_tokens
ai_estimated_cost
ai_permission_denied_count
ai_tool_error_count
ai_retrieval_result_count
ai_hallucination_report_count
```

### 21.2 Logs

Logs devem conter:

- `request_id`
- `correlation_id`
- `conversation_id`
- `message_id`
- `user_id`
- `module`
- `tool_name`
- `provider`
- `model`
- `latency_ms`
- `audit_required`

## 22. Performance

### 22.1 Metas iniciais

| Fluxo | Meta |
|---|---:|
| Resposta simples com streaming | inicio ate 1200ms |
| Busca de contexto | ate 1500ms p95 |
| Tool simples | ate 2000ms p95 |
| Simulacao controlada | ate 3000ms p95 |
| Relatorio assistido | assincrono quando passar de 5000ms |

### 22.2 Streaming

Streaming deve ser usado quando melhorar percepcao de velocidade.

Mas respostas com tool, simulacao ou acao sensivel podem precisar aguardar validacoes antes de exibir conclusao.

## 23. Criterios de aceite

Este Spec sera considerado implementado quando:

- Existir AI Gateway.
- Context Manager montar contexto por tela/modulo/widget.
- Prompt Builder receber apenas dados autorizados.
- Retrieval Service usar Search Service.
- MCP tools passarem pelo Permission Guard.
- Tools declararem permissao, risco e auditoria.
- Chat Lub AI e Copiloto Analytics puderem compartilhar backend sem compartilhar UX.
- Copiloto Analytics atualizar graficos de forma controlada.
- Conversas sensiveis gerarem auditoria.
- Custos e tokens forem medidos.
- Respostas bloqueadas por permissao forem claras.
- Acoes sensiveis passarem pelo BPO ou Approval Engine.

## 24. Fora de escopo nesta versao

Nao sera definido agora:

- Provedor final unico de LLM.
- Fine-tuning.
- Agentes autonomos de longa duracao.
- Execucao automatica sem confirmacao humana.
- Renderizacao OpenUI livre no Analytics.
- Voz.
- Visao computacional.
- Treinamento proprietario.

## 25. Proximos passos

1. Definir contrato OpenAPI do AI Service.
2. Mapear experiencias: Chat Lub AI, Copiloto Analytics, Copiloto Vendas e Copiloto Fiscal.
3. Criar registry inicial de tools.
4. Definir schema de conversas e tool calls.
5. Definir formato padrao de resposta estruturada.
6. Implementar Permission Guard para tools.
7. Integrar Retrieval Service ao Search Service.
8. Criar Spec complementar de `pricing.md`.
