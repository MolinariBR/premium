# ADR-001 — Arquitetura Orientada a Processos de Negócio

> **Projeto:** Premium Lub ERP
> **Versão:** 1.0
> **Status:** Em elaboração
> **Autor:** Tria Inova
> **Objetivo:** Definir a arquitetura funcional do ERP baseada em Processos de Negócio, substituindo o modelo tradicional baseado em documentos fiscais, TOPs e parametrizações complexas.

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

Toda a complexidade fiscal, financeira, logística e tributária ficará encapsulada nos motores internos do sistema.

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
Cliente → Novo Atendimento → Processo de Negócio → Canal → Workflow → Motores → Documentos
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

# 11. Motores

O Workflow não executa regras — ele apenas define o fluxo. As regras ficam concentradas nos Motores:

- **Motor Comercial** — descontos, promoções, tabelas, aprovação.
- **Motor Financeiro** — contas a receber, contas a pagar, boletos, PIX, cartões, comissões.
- **Motor Fiscal** — NF-e, NFC-e, NFS-e, CT-e, CFOP, CST, impostos.
- **Motor de Estoque** — reservas, entradas, saídas, transferências, inventário.
- **Motor Logístico** — separação, conferência, expedição, transportadoras.
- **Motor CRM** — histórico, relacionamento, campanhas, oportunidades.

---

# 12. Exemplo Completo

Cliente entra pelo WhatsApp. Deseja óleo e filtro, e solicita instalação.

```
Novo Atendimento
  → Canal: WhatsApp
  → Processos: Venda + Ordem de Serviço
  → Workflow Venda / Workflow OS
  → Motores
  → NF-e / NFS-e / Financeiro / Comissão
  → Entrega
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
- **Modularidade** — cada Motor possui responsabilidade única.
- **Facilidade de manutenção** — as regras ficam centralizadas.

---

# 14. Comparação com ERPs Tradicionais

| ERP Tradicional | Premium Lub ERP |
|-----------------|-----------------|
| Documento | Atendimento |
| TOP | Processo |
| Tipo Movimento | Workflow |
| Série | Motor Fiscal |
| Financeiro Manual | Motor Financeiro |
| Estoque Manual | Motor Estoque |
| Parametrizações espalhadas | Regras centralizadas |

---

# 15. Visão Final

```
Cliente
  → Novo Atendimento
  → Processo de Negócio
  → Canal
  → Workflow
  → Motores do ERP (Comercial, Financeiro, Fiscal, Estoque, Logística, CRM)
  → Documentos e Movimentações
```

---

# Conclusão

Esta arquitetura substitui a visão tradicional baseada em documentos fiscais por uma visão centrada no negócio. O usuário passa a trabalhar com aquilo que realmente conhece: Atendimentos, Processos, Canais e Workflows — enquanto toda a complexidade tributária, financeira, logística e fiscal permanece encapsulada dentro dos motores do ERP.

Com isso, o sistema torna-se mais intuitivo, reduz a curva de aprendizado, diminui erros operacionais e cria uma base escalável para atender a evolução da Premium Lub e de outras empresas no futuro.