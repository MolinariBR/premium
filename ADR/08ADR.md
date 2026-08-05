# ADR-008 — Modelo Universal de Documentos (Universal Document Model)

> **Projeto:** Lub System
> **Versão:** 1.0
> **Status:** Aceito
> **Tipo:** Arquitetura Fundamental
> **Data:** 20/07/2026
> **Autor:** Tria Inova
> **Relacionamentos:**
> - ADR-001 — Arquitetura Orientada a Processos de Negócio — Complementa
> - ADR-002 — Arquitetura de Domain Engines e Platform Services — Complementa
> - ADR-003 — Workflow Engine e Event Bus — Depende de
> - ADR-004 — Business Rules Engine — Depende de
> - ADR-005 — Organizational Engine — Depende de
> - ADR-006 — ERP Core — Complementa
> - ADR-007 — Arquitetura por Domínios — Complementa
> - Architecture Blueprint — Complementa

---

# 1. Objetivo

Este documento define o **Modelo Universal de Documentos** do Lub System.

Ao invés de tratar Pedido, Orçamento, Nota Fiscal, Ordem de Serviço, Contrato, Compra, Transferência e outros como entidades completamente diferentes, todos passam a compartilhar uma mesma estrutura base chamada **Documento**.

Cada documento representa um processo de negócio. O comportamento específico será determinado por seu tipo, workflow e regras de negócio.

---

# 2. O Problema dos ERPs Tradicionais

Em praticamente todos os ERPs encontramos estruturas semelhantes: Pedido, Orçamento, OS, Nota Fiscal, Contrato e Compra, cada um com sua própria tabela.

Cada uma implementa novamente: Histórico, Comentários, Aprovação, Impressão, Anexos, Assinaturas, Workflow, Auditoria, Eventos, Permissões, Versionamento.

O resultado é: código duplicado, alto custo de manutenção, difícil evolução, interfaces inconsistentes e baixa reutilização.

---

# 3. Filosofia

No Lub System existe apenas um conceito: **Documento**. Todo o restante representa apenas especializações:

```
Documento → Tipo Documental → Pedido
Documento → Tipo Documental → Orçamento
Documento → Tipo Documental → Ordem de Serviço
Documento → Tipo Documental → Nota Fiscal
Documento → Tipo Documental → Contrato
```

---

# 4. O que é um Documento

Documento representa qualquer registro que possua um ciclo de vida dentro do ERP. Ele pode: nascer, evoluir, gerar outros documentos, possuir histórico, receber aprovações, armazenar anexos, gerar eventos e ser concluído.

---

# 5. Documento Base

Todo documento possui obrigatoriamente: ID, Número, Tipo, Status, Empresa, Organização, Canal, Cliente, Fornecedor, Responsável, Workflow, Data de Criação, Última Alteração, Descrição, Observações — independentemente do tipo.

---

# 6. Tipos Documentais

Inicialmente o sistema deverá suportar:

- **Comercial** — Orçamento, Pedido de Venda, Pedido de Compra, Cotação.
- **Operacional** — Ordem de Serviço, Ordem de Produção, Ordem de Separação, Ordem de Transferência.
- **Fiscal** — NF-e, NFC-e, NFS-e, CT-e, MDF-e.
- **Financeiro** — Cobrança, Conta a Receber, Conta a Pagar, Recibo.
- **Contratual** — Contrato, Garantia, Convênio, Consignação.
- **Administrativo** — Solicitação, Requisição, Aprovação, Chamado Interno.

---

# 7. Especializações

Cada documento poderá possuir informações específicas. Exemplos:

- **Pedido** — Itens, Descontos, Condição Comercial.
- **OS** — Veículo, Equipamento, Técnicos, Horas Trabalhadas.
- **Nota Fiscal** — Chave, XML, Protocolo, Eventos SEFAZ.
- **Contrato** — Vigência, Renovação, Periodicidade.

As especializações nunca alteram o núcleo do Documento.

---

# 8. Estados Universais

Todo documento compartilha o mesmo ciclo de vida:

```
Criado → Rascunho → Em Edição → Em Validação → Em Aprovação
  → Aprovado → Em Execução → Concluído → Arquivado
```

Estados opcionais: Cancelado, Rejeitado, Suspenso, Expirado.

---

# 9. Workflow Universal

O Workflow conhece apenas Documentos — nunca conhece Pedido, OS ou Nota Fiscal diretamente.

**Fluxo:**

```
Documento → Consultar Workflow → Executar Próxima Etapa → Publicar Evento
```

Isso permite adicionar novos tipos documentais sem alterar o Workflow Engine.

---

# 10. Relacionamentos

Documentos podem possuir relações entre si. Exemplos: Orçamento → Pedido; Pedido → Ordem de Serviço; Pedido → Nota Fiscal; Nota Fiscal → Conta a Receber; Pedido → Garantia.

O relacionamento forma um grafo documental:

```
Cliente → Orçamento → Pedido → OS → NF → Financeiro → Garantia
```

Todo o histórico da operação permanece conectado.

---

# 11. Timeline Universal

Todos os documentos possuem timeline. Exemplo:

| Horário | Evento |
|---------|--------|
| 08:00 | Documento criado |
| 08:15 | Cliente alterado |
| 08:30 | Itens adicionados |
| 09:00 | Aprovado |
| 09:20 | NF emitida |
| 09:40 | Pagamento recebido |

---

# 12. Eventos

Todo documento publica eventos. Exemplos: `DocumentoCriado`, `DocumentoAlterado`, `DocumentoAprovado`, `DocumentoCancelado`, `DocumentoArquivado`. Motores interessados apenas escutam os eventos.

