# ADR-001 — Arquitetura Orientada a Processos de Negócio

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Objetivo:** Definir a arquitetura funcional do ERP baseada em Processos de Negócio, substituindo o modelo tradicional baseado em documentos fiscais, TOPs e parametrizações complexas.
> **Relacionamentos:**
> - Architecture Blueprint — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> 
> **Evolução:** Este ADR apresenta a visão inicial de Domain Engines e Platform Services.
> A classificação oficial (Business Domain / Domain Engine / Platform Service / Core Engine)
> foi formalizada no ADR-019C §5. A separação Fiscal Engine + Tax Service foi definida no
> ADR-019C §23. O Pricing Service foi introduzido no ADR-002 §16A e formalizado no ADR-019C §22.
> Os Domain Engines Workshop e Purchasing foram detalhados no ADR-002 §12 e §13.

---

# 1. Introdução

Durante o estudo do Sankhya ERP foi identificado que grande parte da complexidade do sistema não está nas regras fiscais, mas sim na forma como elas são apresentadas ao usuário.

O usuário normalmente precisa entender conceitos como TOP, Tipo de Movimento, Série, Modelo Fiscal, Atualiza Financeiro, Atualiza Estoque, Atualiza Comissão, Natureza Financeira, CFOP, Eventos e diversos outros parâmetros. Embora essas informações sejam importantes para o sistema, elas não fazem parte da linguagem do negócio.

Um vendedor não pensa em "TOP 700". Ele pensa em: **"Quero vender um produto."**

Da mesma forma, um atendente da oficina não pensa em "vou gerar uma movimentação fiscal". Ele pensa: **"Vou abrir uma Ordem de Serviço."**

O objetivo deste documento é definir uma arquitetura onde o sistema fale a linguagem da empresa.

---

# 2. Filosofia do ERP

O ERP deve responder sempre à seguinte pergunta:

> **O que o usuário deseja fazer?**

E nunca:

> **Qual documento fiscal ele deseja emitir?**

Toda a complexidade fiscal, financeira, logística e tributária ficará encapsulada em Domain Engines, Platform Services, Core Engines e regras configuráveis.

---

# 3. Princípios Arquiteturais

O sistema deve seguir os seguintes princípios:

- **Simplicidade** — o usuário deve visualizar apenas aquilo que faz sentido para sua função.
- **Orientação ao Negócio** — todas as telas devem representar processos reais da empresa, nunca conceitos técnicos.
- **Separação de Responsabilidades** — cada camada do ERP possui uma única responsabilidade.
- **Configurável** — novos processos deverão ser criados por configuração, nunca por alteração de código.
- **Escalável** — a arquitetura deve suportar novas empresas, novos canais e novos processos.

---

# 4. Arquitetura Geral

```
Cliente → Novo Atendimento → Process Request → Workflow → BPO
  → Business Rules Engine → Platform Services / Domain Engines
  → Documents → Transactions → Events → Projections / Read Models
```

Observe que o usuário nunca inicia um documento fiscal. Ele inicia um atendimento.

---

# 5. Atendimento

O Atendimento é o ponto de entrada de qualquer operação do ERP. Tudo nasce de um atendimento. Exemplos:

- Cliente deseja comprar produtos.
- Cliente deseja trocar óleo.
- Cliente deseja devolver um produto.
- Cliente deseja retirar produtos em consignação.
- Cliente deseja utilizar garantia.

Todos começam exatamente igual: `Novo Atendimento`.

---

# 6. Processo de Negócio

Após iniciar um atendimento o sistema pergunta:

> O que o cliente deseja?

Essa resposta determina o Processo de Negócio.

## Processos iniciais

| Processo | Descrição |
|------------|------------------------------------|
| Venda de Produtos | Venda tradicional |
| Venda Consignada | Consignação |
| Prestação de Serviço | Serviço sem OS |
| Ordem de Serviço | Oficina |
| Contrato de Serviço | Serviços recorrentes |
| Garantia | Garantias |
| Troca / Devolução | Pós-venda |
| Bonificação | Brindes |
| Transferência | Entre empresas |
| Compra | Compras |

Esses processos representam a linguagem da Premium Lub.

---

# 7. Composição de Processos

Um atendimento pode possuir vários processos.

**Exemplo:** cliente compra óleo e filtro, e solicita a troca na própria empresa:

```
Atendimento
├── Venda de Produtos
└── Ordem de Serviço
```

Observe que NÃO existe um processo chamado "Venda + Serviço" — o ERP apenas compõe processos. Essa decisão reduz drasticamente a complexidade futura.

**Outro exemplo:** cliente leva apenas um veículo para manutenção:

```
Atendimento
└── Ordem de Serviço
```

**Outro exemplo:** cliente compra apenas produtos:

```
Atendimento
└── Venda
```

---

# 8. Canais

O Canal informa apenas como aquele atendimento chegou até a empresa. Ele não altera o processo de negócio.

## Canais previstos

| Canal |
|------------|
| Balcão |
| Vendedor Externo |
| Televendas |
| WhatsApp |
| E-commerce |
| Marketplace |
| Aplicativo |
| API |
| Portal do Cliente |

