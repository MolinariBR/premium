# ADR-003 — Workflow Engine e Event Bus

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Arquitetura Base
> **Relacionamento:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio
> - ADR-002 — Arquitetura dos Motores

---

# 1. Objetivo

Este documento define o coração arquitetural do Premium Lub ERP. Ao invés de permitir que os módulos conversem diretamente entre si, toda a execução do sistema será coordenada por dois componentes centrais: **Workflow Engine** e **Event Bus**.

Essa arquitetura elimina dependências entre módulos e torna o ERP altamente escalável.

---

# 2. O problema dos ERPs tradicionais

Na maioria dos ERPs existentes acontece algo semelhante:

```
Venda → Atualiza Estoque → Estoque chama Financeiro → Financeiro chama Fiscal
  → Fiscal chama Comissão → Comissão chama CRM → CRM chama Notificações
```

Isso gera diversos problemas: alto acoplamento, difícil manutenção, dependências circulares, código difícil de testar e alto risco de regressões. Uma alteração em um módulo acaba afetando vários outros.

---

# 3. Nova Filosofia

Nenhum módulo conhece outro módulo. Todos conhecem apenas dois componentes:

```
Workflow Engine → Event Bus
```

Todo o restante acontece automaticamente.

---

# 4. Arquitetura Geral

```
Frontend
  → Atendimento
  → Workflow Engine
  → Event Bus
      ├── Comercial → Fiscal → Serviços
      ├── Financeiro → CRM → Compras
      └── Estoque → Logística → Notificações
```

Observe que nenhum motor conversa diretamente.

---

# 5. Workflow Engine

A Workflow Engine é responsável por controlar o fluxo do negócio. Ela responde apenas uma pergunta: **qual é o próximo passo?**

Ela nunca calcula imposto, baixa estoque, gera comissão ou envia e-mail. Ela apenas orquestra.

**Exemplo:** cliente realiza uma venda.

```
Novo Atendimento → Venda → Pagamento → Faturamento → Entrega
```

Cada etapa gera eventos.

---

# 6. Event Bus

O Event Bus é o sistema nervoso do ERP. Ele recebe, distribui e entrega eventos aos motores interessados.

**Exemplo:** o evento `PedidoCriado` é ouvido por Motor Estoque, Motor Comercial e Motor CRM. O Event Bus entrega automaticamente.

---

# 7. Fluxo Completo

Cliente compra um produto.

```
Novo Atendimento → Workflow → Evento: PedidoCriado → Event Bus
```

Agora diversos motores executam paralelamente:

- Motor Comercial → validar preço
- Motor Estoque → reservar estoque
- Motor CRM → atualizar histórico

Tudo isso acontece sem que um motor conheça o outro.

---

# 8. Comunicação

Toda comunicação ocorre por Eventos, nunca por chamadas diretas.

**Exemplo errado:**
```
Venda → Financeiro → Fiscal → CRM
```

**Exemplo correto:**
```
Venda → PedidoCriado → Event Bus → Todos os interessados recebem
```

---

# 9. Eventos

Um evento representa algo que aconteceu. Exemplos: `ClienteCriado`, `PedidoCriado`, `PedidoAprovado`, `PedidoCancelado`, `NotaEmitida`, `PagamentoRecebido`, `ProdutoSeparado`, `ProdutoEntregue`, `OSCriada`, `OSFinalizada`, `ConsignacaoIniciada`, `ConsumoRegistrado`, `GarantiaAberta`.

---

# 10. Quem publica?

Qualquer motor pode publicar eventos. Exemplos:

- Motor Comercial → `PedidoCriado`
- Motor Fiscal → `NotaEmitida`
- Motor Financeiro → `PagamentoRecebido`
- Motor Serviços → `OSFinalizada`

---

# 11. Quem consome?

Qualquer motor pode consumir. **Exemplo:** o evento `NotaEmitida` interessa a Financeiro, CRM, Comissão, BI e Auditoria — nenhum deles conhece o Fiscal.

---

# 12. Fluxo de Venda

```
Cliente → Novo Atendimento → Workflow → PedidoCriado → Event Bus
  → Motor Comercial → PedidoAprovado → Event Bus
  → Motor Estoque → EstoqueReservado → Event Bus
  → Motor Fiscal → NotaEmitida → Event Bus
  → Financeiro → TituloGerado → Event Bus
  → CRM → Histórico atualizado
```

Observe que nenhum motor chama outro.

---

# 13. Fluxo da Ordem de Serviço

