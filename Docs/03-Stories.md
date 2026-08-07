# 03 — Stories

> **Fonte oficial:** `ADR/Specs/implementation/release-01-foundation-commercial.md`, `ADR/Specs/domains/commercial.md`, `ADR/Specs/domains/crm.md`, `ADR/Specs/domains/product-catalog.md`, `ADR/Specs/domains/inventory.md`, `ADR/Specs/platform-services/pricing.md`, `ADR/Specs/platform-services/approval.md`, `ADR/Specs/platform-services/notification.md`
> **Status:** Extraído da pasta ADR
> **Data:** 25/07/2026
> **Depende de:** `01-Project.md`, `02-Domain.md`

---

> **Natureza deste documento:** Este documento define as user stories da implementação inicial
> (Release 1 — Fundação Operacional Comercial). Stories descrevem **o que o usuário precisa fazer**,
> na linguagem do negócio. Não descrevem implementação técnica.

---

## 1. Atores

| Ator | Descrição |
|---|---|
| **Vendedor** | Operador de PDV, orçamentos e vendas |
| **Gerente Comercial** | Aprova exceções comerciais, gerencia políticas |
| **Gerente Financeiro** | Aprova limites e condições fora da política |
| **Atendente de Oficina** | Abre e acompanha OS na oficina |
| **Estoquista** | Controla inventário, disponibilidade e reserva |
| **Comprador** | Gera requisições e pedidos de compra |
| **Fiscal** | Emite e gerencia documentos fiscais |
| **Administrador** | Configura regras, permissões, unidades e usuários |
| **Sistema** | Executa processos automáticos (workflows, jobs, integrações) |

---

## 2. Convenções

- **Formato:** `COMO [ator], EU QUERO [ação], PARA [benefício]`
- **Prioridades:** P0 (crítico), P1 (importante), P2 (desejável)
- **Rastreabilidade:** cada story referencia a Spec/ADR de origem
- **Escopo:** apenas a Release 1 (ver 01-Project.md §3.2 e §3.3)

---

## 3. Stories por Domínio

### 3.1 Autenticação e Contexto

#### US-001 — Login no sistema

| Campo | Valor |
|---|---|
| Ator | Vendedor, Gerente, Admin |
| Ação | Fazer login com credenciais |
| Resultado | Usuário autenticado, unidade resolvida, permissões carregadas |
| Prioridade | P0 |
| Fonte | release-01 §13.1, Specs/platform-services/permission-security.md |
| Critérios | Login não depende de mock; frontend sabe usuário, unidade e permissões; permissão final permanece no backend |

**COMO** vendedor, **EU QUERO** fazer login no sistema, **PARA** acessar minhas vendas, clientes e produtos.

#### US-002 — Contexto organizacional do usuário

| Campo | Valor |
|---|---|
| Ator | Vendedor, Gerente, Admin |
| Ação | Obter contexto do usuário logado |
| Resultado | Usuário vinculado a unidade, com permissões e escopo organizacional |
| Prioridade | P0 |
| Fonte | release-01 §13.1, Specs/domains/organization.md |
| Critérios | Frontend recebe usuário, unidade, permissões e escopo; permissão final permanece no backend |

**COMO** vendedor, **EU QUERO** saber minha unidade, permissões e escopo ao entrar, **PARA** operar apenas dentro do que tenho autorização.

#### US-003 — Perfil do usuário

| Campo | Valor |
|---|---|
| Ator | Todos os usuários |
| Ação | Visualizar e editar perfil |
| Resultado | Usuário vê e edita seus dados, preferências e notificações |
| Prioridade | P2 |
| Fonte | ADR-017 (Identity), Specs/platform-services/permission-security.md |

**COMO** vendedor, **EU QUERO** visualizar e editar meu perfil, **PARA** manter meus dados e preferências atualizados.

### 3.2 CRM / Clientes

