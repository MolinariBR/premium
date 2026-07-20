# ADR-002 — Arquitetura dos Motores do ERP

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Em elaboração
> **Relacionamento:** ADR-001 - Arquitetura Orientada a Processos de Negócio

---

# 1. Objetivo

Este documento define a arquitetura dos Motores (Engines) do ERP. Os Motores são responsáveis por executar capacidades especializadas do sistema.

As regras de negócio são decididas pelo Business Rules Engine. Processos compostos são coordenados pelo Business Process Orchestrator. Os Motores executam o que foi autorizado e coordenado.

Eles substituem o modelo tradicional encontrado em ERPs como Sankhya, onde uma única operação acaba misturando Fiscal, Financeiro, Estoque, Comercial, Logística, CRM, Aprovação e Comissão. Nesta arquitetura cada responsabilidade possui seu próprio motor.

---

# 2. Filosofia

- O **Workflow** decide: *qual é o próximo passo documental.*
- O **Business Rules Engine** decide: *isso pode acontecer e sob quais condições?*
- O **Business Process Orchestrator** coordena: *quais serviços e engines precisam ser acionados para executar o processo?*
- Os **Motores** executam: *como executar sua capacidade especializada.*

**Exemplo:**

```
Venda → Workflow → BPO → BRE → Platform Services / Domain Engines
  → Financeiro → Fiscal → Estoque → CRM → Logística
```

O Workflow nunca executa regras — ele controla o fluxo documental. O BPO coordena processos compostos.

---

# 3. Arquitetura Geral

```
Atendimento
  → Processo de Negócio
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Comercial / Aprovação / Comunicação / Fiscal / Financeiro / Estoque / Logística / CRM / Integrações
  → Transactions / Events
```

Observe que nenhum motor conversa diretamente com a interface. A entrada do processo passa pelo Workflow. A execução composta é coordenada pelo BPO. A comunicação entre capacidades ocorre por contratos, filas e eventos.

---

# 4. Princípios

Cada Motor deve possuir: única responsabilidade, baixo acoplamento, alta coesão, independência, configuração própria, APIs públicas e eventos.

---

# 5. Workflow Engine

É o cérebro do ERP. Sua função é apenas orquestrar. Ele nunca calcula impostos, nunca gera financeiro, nunca movimenta estoque.

**Exemplo:**

```
Venda → Workflow → Executar: Estoque, Fiscal, Financeiro, Comissão, CRM, Logística
```

---

# 6. Motor Comercial

Responsável por todas as regras comerciais.

**Responsabilidades:** orçamentos, pedidos, tabelas de preço, campanhas, promoções, descontos, flex, comissões, margem mínima, política comercial, aprovações comerciais.

**Nunca deve fazer:** emitir Nota Fiscal, gerar boleto, baixar estoque.

---

# 7. Motor Fiscal

Responsável exclusivamente pela legislação.

**Responsabilidades:** NF-e, NFC-e, NFS-e, CT-e, MDF-e, CFOP, CST, NCM, CEST, IBS, CBS, Split Payment, eventos fiscais, carta de correção, cancelamentos, inutilizações.

**Nunca deve fazer:** comissão, estoque, preço, financeiro.

---

# 8. Motor Financeiro

Responsável pelas movimentações financeiras.

**Responsabilidades:** receber, pagar, PIX, boletos, cartões, parcelamentos, fluxo de caixa, conciliação bancária, comissões, rateios, centro de custos, tesouraria, limites, crédito, convênios, consignações.

**Nunca deve fazer:** impostos, movimentação de estoque.

---

# 9. Motor de Estoque

Responsável pelo patrimônio da empresa.

**Responsabilidades:** entradas, saídas, reservas, inventários, transferências, lotes, validades, localização, picking, packing, WMS, separação, conferência.

**Nunca deve:** emitir nota, gerar financeiro.

---

# 10. Motor Logístico

Controla toda movimentação física.

**Responsabilidades:** separação, conferência, expedição, romaneio, transportadoras, fretes, ordem de carga, rastreamento, entrega, recebimento.

---

# 11. Motor CRM

Responsável pelo relacionamento.

**Responsabilidades:** clientes, leads, histórico, contato, pós-venda, campanhas, funil, oportunidades, marketing, pesquisas.

---

# 12. Motor de Serviços

Motor específico para oficina.

**Responsabilidades:** ordem de serviço, diagnóstico, execução, técnicos, agenda, veículos, equipamentos, peças aplicadas, serviços, tempo, garantias.

