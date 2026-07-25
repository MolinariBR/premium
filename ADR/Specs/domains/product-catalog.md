# Spec — Domínio Produto e Catálogo

Versão: 1.0
Status: proposta operacional
Data: 20/07/2026
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/inventory.md, Specs/domains/purchasing.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md, Specs/platform-services/tax.md

## 1. Objetivo

Definir o Domínio Produto e Catálogo do Lub System: responsável pela identidade, classificação, atributos, imagens, códigos, equivalências, categorias, marcas, linhas, unidades de medida, dados comerciais básicos e dados fiscais cadastrais de produtos e serviços.

Responde: o que é este item, é produto ou serviço, qual código interno/SKU/código de barras, qual marca/categoria/fornecedor principal, qual imagem representa o item, qual unidade de medida, quais atributos técnicos importam, quais dados fiscais cadastrais mínimos existem, e se o item pode ser vendido, comprado, estocado ou prestado.

## 2. Limite de responsabilidade

Produto e Catálogo não assume preço, estoque, compras, fiscal, financeiro ou venda.

| Responsabilidade | Dono |
|---|---|
| Identidade, classificação, atributos, imagens e códigos do item | Domínio Produto e Catálogo / Catalog Engine |
| Preço, margem, desconto, comissão e Flex | Pricing Service |
| Saldo, lote, validade, localização e custo de estoque | Stock Engine |
| Cotação, fornecedor negociado, pedido e recebimento | Purchasing Engine |
| Cálculo tributário e validação fiscal | Tax Service |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Venda, orçamento, carrinho e cliente | Commercial Engine |
| Contas, baixas e conciliação | Financial Engine |
| Arquivos, imagens e anexos | File Service |
| Busca e indexação | Search Service |
| Permissões e auditoria | Permission & Security / Audit |

## 3. Problema

Cadastro de produto em ERP tradicional costuma virar uma tela inchada que mistura dados de venda, estoque, fiscal, compra, precificação e fornecedores. Isso gera: produto duplicado, serviço cadastrado como produto, código inconsistente entre PDV/estoque/fiscal, imagem quebrada ou ausente, NCM/CEST/unidade fiscal incompleta, categoria pouco útil para busca e analytics, fornecedor principal confundido com fornecedor da última compra, preço cadastrado diretamente no produto, custo editado sem rastreabilidade, produto ativo para venda sem condição operacional real, e dificuldade para explicar por que um item não pode ser vendido, comprado ou faturado.

O Domínio Produto e Catálogo deve ser a ficha mestra do item, mas não o local onde todos os efeitos de negócio são executados.

## 4. Decisão

Implementar um Catalog Engine como motor especializado para identidade e governança de produtos e serviços.

```text
Usuario cria ou atualiza item
↓
Catalog Engine valida identidade, codigos, categoria e atributos
↓
Tax Service valida cadastro fiscal minimo quando necessario
↓
File Service armazena imagens e anexos
↓
Search indexa produto/servico
↓
Eventos alimentam Comercial, Estoque, Compras, Fiscal, Pricing, Analytics e IA
```

Produto e Catálogo publica fatos cadastrais. Outros domínios decidem seus efeitos operacionais.

## 5. Princípios

**5.1 Produto não é preço** — pode indicar família comercial, unidade de venda e elegibilidade; preço pertence ao Pricing Service.

**5.2 Produto não é estoque** — pode informar se controla estoque/lote/validade; saldo, localização e custo operacional pertencem ao Stock Engine.

**5.3 Produto não é compra** — pode ter fornecedores homologados e fornecedor principal; cotação, pedido, prazo e custo de compra pertencem ao Purchasing Engine.

**5.4 Produto não é fiscal completo** — pode conter cadastro fiscal mínimo (NCM, CEST, origem); cálculo, validação, regra aplicável e documento fiscal pertencem a Tax Service e Fiscal Engine.

**5.5 Produto e serviço precisam conviver** — o catálogo trata produto estocável, não estocável, serviço, kit, combo, item complementar, substituto e sob encomenda.

**5.6 Código deve ser claro para o usuário** — códigos exibidos devem ser curtos e legíveis, ex.: produto `PRD-0014`, serviço `SRV-0543`, kit `KIT-0021`. Textos como "Código PRD-001284 • Produto" não devem poluir a linha principal.

## 6. Capacidades

**6.1 Cadastro de produto** — criar, editar, ativar/inativar, definir código interno/SKU/código de barras/nome comercial/nome curto/descrição/marca/categoria/linha/unidade de medida/imagens/atributos técnicos, definir se controla estoque/lote/validade, se pode ser vendido/comprado/ir ao e-commerce, e status cadastral.