#### US-010 — Buscar cliente

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Pesquisar cliente por nome, CPF/CNPJ, telefone ou segmento |
| Resultado | Lista compacta de clientes encontrados, sem detalhes sensíveis |
| Prioridade | P0 |
| Fonte | release-01 §13.2, Specs/domains/crm.md |
| Critérios | Busca não mostra detalhes sensíveis demais; contexto completo fica em drawer; limite, crédito e Flex respeitam permissão |

**COMO** vendedor, **EU QUERO** buscar um cliente por nome, CPF/CNPJ, telefone ou segmento, **PARA** identificar rapidamente o cliente no PDV.

#### US-011 — Contexto comercial do cliente

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Visualizar contexto comercial do cliente |
| Resultado | Vendedor vê histórico, limite, Flex, tabela, preferências e alertas do cliente |
| Prioridade | P0 |
| Fonte | release-01 §19.3, Specs/domains/crm.md |
| Critérios | Drawer exibe cadastro, contatos, tipo, tabela, limite, Flex, histórico, documentos, preferências, notas e oportunidade; dados sensíveis respeitam permissão |

**COMO** vendedor, **EU QUERO** ver o contexto completo do cliente ao selecioná-lo, **PARA** oferecer as melhores condições e identificar oportunidades de venda.

#### US-012 — Carteira do vendedor

| Campo | Valor |
|---|---|
| Ator | Vendedor, Gerente |
| Ação | Visualizar carteira de clientes do vendedor |
| Resultado | Vendedor vê seus clientes; gerente vê carteiras da equipe |
| Prioridade | P1 |
| Fonte | Specs/domains/crm.md |
| Critérios | Vendedor vê própria carteira; gerente vê unidade; IA respeita o mesmo escopo |

**COMO** vendedor, **EU QUERO** visualizar minha carteira de clientes, **PARA** acompanhar meus contatos e oportunidades.

#### US-013 — Cadastrar cliente

| Campo | Valor |
|---|---|
| Ator | Vendedor, Admin |
| Ação | Cadastrar novo cliente (PF/PJ) |
| Resultado | Cliente criado como Party com papel Cliente |
| Prioridade | P1 |
| Fonte | Specs/domains/crm.md, ADR-011 (Party) |
| Critérios | Cliente é Party com Role; identificação PF/PJ; classificação varejo/atacado; contatos e endereços |

**COMO** vendedor, **EU QUERO** cadastrar um novo cliente, **PARA** iniciar o relacionamento comercial.

### 3.3 Catálogo / Produtos

#### US-020 — Buscar produto/serviço

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Pesquisar produto ou serviço no PDV |
| Resultado | Lista de produtos/serviços com código, nome, marca, fornecedor, estoque e preço |
| Prioridade | P0 |
| Fonte | release-01 §13.3, Specs/domains/product-catalog.md |
| Critérios | Produto e serviço convivem; código curto (PRD-0014, SRV-0543); imagem do File/Catalog; estoque e chegada prevista visíveis |

**COMO** vendedor, **EU QUERO** buscar produto ou serviço no PDV, **PARA** adicionar itens ao carrinho rapidamente.

#### US-021 — Visualizar detalhe do produto

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Abrir detalhe do produto/serviço |
| Resultado | Vendedor vê imagem, código, nome, marca, fornecedor, estoque, chegada prevista e elegibilidade |
| Prioridade | P1 |
| Fonte | Specs/domains/product-catalog.md |
| Critérios | Drawer de detalhes; produto inativo não pode ser vendido; serviço inativo não pode ser vendido |

**COMO** vendedor, **EU QUERO** ver o detalhe completo de um produto, **PARA** informar o cliente com precisão.

#### US-022 — Consultar disponibilidade de estoque

| Campo | Valor |
|---|---|
| Ator | Vendedor, Estoquista |
| Ação | Consultar disponibilidade e chegada prevista de produto |
| Resultado | Saldo disponível por unidade, chegada prevista e unidade alternativa |
| Prioridade | P0 |
| Fonte | release-01 §13.3, Specs/domains/inventory.md |
| Critérios | Produto sem estoque pode entrar como orçamento, mas não fechar venda sem regra específica; item com chegada prevista exibe data |