Uma Ordem de Serviço pode utilizar o Motor Comercial, Motor Estoque, Motor Fiscal e Motor Financeiro — mas toda regra da oficina permanece neste motor.

---

# 13. Motor Compras

Responsável pelo relacionamento com fornecedores.

**Responsabilidades:** solicitação, cotação, pedido, recebimento, fornecedor, aprovação, importação XML, entrada.

---

# 14. Motor Aprovação

Um dos motores mais importantes. Toda empresa possui regras próprias.

**Exemplos:**
- Desconto acima de 20% → Gerente
- Compra acima de R$ 50.000 → Diretoria
- Pagamento fora da política → Financeiro

Nunca aprovar diretamente. Sempre gerar um Workflow.

---

# 15. Motor Segurança

Responsável por acesso.

**Responsabilidades:** usuários, papéis, permissões, sessões, logs, LGPD, auditoria, MFA, OTP.

---

# 16. Motor Integração

Responsável pelas integrações: marketplace, e-commerce, banco, WhatsApp, Correios, transportadoras, API, webhooks, filas, eventos.

---

# 17. Comunicação e Notificações

Este tópico é mantido como contexto histórico. A responsabilidade foi consolidada e expandida pelo **ADR-019 — Communication Engine**. Comunicação é tratada como Platform Service e Core Engine transversal.

**Responsabilidades cobertas:** e-mail, SMS, WhatsApp, push, notificações internas, alertas, webhooks, preferências por Party, templates, retentativas, status de entrega.

---

# 18. Comunicação entre Motores

Nenhum Motor deve acessar diretamente outro. Toda comunicação deve ocorrer por Eventos.

**Exemplo:**

```
Venda Finalizada → Evento → Motor Fiscal → Nota Emitida
  → Evento → Financeiro → Título Criado
  → Evento → CRM → Atualiza Histórico
  → Evento → Notificações → Enviar Email
```

Isso reduz acoplamento.

---

# 19. Exemplo Completo

Cliente compra óleo e filtro e solicita troca.

```
Atendimento → Processo: Venda + Ordem de Serviço → Workflow
```

O processo é coordenado pelo BPO, que aciona:

```
Motor Comercial → Motor Estoque → Motor Serviços → Motor Fiscal → Motor Financeiro → Motor CRM → Communication Engine
```

Cada motor executa apenas sua responsabilidade.

---

# 20. Benefícios

- **Independência** — motores evoluem separadamente.
- **Escalabilidade** — novos motores podem ser adicionados (ex.: Motor IA, Motor BI, Motor Assinaturas, Motor Produção).
- **Testabilidade** — cada motor possui testes próprios.
- **Reutilização** — o mesmo Motor Fiscal atende Venda, Compras, OS, Marketplace, E-commerce e Transferência.
- **Modularidade** — falhas ficam isoladas.
- **Facilidade de manutenção** — muito superior ao modelo baseado em TOPs.

---

# 21. Capacidades Futuras

Arquitetura preparada para expansão. Exemplos: Analytics Service, AI Service, Workflow Visual, Signature Service, Production Engine, HR Engine, Accounting Engine, Patrimony Engine, Compliance Engine, Tax Intelligence Service, Audit Service, Corporate Chat Service.

Cada nova capacidade deverá ser classificada conforme ADR-019C: Business Domain, Domain Engine, Platform Service ou Core Engine.

---

# 22. Visão Final

```
Application
  → Workflow Engine
  → Business Process Orchestrator
  → Business Rules Engine
  → Platform Services / Domain Engines
  → Transactions
  → Events
  → Projections / Read Models
```

---

# Conclusão

Nesta arquitetura, o ERP deixa de ser um conjunto de módulos isolados e passa a ser um ecossistema de Domain Engines e Platform Services especializados, com fluxo documental controlado pela Workflow Engine e processos compostos coordenados pelo Business Process Orchestrator.

Cada motor possui uma responsabilidade clara, comunica-se por eventos e pode evoluir independentemente dos demais. Essa abordagem reduz o acoplamento, simplifica a manutenção, facilita testes e torna o sistema preparado para crescer sem reproduzir a complexidade dos ERPs tradicionais.

O objetivo final é que toda a complexidade técnica permaneça dentro dos motores, enquanto o usuário interage apenas com processos de negócio simples, intuitivos e alinhados à operação da Premium Lub.