**6.2 Cadastro de serviço** — criar, editar, definir código `SRV`, nome, categoria, tempo estimado, profissional/área responsável quando aplicável, se gera comissão, se exige checklist, se pode entrar no PDV, se exige documento fiscal de serviço.

**6.3 Categorias e linhas** — categoria principal, subcategoria, linha comercial, família, tags, atributos obrigatórios por categoria, regras de exibição, agrupamento para analytics e busca.

**6.4 Marcas** — cadastrar, vincular produtos e fornecedor homologado, definir imagem/logo e status, consultar performance por marca via read models.

**6.5 Fornecedores homologados** — vincular fornecedores possíveis, marcar fornecedor principal, registrar código do fornecedor/embalagem padrão/MOQ quando aplicável/lead time padrão, indicar homologação ativa/inativa. Negociação e score operacional pertencem a Compras.

**6.6 Imagens e anexos** — imagem principal, galeria, ficha técnica, ficha de segurança, manual, certificado, foto de embalagem/etiqueta, anexos internos. Armazenados via File Service.

**6.7 Equivalências e complementares** — produto substituto, equivalente, complementar, concorrente, kit, combo, compatibilidade com veículo/equipamento quando aplicável. Alimentam PDV, compras, estoque, busca e IA.

**6.8 Qualidade cadastral** — validar campos obrigatórios por tipo, detectar duplicidade, código de barras repetido, imagem ausente, fiscal incompleto, categoria ausente, produto ativo sem fornecedor, produto vendável sem regra mínima.

## 7. Entidades principais

```text
catalog_item
product
service
product_variant
product_category
product_line
product_brand
product_attribute
product_attribute_value
product_identifier
barcode
supplier_product_link
product_image
product_attachment
product_equivalence
product_complement
product_kit
product_quality_issue
catalog_publication
```

Entidades reutilizadas:

| Entidade | Origem |
|---|---|
| Fornecedor | Resource/Party / Compras |
| Imagens e anexos | File Service |
| Preço e tabela | Pricing Service |
| Estoque, lote e validade | Stock Engine |
| NCM/CEST/validação fiscal | Tax Service |
| Documento fiscal | Fiscal Engine |
| Venda e orçamento | Commercial Engine |
| Busca | Search Service |

## 8. Tipos de item

```text
stock_product
non_stock_product
service
kit
bundle
consumable
asset
gift
sample
```

## 9. Status cadastral

```text
draft → under_review → active
```

Estados alternativos: `inactive, blocked_for_sale, blocked_for_purchase, blocked_for_fiscal, blocked_for_stock, duplicate_suspected, missing_required_data, archived`

## 10. Identificadores

**Código interno** — padrão recomendado: `PRD-0000, SRV-0000, KIT-0000`. Deve ser estável e não carregar significado que possa mudar.

**SKU** — pode seguir regra comercial ou operacional; não substitui o ID interno.

**Código de barras** — suporta EAN-13, DUN-14, código interno, código de fornecedor, múltiplos códigos por item, embalagem alternativa.

**UUID/ID técnico** — existe para integração e persistência; não deve ser o principal identificador visual para usuário.

## 11. Dados fiscais cadastrais

Produto/Catálogo pode guardar: NCM, CEST, origem, unidade fiscal, código ANP quando aplicável, tipo de item fiscal, indicação de substituição tributária quando aplicável, natureza padrão sugerida.

Regras: Tax Service valida se os dados são suficientes; Fiscal Engine usa dados validados para documento fiscal; produto não calcula imposto nem decide CFOP final sozinho.

## 12. Dados comerciais cadastrais

Pode guardar: nome comercial, descrição curta/completa, categoria de venda, imagem principal, marca, linha, tags, unidade de venda, quantidade por embalagem, multiplicidade de venda, item complementar/substituto.

Não deve guardar: preço final, desconto negociado, comissão, Flex, margem vigente.

## 13. Dados operacionais cadastrais

Pode guardar: controla estoque/lote/validade, exige número de série, exige conferência especial ou armazenamento específico, unidade de compra/estoque/venda, conversão entre unidades, peso, volume, dimensões, risco/manuseio quando aplicável.

Estoque decide saldo, localização e disponibilidade. Logística decide separação, embalagem e entrega.

## 14. Processos principais

**Criar produto vendável:** usuário cria item → Catalog Engine valida campos obrigatórios → usuário informa categoria/marca/unidade/imagens → Tax Service valida cadastro fiscal mínimo → Search indexa item → Pricing pode criar pendência de tabela → Estoque pode criar pendência de local/lote → produto fica ativo quando regras mínimas forem atendidas.