**COMO** vendedor, **EU QUERO** consultar a disponibilidade de estoque do produto, **PARA** saber se posso vender agora ou se há previsão de chegada.

### 3.4 Pricing / Precificação

#### US-030 — Simular preço

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Simular preço de venda com todas as variáveis |
| Resultado | Preço base, preço final, margem, comissão e Flex explicáveis |
| Prioridade | P0 |
| Fonte | release-01 §13.4, Specs/platform-services/pricing.md |
| Critérios | Pricing é fonte única de preço; cada ajuste de quantidade recalcula; explicação do cálculo |

**COMO** vendedor, **EU QUERO** simular o preço de venda, **PARA** mostrar ao cliente o valor correto com margem e comissão transparentes.

#### US-031 — Aplicar desconto

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Aplicar desconto em item ou carrinho |
| Resultado | Desconto calculado; se abaixo da margem mínima, exige aprovação |
| Prioridade | P0 |
| Fonte | release-01 §13.5, Specs/platform-services/pricing.md |
| Critérios | Exceção não pode ser aplicada apenas no frontend; desconto abaixo da margem mínima exige aprovação; comissão recalculada após desconto |

**COMO** vendedor, **EU QUERO** aplicar desconto no item, **PARA** fechar a venda, respeitando a política de margem.

#### US-032 — Usar Flex

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Usar saldo Flex do cliente |
| Resultado | Flex aplicado no carrinho; se acima do limite, exige aprovação |
| Prioridade | P0 |
| Fonte | release-01 §13.5, Specs/platform-services/pricing.md |
| Critérios | Uso de Flex acima do limite exige aprovação; Flex tem ledger, regra e auditoria; Flex não é desconto informal |

**COMO** vendedor, **EU QUERO** usar o saldo Flex do cliente na venda, **PARA** facilitar a negociação dentro da política comercial.

#### US-033 — Explicar preço

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Obter explicação do preço calculado |
| Resultado | Vendedor entende por que o preço foi calculado (tabela, custo, margem, desconto, Flex) |
| Prioridade | P1 |
| Fonte | Specs/platform-services/pricing.md |
| Critérios | Explicação com tabela usada, custo usado, margem alvo, margem resultante, desconto/acréscimo, comissão, Flex |

**COMO** vendedor, **EU QUERO** entender por que o preço ficou assim, **PARA** explicar ao cliente com confiança.

### 3.5 Carrinho / Orçamento / Venda

#### US-040 — Criar carrinho comercial

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Criar carrinho de venda |
| Resultado | Carrinho criado com itens, totais, margem, comissão e Flex |
| Prioridade | P0 |
| Fonte | release-01 §13.4, Specs/domains/commercial.md |
| Critérios | Cada ajuste de quantidade recalcula precificação; remover item atualiza totais; carrinho não duplica textos desnecessários |

**COMO** vendedor, **EU QUERO** montar um carrinho de venda, **PARA** preparar o pedido do cliente.

#### US-041 — Criar orçamento

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Converter carrinho em orçamento |
| Resultado | Orçamento criado com validade e snapshot de preço |
| Prioridade | P0 |
| Fonte | release-01 §13.6, Specs/domains/commercial.md |
| Critérios | Orçamento antigo não converte sem revalidar; divergências aparecem claramente; usuário entende o que mudou |

**COMO** vendedor, **EU QUERO** criar um orçamento a partir do carrinho, **PARA** enviar ao cliente e aguardar aprovação.

#### US-042 — Converter orçamento em venda

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Converter orçamento em venda |
| Resultado | Venda criada a partir do orçamento |
| Prioridade | P0 |
| Fonte | release-01 §13.6, Specs/domains/commercial.md |
| Critérios | Antes de converter, preço/estoque são revalidados; orçamento vencido exige revalidação |