---

# 13. Aprovação Universal

Qualquer documento poderá utilizar o Motor de Aprovação. Exemplos: Pedido → Aprovação Comercial; Contrato → Aprovação Jurídica; Compra → Aprovação Financeira; OS → Aprovação Técnica. A infraestrutura permanece exatamente a mesma.

---

# 14. Comentários

Todo documento possui comentários nativos, com: Autor, Data, Resposta, Menções, Anexos.

---

# 15. Anexos

Todo documento suporta anexos: PDF, XML, Fotos, Vídeos, Áudios, Planilhas, Assinaturas, Certificados.

---

# 16. Checklist

Cada documento poderá possuir checklists. Exemplo (OS): Troca de óleo ✔, Troca do filtro ✔, Verificar vazamentos ✔.

---

# 17. Assinaturas

Todo documento poderá receber assinaturas dos tipos: Manual, Digital, ICP-Brasil, Biometria, OTP, Aprovação Eletrônica.

---

# 18. Versionamento

Todo documento será versionado:

```
Versão 1 → Versão 2 → Versão 3
```

Sempre preservando o histórico.

---

# 19. Auditoria

Toda alteração gera auditoria: quem alterou, quando, o que mudou, motivo, origem, IP, sessão.

---

# 20. Impressão

Cada documento poderá possuir diversos layouts. Exemplos: Pedido (Modelo Comercial, Modelo Simplificado, Modelo Interno); OS (Cliente, Técnico, Garantia). O documento permanece o mesmo — somente muda a visualização.

---

# 21. APIs

Toda API trabalha com Documento: Criar, Atualizar, Consultar, Cancelar e Arquivar Documento. As especializações são tratadas automaticamente.

---

# 22. Banco de Dados (Modelo Conceitual)

```
document: id, number, type_id, status_id, organization_id, workflow_id, created_at, updated_at
```

Tabelas de apoio: `document_type`, `document_status`, `document_relation`, `document_event`, `document_comment`, `document_attachment`, `document_history`, `document_tag`, `document_signature`, `document_checklist`, `document_workflow`.

As informações específicas ficam em tabelas próprias, como `sales_order_document`, `service_order_document`, `invoice_document`, `contract_document`.

---

# 23. Benefícios

- **Reutilização** — uma única infraestrutura para todos os documentos.
- **Consistência** — toda interface documental possui o mesmo comportamento.
- **Redução de Código** — não existe duplicação de funcionalidades.
- **Escalabilidade** — novos documentos podem ser adicionados sem alterar a arquitetura.
- **Auditoria** — todo o histórico permanece conectado.
- **Integração** — motores trabalham apenas com Documentos.
- **IA** — a Inteligência Artificial poderá compreender qualquer documento utilizando uma única estrutura.

---

# 24. Exemplo Completo

Cliente chega pelo WhatsApp (Canal). É criado um Documento do tipo Orçamento. Após aprovação, o Documento se torna Pedido. Depois, Ordem de Serviço. Após execução, Nota Fiscal. Depois, Conta a Receber. Após pagamento, Garantia.

Todo o processo comercial é apenas uma sequência de documentos relacionados.

---

# 25. Arquitetura Geral

```
Documento
  ├── Workflow → Comentários
  ├── Eventos → Timeline
  └── Aprovação → Auditoria
       ↓
  Especialização
       ├── Pedido
       ├── OS
       ├── Contrato
       ├── NF
       └── Financeiro
```

---

# 26. Evoluções Futuras

O Modelo Universal de Documentos permitirá adicionar facilmente novos tipos documentais, como: Checklist de Inspeção, Plano de Manutenção, Relatório Técnico, Proposta Comercial, Documento de Compliance, Documento Ambiental, Certificados, Licenças, Aprovação de Crédito e Dossiês de Clientes. Todos utilizando exatamente a mesma infraestrutura.

---

# 27. Papel como Fonte da Verdade

Este modelo é **fonte da verdade** para:

- Estrutura e estado de todos os documentos de negócio
- Ciclo de vida documental (rascunho → finalizado → cancelado)
- Versionamento e histórico de alterações
- Anexos e comentários vinculados

**Não é fonte da verdade para:**

- Transações financeiras (ver ADR-010)
- Eventos de domínio (ver ADR-003)
- Identidade de entidades (ver ADR-017)

Consultas operacionais de alta frequência devem usar **projeções** (ver ADR-020).

---

# 28. Specs Relacionados

| Spec | Descrição |
|------|-----------|
| `Specs/platform-services/files-storage.md` | Armazenamento de arquivos e documentos |
| `Specs/platform-services/reporting-print.md` | Geração de relatórios e impressão |
| `Specs/implementation/release-01-foundation-commercial.md` | Release 1 - Foundation |

---

# Conclusão

O Modelo Universal de Documentos estabelece um dos pilares arquiteturais do Lub System.

Ao substituir dezenas de modelos isolados por uma única abstração — **Documento** — o sistema ganha consistência, reutilização e capacidade de evolução.

Os diferentes tipos documentais deixam de ser entidades independentes e passam a representar apenas especializações de um conceito universal, compartilhando a mesma infraestrutura de workflow, aprovação, auditoria, eventos, comentários, anexos, versionamento e integrações.

Essa decisão reduz drasticamente a duplicação de código, simplifica a manutenção e cria uma base sólida para a expansão do ERP, permitindo que novos processos de negócio sejam incorporados sem comprometer a arquitetura existente.