**Criar serviço:** usuário cria item tipo serviço → Catalog Engine valida campos de serviço → usuário define área responsável e tempo estimado quando aplicável → Tax Service valida exigência fiscal de serviço → Pricing recebe item para tabela → Search indexa serviço.

**Atualizar imagem:** usuário envia imagem → File Service armazena arquivo → Catalog Engine vincula imagem ao item → Search e canais comerciais recebem evento → UI passa a usar fallback quando imagem falhar.

**Detectar duplicidade:** usuário tenta criar produto → Catalog Engine compara nome/marca/código de barras/SKU/fornecedor → Search pode apoiar similaridade → sistema exibe possíveis duplicados → usuário confirma criação ou vincula ao item existente.

**Bloquear produto para venda:** usuário solicita bloqueio → Permission valida permissão → Catalog Engine altera status comercial → Comercial e PDV deixam de vender → Estoque permanece visível → evento gera auditoria.

## 15. UI/UX operacional

**Tela de produtos e serviços** — ferramenta de cadastro e consulta operacional: busca por código/nome/SKU/código de barras/marca/fornecedor, filtro por produto/serviço/categoria/status, modo tabela e grid com imagens, drawer completo, ações compactas, alerta de qualidade cadastral, leitura contextual `?`, fila de atenção `!`.

**Tabela** — colunas: código, imagem, nome, tipo, marca, categoria, status, fiscal, estoque, detalhes, ações. Vão para drawer: descrição completa, atributos, fornecedores, equivalências, complementares, anexos, dados fiscais/operacionais, histórico de alterações, qualidade cadastral, impacto em vendas/estoque/preço.

**Grid** — cards exibem imagem, código, nome, marca, status, indicador fiscal/estoque/preço, ação de detalhes. Evitar: repetir nome dentro do mesmo card, mostrar código embaixo do título quando já existe coluna/campo dedicado, imagem quebrada sem fallback, texto longo empurrando layout, preço dentro do catálogo como se fosse fonte oficial.

**Drawer do item** — blocos: resumo, imagens, dados comerciais/operacionais/fiscais, fornecedores, equivalências, anexos, status por domínio, pendências, auditoria, impacto em busca/PDV/estoque/compras/fiscal.

## 16. APIs conceituais

```http
GET /catalog/items
POST /catalog/items
GET /catalog/items/{item_id}
PATCH /catalog/items/{item_id}
POST /catalog/items/{item_id}/activate
POST /catalog/items/{item_id}/inactivate
POST /catalog/items/{item_id}/block-sale
POST /catalog/items/{item_id}/block-purchase
GET /catalog/items/{item_id}/quality
POST /catalog/items/{item_id}/images
DELETE /catalog/items/{item_id}/images/{image_id}
POST /catalog/items/{item_id}/supplier-links
POST /catalog/items/{item_id}/equivalences
POST /catalog/items/{item_id}/complements
GET /catalog/categories
POST /catalog/categories
GET /catalog/brands
POST /catalog/brands
```

## 17. Eventos

**Publicados:**
```text
catalog.item_created
catalog.item_updated
catalog.item_activated
catalog.item_inactivated
catalog.item_blocked_for_sale
catalog.item_blocked_for_purchase
catalog.item_fiscal_data_updated
catalog.item_operational_data_updated
catalog.item_image_updated
catalog.item_supplier_linked
catalog.item_equivalence_updated
catalog.item_quality_issue_found
catalog.item_quality_issue_resolved
catalog.category_updated
catalog.brand_updated
```

**Consumidos:**
```text
file.available
tax.validation_completed
tax.validation_failed
pricing.table_created
inventory.cost_snapshot_updated
inventory.rupture_predicted
purchasing.supplier_score_updated
commercial.sale_closed
search.index_updated
```

## 18. Permissões

Mínimas: `catalog.item.view, catalog.item.create, catalog.item.update, catalog.item.activate, catalog.item.inactivate, catalog.item.block_sale, catalog.item.block_purchase, catalog.item.update_fiscal_data, catalog.item.update_operational_data, catalog.item.manage_images, catalog.item.manage_supplier_links, catalog.item.manage_equivalences, catalog.category.manage, catalog.brand.manage, catalog.export`.

Sensíveis: alterar dados fiscais, bloquear venda/compra, alterar unidade de medida, alterar código interno, mesclar duplicados, exportar catálogo, apagar imagem/anexo, alterar fornecedor principal.

## 19. Inteligência artificial

O Copiloto de Produto responde com base no item, categoria, fiscal, estoque, compras, pricing e histórico permitido.