**COMO** vendedor, **EU QUERO** converter o orçamento em venda, **PARA** finalizar a transação com o cliente.

#### US-043 — Fechar venda

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Fechar venda |
| Resultado | Venda fechada com reserva de estoque, eventos, auditoria e read models atualizados |
| Prioridade | P0 |
| Fonte | release-01 §13.7, Specs/domains/commercial.md |
| Critérios | Fechamento idempotente; estoque e preço revalidados no servidor; erro indica próxima ação; venda cancelada não gera novo efeito sem estorno futuro |

**COMO** vendedor, **EU QUERO** fechar a venda, **PARA** concluir o atendimento ao cliente.

#### US-044 — Cancelar venda

| Campo | Valor |
|---|---|
| Ator | Vendedor, Gerente |
| Ação | Cancelar venda |
| Resultado | Venda cancelada com auditoria e eventos; estoque estornado quando aplicável |
| Prioridade | P1 |
| Fonte | Specs/domains/commercial.md |
| Critérios | Cancelamento conforme regra; venda cancelada não pode gerar novo efeito sem fluxo de estorno futuro |

**COMO** vendedor, **EU QUERO** cancelar uma venda, **PARA** corrigir um erro na operação.

### 3.6 Aprovação

#### US-050 — Solicitar aprovação de exceção comercial

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Solicitar aprovação para desconto/Flex/acréscimo fora da política |
| Resultado | Approval request criado; aprovador notificado; venda aguarda decisão |
| Prioridade | P0 |
| Fonte | release-01 §13.5, Specs/platform-services/approval.md |
| Critérios | Exceção não pode ser aplicada apenas no frontend; aprovação precisa de justificativa; vendedor entende motivo e impacto |

**COMO** vendedor, **EU QUERO** solicitar aprovação para um desconto acima da minha alçada, **PARA** atender o cliente sem violar a política.

#### US-051 — Aprovar/rejeitar exceção comercial

| Campo | Valor |
|---|---|
| Ator | Gerente Comercial |
| Ação | Aprovar ou rejeitar solicitação de exceção |
| Resultado | Venda continua (aprovado) ou fica bloqueada (rejeitado) |
| Prioridade | P0 |
| Fonte | release-01 §13.5, Specs/platform-services/approval.md |
| Critérios | Aprovador vê contexto completo; justificativa obrigatória; evento de aprovação/rejeição |

**COMO** gerente, **EU QUERO** aprovar ou rejeitar uma exceção comercial, **PARA** garantir que a política comercial permaneça consistente.

#### US-052 — Inbox de aprovação

| Campo | Valor |
|---|---|
| Ator | Gerente |
| Ação | Visualizar fila de aprovações pendentes |
| Resultado | Gerente vê solicitações pendentes com prioridade, SLA e contexto |
| Prioridade | P1 |
| Fonte | release-01 §15, Specs/platform-services/approval.md |
| Critérios | Read model approval_inbox_rm; notificação de aprovação pendente |

**COMO** gerente, **EU QUERO** ver todas as aprovações pendentes, **PARA** priorizar minhas decisões.

### 3.7 Notificação

#### US-060 — Receber notificação de aprovação pendente

| Campo | Valor |
|---|---|
| Ator | Gerente |
| Ação | Receber notificação de aprovação pendente |
| Resultado | Gerente é alertado sem sair da tela |
| Prioridade | P0 |
| Fonte | release-01 §7.8, Specs/platform-services/notification.md |
| Critérios | Notification interna; badge; fila de atenção; evento de notificação |

**COMO** gerente, **EU QUERO** ser notificado quando há uma aprovação pendente, **PARA** decidir em tempo hábil.

#### US-061 — Fila de atenção

| Campo | Valor |
|---|---|
| Ator | Vendedor, Gerente, Estoquista |
| Ação | Visualizar fila de atenção com pendências operacionais |
| Resultado | Usuário vê pendências: aprovações, estoque, fiscal, exceções |
| Prioridade | P1 |
| Fonte | release-01 §7.8, Specs/domains/fiscal.md |
| Critérios | Badge de pendências; fila de atenção como padrão operacional |