**Exemplos:** Processo `Venda` + Canal `Marketplace`; Processo `Venda` + Canal `WhatsApp`; Processo `Venda` + Canal `Balcão`. Todos continuam sendo vendas.

---

# 9. Origem

A origem informa quem iniciou o atendimento.

## Origens

- Cliente
- Funcionário
- Sistema
- Integração

**Exemplos:** Canal `Marketplace` → Origem `Sistema`; Canal `WhatsApp` → Origem `Cliente`; Canal `Balcão` → Origem `Funcionário`.

---

# 10. Workflow

O Workflow descreve as etapas que o atendimento percorre. Cada processo possui seu próprio Workflow.

**Venda:**
```
Novo Atendimento → Venda → Pagamento → Emissão Fiscal → Entrega → Finalizado
```

**Ordem de Serviço:**
```
Novo Atendimento → Abrir OS → Diagnóstico → Orçamento → Aprovação → Execução → Conferência → Pagamento → Entrega
```

**Venda Consignada:**
```
Novo Atendimento → Contrato de Consignação → Remessa → Período de Consumo → Faturamento Parcial → Devolução → Encerramento
```

**Serviço Recorrente:**
```
Contrato → Agenda → Execução → Faturamento → Próximo Ciclo
```

---

# 11. Execução Especializada

O Workflow não executa regras e não executa capacidades especializadas — ele controla o fluxo documental. Processos compostos são coordenados pelo **Business Process Orchestrator (BPO)**, decisões ficam no **Business Rules Engine (BRE)** e a execução ocorre em **Domain Engines** e **Platform Services**:

- **Commercial Domain Engine** — descontos, promoções, tabelas, contratos e políticas comerciais.
- **Financial Domain Engine** — contas a receber, contas a pagar, boletos, PIX, cartões e comissões.
- **Tax/Fiscal Domain Engine** — NF-e, NFC-e, NFS-e, CT-e, CFOP, CST e impostos.
- **Stock Domain Engine** — reservas, entradas, saídas, transferências e inventário.
- **Logistics Domain Engine** — separação, conferência, expedição e transportadoras.
- **CRM Domain Engine** — histórico, relacionamento, campanhas e oportunidades.
- **Approval Engine** — aprovações reutilizáveis.
- **Communication Engine** — e-mail, WhatsApp, SMS, push e notificações internas.

---

# 12. Exemplo Completo

Cliente entra pelo WhatsApp. Deseja óleo e filtro, e solicita instalação.

```
Novo Atendimento
  → Canal: WhatsApp
  → Processos: Venda + Ordem de Serviço
  → Documentos: Pedido + Ordem de Serviço
  → Workflow
  → BPO
  → BRE
  → Domain Engines / Platform Services
  → Transactions: estoque, fiscal, financeiro, comissão
  → Events
  → Read Models: entrega, financeiro, cliente, estoque
```

Observe que o usuário nunca precisou informar TOP, CFOP, Série ou Tipo de Movimento. Tudo isso foi decidido automaticamente.

---

# 13. Benefícios

Esta arquitetura elimina diversos problemas comuns dos ERPs tradicionais:

- **Interface simples** — o usuário trabalha utilizando a linguagem da empresa.
- **Menor treinamento** — não é necessário conhecer conceitos fiscais.
- **Menos erros** — o sistema toma as decisões técnicas.
- **Escalabilidade** — novos canais (Instagram, TikTok Shop, Amazon, Mercado Livre) podem ser adicionados facilmente, sem alterar os processos.
- **Reutilização** — o mesmo processo (ex.: Venda) pode funcionar em vários canais: Balcão, WhatsApp, Marketplace, E-commerce.
- **Modularidade** — cada Domain Engine ou Platform Service possui responsabilidade única.
- **Facilidade de manutenção** — as decisões ficam centralizadas no BRE e a coordenação no BPO.

---

# 14. Comparação com ERPs Tradicionais

| ERP Tradicional | Lub System |
|-----------------|-----------------|
| Documento | Atendimento |
| TOP | Processo |
| Tipo Movimento | Workflow |
| Série | Tax/Fiscal Domain Engine |
| Financeiro Manual | Financial Domain Engine |
| Estoque Manual | Stock Domain Engine |
| Parametrizações espalhadas | Regras centralizadas |

---

# 15. Visão Final

```
Cliente
  → Novo Atendimento
  → Processo de Negócio
  → Canal
  → Workflow
  → Business Process Orchestrator
  → Business Rules Engine
  → Platform Services / Domain Engines
  → Documents
  → Transactions
  → Events
  → Projections / Read Models
```

---

# Conclusão

Esta arquitetura substitui a visão tradicional baseada em documentos fiscais por uma visão centrada no negócio. O usuário passa a trabalhar com aquilo que realmente conhece: Atendimentos, Processos, Canais e Workflows — enquanto toda a complexidade tributária, financeira, logística e fiscal permanece encapsulada em Domain Engines, Platform Services, Business Rules e processos coordenados pelo BPO.

Com isso, o sistema torna-se mais intuitivo, reduz a curva de aprendizado, diminui erros operacionais e cria uma base escalável para atender a evolução da Premium Lub e de outras empresas no futuro.