```
Novo Atendimento → Processo: Ordem de Serviço → OSCriada → Event Bus
  → Motor Serviços → DiagnósticoFinalizado → Event Bus
  → Motor Comercial → OrçamentoGerado → Event Bus
  → ClienteAprovou → Motor Estoque → Separar peças
  → Motor Fiscal → Emitir Nota
  → Motor Financeiro → Gerar cobrança
```

---

# 14. Fluxo da Consignação

```
Novo Atendimento → Consignação → ContratoCriado → Event Bus
  → Motor Estoque → RemessaRealizada → Event Bus
  → ConsumoRegistrado → Event Bus
  → Motor Fiscal → NotaEmitida → Event Bus
  → Motor Financeiro → TítuloGerado
```

Observe que o financeiro só nasce após o consumo.

---

# 15. Fluxo Marketplace

```
Marketplace → API → PedidoImportado → Event Bus → Workflow
  → Motor Comercial → Motor Estoque → Motor Fiscal → Motor Logístico
  → MarketplaceAtualizado
```

Nenhum funcionário participa.

---

# 16. Fluxo WhatsApp

```
Cliente → WhatsApp → Atendimento → Workflow
  → Motor Comercial → Motor Estoque → Motor Serviços → Motor Fiscal → Motor Financeiro
```

---

# 17. Motores Futuros

Essa arquitetura permite adicionar novos motores sem alterar os existentes:

- **Motor IA** — recebe `PedidoCriado`, analisa risco.
- **Motor BI** — recebe `VendaFinalizada`, atualiza dashboards.
- **Motor Auditoria** — recebe todos os eventos.
- **Motor LGPD** — recebe `ClienteRemovido`.

---

# 18. Benefícios

- **Baixo acoplamento** — motores independentes.
- **Escalabilidade** — novos motores são plugáveis.
- **Paralelismo** — vários motores trabalham simultaneamente.
- **Reutilização** — mesmo evento pode alimentar diversos motores.
- **Testabilidade** — cada motor pode ser testado isoladamente.
- **Observabilidade** — todo evento fica registrado.
- **Auditoria** — todo o histórico da empresa pode ser reconstruído.
- **Integrações** — integrações apenas publicam eventos, não alteram regras do ERP.

---

# 19. Event Store

Opcionalmente todos os eventos poderão ser armazenados, por exemplo:

| Horário | Evento |
|---------|--------|
| 10:30 | PedidoCriado |
| 10:31 | PedidoAprovado |
| 10:32 | EstoqueReservado |
| 10:33 | NotaEmitida |
| 10:34 | PagamentoRecebido |

Isso permitirá: Auditoria, Replay, BI, IA, Machine Learning e Debug.

---

# 20. Arquitetura Final

```
Frontend → Novo Atendimento → Workflow Engine → Event Bus
  ├── Comercial → CRM → BI
  ├── Fiscal → Logística → IA
  ├── Financeiro → Compras → Auditoria
  ├── Estoque → Segurança → Notificações
  └── Serviços → Integrações → Compliance
                                    ↓
                              Event Store
```

---

# 21. Próxima Evolução

Com essa arquitetura o ERP está preparado para um conceito ainda mais poderoso: a **Business Rules Engine**.

Ao invés de programar regras no código, as regras serão cadastradas. Exemplos:

- **SE** Venda > R$ 10.000 **ENTÃO** solicitar aprovação do gerente.
- **SE** Canal = Marketplace **ENTÃO** não gerar comissão.
- **SE** Cliente = Convênio **ENTÃO** gerar cobrança mensal.
- **SE** Produto = Lubrificante **E** Serviço = Troca de Óleo **ENTÃO** criar automaticamente uma Ordem de Serviço.

Isso transformará o ERP em uma plataforma extremamente flexível, onde novas regras poderão ser criadas sem necessidade de alterar o código-fonte.

---

# Conclusão

A combinação entre **Workflow Engine**, **Event Bus** e **Motores Especializados** estabelece a espinha dorsal do Premium Lub ERP.

Essa arquitetura separa claramente:
- **o fluxo do negócio** (Workflow),
- **a comunicação entre componentes** (Event Bus),
- **a execução das regras** (Motores).

O resultado é um sistema modular, desacoplado, orientado a eventos e preparado para crescer continuamente sem reproduzir a complexidade típica dos ERPs tradicionais. O próximo passo natural é adicionar uma **Business Rules Engine (BRE)** para que regras de negócio possam ser configuradas pelos administradores, transformando o ERP em uma plataforma adaptável às mudanças operacionais e legais.