**COMO** vendedor, **EU QUERO** ver minhas pendências em um único lugar, **PARA** não esquecer nenhuma ação necessária.

### 3.8 Estoque / Inventário

#### US-070 — Consultar saldo e disponibilidade

| Campo | Valor |
|---|---|
| Ator | Estoquista, Vendedor |
| Ação | Consultar saldo de estoque por produto/unidade |
| Resultado | Saldo disponível, reservado, em trânsito e localização |
| Prioridade | P0 |
| Fonte | release-01 §7.6, Specs/domains/inventory.md |
| Critérios | Read model pdv_product_availability_rm; custo snapshot para Pricing; unidade alternativa |

**COMO** estoquista, **EU QUERO** consultar o saldo de estoque, **PARA** saber o que está disponível para venda.

#### US-071 — Reservar estoque

| Campo | Valor |
|---|---|
| Ator | Vendedor |
| Ação | Reservar estoque no fechamento da venda |
| Resultado | Estoque reservado; se indisponível, venda não fecha |
| Prioridade | P0 |
| Fonte | release-01 §13.7, Specs/domains/inventory.md |
| Critérios | Reserva validada no servidor; idempotente; evento de reserva |

**COMO** vendedor, **EU QUERO** que o sistema reserve o estoque quando eu fechar a venda, **PARA** garantir que o produto esteja disponível para entrega.

---

## 4. Stories Fora da Release 1 (não incluir)

| Story | Motivo | Fonte |
|---|---|---|
| Emissão real de NF-e | Fora da Release 1 | release-01 §6.2 |
| Conciliação bancária real | Fora da Release 1 | release-01 §6.2 |
| Folha de pagamento completa | Fora da Release 1 | release-01 §6.2 |
| eSocial | Fora da Release 1 | release-01 §6.2 |
| Marketplace real | Fora da Release 1 | release-01 §6.2 |
| WhatsApp real em produção | Fora da Release 1 | release-01 §6.2 |
| BI empresarial completo | Fora da Release 1 | release-01 §6.2 |
| IA com ações reais | Fora da Release 1 | release-01 §6.2 |
| App mobile completo | Fora da Release 1 | release-01 §6.2 |
| Integrações externas definitivas | Fora da Release 1 | release-01 §6.2 |
| Contabilização completa | Fora da Release 1 | release-01 §6.2 |
| Frota (veículos, motoristas, telemetria) | Decisão Premium Lub | 01-Project.md §3.3 |
| Frontend-store (loja virtual) | Decisão Premium Lub | 01-Project.md §3.3 |
| Frontend-truck (logística/carga) | Decisão Premium Lub | 01-Project.md §3.3 |
| Landingpage (site institucional) | Decisão Premium Lub | 01-Project.md §3.3 |

---

## 5. Matriz de Rastreabilidade

| Story | Fonte | Prioridade |
|---|---|---|
| US-001, US-002 | release-01 §13.1, permission-security.md | P0 |
| US-003 | ADR-017, permission-security.md | P2 |
| US-010, US-011, US-012, US-013 | release-01 §13.2, crm.md | P0-P1 |
| US-020, US-021, US-022 | release-01 §13.3, product-catalog.md, inventory.md | P0-P1 |
| US-030, US-031, US-032, US-033 | release-01 §13.4/§13.5, pricing.md | P0-P1 |
| US-040, US-041, US-042, US-043, US-044 | release-01 §13.4/§13.6/§13.7, commercial.md | P0-P1 |
| US-050, US-051, US-052 | release-01 §13.5, approval.md | P0-P1 |
| US-060, US-061 | release-01 §7.8, notification.md, fiscal.md | P0-P1 |
| US-070, US-071 | release-01 §7.6/§13.7, inventory.md | P0 |