Perguntas esperadas: "Esse produto pode ser vendido?", "O que falta para ativar este item?", "Existe produto duplicado?", "Qual imagem está faltando?", "Esse produto precisa de NCM ou CEST?", "Qual fornecedor costuma entregar melhor?", "Qual item substitui este produto?", "Por que este produto não aparece no PDV?"

Tools candidatas:
```text
catalog_get_item
catalog_search_items
catalog_validate_item_quality
catalog_find_duplicates
catalog_get_supplier_links
catalog_get_equivalences
catalog_get_complements
catalog_explain_item_status
catalog_get_missing_data
catalog_get_channel_visibility
```

Resposta ruim: "O cadastro apresenta oportunidades de melhoria."
Resposta melhor: "O produto PRD-0014 não aparece no PDV porque está ativo no catálogo, mas bloqueado para venda: falta validar NCM no Tax Service e não existe tabela de preço aplicável para o canal Balcão."

## 20. Indicadores

Produtos e serviços ativos, itens bloqueados para venda/compra, itens sem imagem/categoria/fornecedor, itens com fiscal incompleto, possíveis duplicados, itens sem tabela de preço, itens sem estoque quando deveriam controlar estoque, qualidade cadastral, atualizações no período, itens mais buscados, itens com busca sem resultado relacionado.

## 21. Auditoria

Auditar: criação de item, alteração de nome/código/categoria/marca/unidade de medida/dados fiscais/dados operacionais, ativação/inativação, bloqueio/desbloqueio de venda ou compra, upload/remoção de imagem, fornecedor principal alterado, mescla de duplicados, exportação.

Dados obrigatórios: usuário, item, campo alterado, valor anterior, valor novo, motivo quando sensível, horário, correlation id.

## 22. Observabilidade

Métricas: `catalog_item_create_latency_ms, catalog_item_update_latency_ms, catalog_search_latency_ms, catalog_duplicate_candidate_count, catalog_quality_issue_count, catalog_missing_image_count, catalog_missing_fiscal_data_count, catalog_image_upload_failure_count, catalog_index_update_failure_count`.

Alertas: aumento de produto duplicado, produtos ativos sem fiscal mínimo ou sem imagem, falha de indexação, falha de upload de imagem, alterações sensíveis em massa, itens vendidos com cadastro incompleto, itens sem tabela de preço.

## 23. Regras de consistência

Produto ativo para venda precisa passar em validação mínima. Serviço não deve exigir saldo de estoque. Produto estocável precisa indicar unidade de estoque; produto com validade precisa indicar controle de lote/validade. Código interno deve ser único; código de barras não deve duplicar sem regra explícita. Alteração de unidade de medida deve ser auditada. Item bloqueado para venda não aparece como vendável no PDV; bloqueado para compra não gera pedido novo. Imagem ausente deve ter fallback visual. Produto não deve guardar preço final como fonte oficial.

## 24. UI/UX esperada na página `/produtos-servicos`

Deve suportar operação de cadastro e consulta sem virar uma planilha gigante: busca larga e confiável, filtro por produto/serviço/marca/categoria/status, alternância tabela/grid, imagens com fallback, coluna dedicada para código, nome sem duplicidade, detalhes por drawer, cards de indicadores compactos e acionáveis, ações principais padronizadas, responsividade para desktop e tablet.

Evitar: repetir código abaixo do nome, repetir nome em carrinho/tabela/card, misturar preço de venda como dado mestre, expor dados fiscais completos na tabela principal, quebrar cards por texto longo, usar imagens externas sem fallback, tratar serviço como produto estocável.

## 25. Critérios de aceite

- Catalog Engine controla identidade e qualidade cadastral.
- Produto e serviço têm tipos distintos.
- Código interno, SKU e código de barras têm papéis claros.
- Imagens são gerenciadas via File Service.
- Search indexa produtos e serviços.
- Tax valida cadastro fiscal mínimo.
- Pricing consome item sem depender de preço no catálogo.
- Estoque consome flags operacionais sem o catálogo controlar saldo.
- Compras consome fornecedores homologados sem o catálogo negociar pedido.
- UI suporta tabela, grid e drawer sem duplicidade visual.
- IA responde com contexto cadastral específico.

## 26. Fora de escopo nesta versão

PIM completo para e-commerce avançado, catálogo público de marketplace, enriquecimento automático por fornecedor externo, workflow jurídico de marcas, gestão completa de ativos patrimoniais, composição industrial avançada, precificação.

## 27. Próximos passos

1. Criar Spec do Domínio Pessoas+.
2. Criar Spec do Domínio CRM/Relacionamento.
3. Criar Spec do Domínio Oficina.
4. Mapear página atual de `/produtos-servicos` contra este spec.
5. Definir mocks de produtos, serviços, imagens, categorias, marcas e qualidade cadastral.