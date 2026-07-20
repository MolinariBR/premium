# Spec — Dominio Produto e Catalogo

Versao: 1.0  
Status: proposta operacional  
Data: 20/07/2026  
Base arquitetural: ADR-002, ADR-007, ADR-008, ADR-019B, ADR-019C, ADR-020, Stack.md, Specs/domains/commercial.md, Specs/domains/inventory.md, Specs/domains/purchasing.md, Specs/domains/fiscal.md, Specs/platform-services/pricing.md, Specs/platform-services/tax.md

## 1. Objetivo

Definir o Dominio Produto e Catalogo do Premium Lub ERP.

Este dominio e responsavel pela identidade, classificacao, atributos, imagens, codigos, equivalencias, categorias, marcas, linhas, unidades de medida, dados comerciais basicos e dados fiscais cadastrais de produtos e servicos.

Ele responde:

- O que e este item?
- E produto ou servico?
- Qual codigo interno?
- Qual SKU?
- Qual codigo de barras?
- Qual marca?
- Qual categoria?
- Qual fornecedor principal?
- Qual imagem representa o item?
- Qual unidade de medida?
- Quais atributos tecnicos importam?
- Quais dados fiscais cadastrais minimos existem?
- O item pode ser vendido, comprado, estocado ou prestado?

## 2. Limite de responsabilidade

Produto e Catalogo nao deve assumir preco, estoque, compras, fiscal, financeiro ou venda.

| Responsabilidade | Dono |
|---|---|
| Identidade, classificacao, atributos, imagens e codigos do item | Dominio Produto e Catalogo / Catalog Engine |
| Preco, margem, desconto, comissao e Flex | Pricing Service |
| Saldo, lote, validade, localizacao e custo de estoque | Stock Engine |
| Cotacao, fornecedor negociado, pedido e recebimento | Purchasing Engine |
| Calculo tributario e validacao fiscal | Tax Service |
| Documento fiscal e lifecycle fiscal | Fiscal Engine |
| Venda, orcamento, carrinho e cliente | Commercial Engine |
| Contas, baixas e conciliacao | Financial Engine |
| Arquivos, imagens e anexos | File Service |
| Busca e indexacao | Search Service |
| Permissoes e auditoria | Permission & Security / Audit |

## 3. Problema

Cadastro de produto em ERP tradicional costuma virar uma tela inchada que mistura dados de venda, estoque, fiscal, compra, precificacao e fornecedores.

Isso gera:

- produto duplicado;
- servico cadastrado como produto;
- codigo inconsistente entre PDV, estoque e fiscal;
- imagem quebrada ou ausente;
- NCM, CEST ou unidade fiscal incompleta;
- categoria pouco util para busca e analytics;
- fornecedor principal confundido com fornecedor da ultima compra;
- preco cadastrado diretamente no produto;
- custo editado sem rastreabilidade;
- produto ativo para venda sem condicao operacional real;
- dificuldade para explicar por que um item nao pode ser vendido, comprado ou faturado.

O Dominio Produto e Catalogo deve ser a ficha mestra do item, mas nao o local onde todos os efeitos de negocio sao executados.

## 4. Decisao

O Premium Lub ERP deve implementar um Catalog Engine como motor especializado para identidade e governanca de produtos e servicos.

Fluxo conceitual:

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

Produto e Catalogo publica fatos cadastrais. Outros dominios decidem seus efeitos operacionais.

## 5. Principios

### 5.1 Produto nao e preco

Produto pode indicar familia comercial, unidade de venda e elegibilidade.

Preco pertence ao Pricing Service.

### 5.2 Produto nao e estoque

Produto pode informar se controla estoque, lote e validade.

Saldo, localizacao e custo operacional pertencem ao Stock Engine.

### 5.3 Produto nao e compra

Produto pode ter fornecedores homologados e fornecedor principal.

Cotacao, pedido, prazo e custo de compra pertencem ao Purchasing Engine.

### 5.4 Produto nao e fiscal completo

Produto pode conter cadastro fiscal minimo, como NCM, CEST e origem.

Calculo, validacao, regra aplicavel e documento fiscal pertencem a Tax Service e Fiscal Engine.

### 5.5 Produto e servico precisam conviver

O catalogo deve tratar:

- produto estocavel;
- produto nao estocavel;
- servico;
- kit;
- combo;
- item complementar;
- item substituto;
- item sob encomenda.

### 5.6 Codigo deve ser claro para o usuario

Codigos exibidos devem ser curtos e legiveis.

Exemplos:

- produto: `PRD-0014`;
- servico: `SRV-0543`;
- kit: `KIT-0021`.

Textos como `Codigo PRD-001284 • Produto` nao devem poluir a linha principal.

## 6. Capacidades

### 6.1 Cadastro de produto

Deve permitir:

- criar produto;
- editar produto;
- ativar/inativar;
- definir codigo interno;
- definir SKU;
- definir codigo de barras;
- definir nome comercial;
- definir nome curto;
- definir descricao;
- definir marca;
- definir categoria;
- definir linha;
- definir unidade de medida;
- definir imagens;
- definir atributos tecnicos;
- definir se controla estoque;
- definir se controla lote;
- definir se controla validade;
- definir se pode ser vendido;
- definir se pode ser comprado;
- definir se pode ir ao e-commerce;
- definir status cadastral.

### 6.2 Cadastro de servico

Deve permitir:

- criar servico;
- editar servico;
- definir codigo `SRV`;
- definir nome;
- definir categoria;
- definir tempo estimado;
- definir profissional ou area responsavel quando aplicavel;
- definir se gera comissao;
- definir se exige checklist;
- definir se pode entrar no PDV;
- definir se exige documento fiscal de servico.

### 6.3 Categorias e linhas

Deve permitir:

- categoria principal;
- subcategoria;
- linha comercial;
- familia;
- tags;
- atributos obrigatorios por categoria;
- regras de exibicao;
- agrupamento para analytics;
- agrupamento para busca.

### 6.4 Marcas

Deve permitir:

- cadastrar marca;
- vincular produtos;
- vincular fornecedor homologado;
- definir imagem/logo;
- definir status;
- consultar performance por marca via read models.

### 6.5 Fornecedores homologados

Deve permitir:

- vincular fornecedores possiveis;
- marcar fornecedor principal;
- registrar codigo do fornecedor;
- registrar embalagem padrao;
- registrar MOQ quando aplicavel;
- registrar lead time padrao;
- indicar homologacao ativa/inativa.

Negociacao e score operacional pertencem a Compras.

### 6.6 Imagens e anexos

Deve permitir:

- imagem principal;
- galeria;
- ficha tecnica;
- ficha de seguranca;
- manual;
- certificado;
- foto de embalagem;
- foto de etiqueta;
- anexos internos.

Arquivos devem ser armazenados via File Service.

### 6.7 Equivalencias e complementares

Deve permitir:

- produto substituto;
- produto equivalente;
- produto complementar;
- produto concorrente;
- kit;
- combo;
- compatibilidade com veiculo/equipamento quando aplicavel.

Essas relacoes alimentam PDV, compras, estoque, busca e IA.

### 6.8 Qualidade cadastral

Deve permitir:

- validar campos obrigatorios por tipo;
- detectar duplicidade;
- detectar codigo de barras repetido;
- detectar imagem ausente;
- detectar fiscal incompleto;
- detectar categoria ausente;
- detectar produto ativo sem fornecedor;
- detectar produto vendavel sem regra minima.

## 7. Entidades principais

### 7.1 Entidades do dominio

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

### 7.2 Entidades reutilizadas

| Entidade | Origem |
|---|---|
| Fornecedor | Resource/Party / Compras |
| Imagens e anexos | File Service |
| Preco e tabela | Pricing Service |
| Estoque, lote e validade | Stock Engine |
| NCM/CEST/validacao fiscal | Tax Service |
| Documento fiscal | Fiscal Engine |
| Venda e orcamento | Commercial Engine |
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
draft
↓
under_review
↓
active
```

Estados alternativos:

```text
inactive
blocked_for_sale
blocked_for_purchase
blocked_for_fiscal
blocked_for_stock
duplicate_suspected
missing_required_data
archived
```

## 10. Identificadores

### 10.1 Codigo interno

Padrao recomendado:

```text
PRD-0000
SRV-0000
KIT-0000
```

O codigo interno deve ser estavel e nao deve carregar significado que possa mudar.

### 10.2 SKU

SKU pode seguir regra comercial ou operacional.

Nao deve substituir o ID interno.

### 10.3 Codigo de barras

Deve suportar:

- EAN-13;
- DUN-14;
- codigo interno;
- codigo de fornecedor;
- multiplos codigos por item;
- embalagem alternativa.

### 10.4 UUID/ID tecnico

O ID tecnico deve existir para integracao e persistencia.

Nao deve ser usado como principal identificador visual para usuario.

## 11. Dados fiscais cadastrais

Produto/Catalogo pode guardar dados fiscais minimos:

- NCM;
- CEST;
- origem;
- unidade fiscal;
- codigo ANP quando aplicavel;
- tipo de item fiscal;
- indicacao de substituicao tributaria quando aplicavel;
- natureza padrao sugerida.

Regras:

- Tax Service valida se os dados sao suficientes.
- Fiscal Engine usa dados validados para documento fiscal.
- Produto nao calcula imposto.
- Produto nao decide CFOP final sozinho.

## 12. Dados comerciais cadastrais

Produto/Catalogo pode guardar:

- nome comercial;
- descricao curta;
- descricao completa;
- categoria de venda;
- imagem principal;
- marca;
- linha;
- tags;
- unidade de venda;
- quantidade por embalagem;
- multiplicidade de venda;
- item complementar;
- item substituto.

Nao deve guardar:

- preco final;
- desconto negociado;
- comissao;
- Flex;
- margem vigente.

## 13. Dados operacionais cadastrais

Produto/Catalogo pode guardar:

- controla estoque;
- controla lote;
- controla validade;
- exige numero de serie;
- exige conferencia especial;
- exige armazenamento especifico;
- unidade de compra;
- unidade de estoque;
- unidade de venda;
- conversao entre unidades;
- peso;
- volume;
- dimensoes;
- risco/manuseio quando aplicavel.

Estoque decide saldo, localizacao e disponibilidade.

Logistica decide separacao, embalagem e entrega.

## 14. Processos principais

### 14.1 Criar produto vendavel

1. Usuario cria item.
2. Catalog Engine valida campos obrigatorios.
3. Usuario informa categoria, marca, unidade e imagens.
4. Tax Service valida cadastro fiscal minimo.
5. Search indexa item.
6. Pricing pode criar pendencia de tabela.
7. Estoque pode criar pendencia de local/lote quando aplicavel.
8. Produto fica ativo quando regras minimas forem atendidas.

### 14.2 Criar servico

1. Usuario cria item do tipo servico.
2. Catalog Engine valida campos de servico.
3. Usuario define area responsavel e tempo estimado quando aplicavel.
4. Tax Service valida exigencia fiscal de servico.
5. Pricing recebe item para tabela.
6. Search indexa servico.

### 14.3 Atualizar imagem

1. Usuario envia imagem.
2. File Service armazena arquivo.
3. Catalog Engine vincula imagem ao item.
4. Search e canais comerciais recebem evento.
5. UI passa a usar fallback quando imagem falhar.

### 14.4 Detectar duplicidade

1. Usuario tenta criar produto.
2. Catalog Engine compara nome, marca, codigo de barras, SKU e fornecedor.
3. Search pode apoiar similaridade.
4. Sistema exibe possiveis duplicados.
5. Usuario confirma criacao ou vincula ao item existente.

### 14.5 Bloquear produto para venda

1. Usuario solicita bloqueio.
2. Permission valida permissao.
3. Catalog Engine altera status comercial.
4. Comercial e PDV deixam de vender.
5. Estoque permanece visivel.
6. Evento gera auditoria.

## 15. UI/UX operacional

### 15.1 Tela de produtos e servicos

A tela deve ser uma ferramenta de cadastro e consulta operacional.

Deve conter:

- busca por codigo, nome, SKU, codigo de barras, marca ou fornecedor;
- filtro por produto/servico;
- filtro por categoria;
- filtro por status;
- modo tabela;
- modo grid com imagens;
- drawer completo;
- acoes compactas;
- alerta de qualidade cadastral;
- leitura contextual com `?`;
- fila de atencao com `!`.

### 15.2 Tabela

Colunas recomendadas:

- codigo;
- imagem;
- nome;
- tipo;
- marca;
- categoria;
- status;
- fiscal;
- estoque;
- detalhes;
- acoes.

Campos que devem ir para drawer:

- descricao completa;
- atributos;
- fornecedores;
- equivalencias;
- complementares;
- anexos;
- dados fiscais;
- dados operacionais;
- historico de alteracoes;
- qualidade cadastral;
- impacto em vendas/estoque/preco.

### 15.3 Grid

Cards de produto devem exibir:

- imagem;
- codigo;
- nome;
- marca;
- status;
- indicador fiscal/estoque/preco;
- acao de detalhes.

Evitar:

- repetir nome dentro do mesmo card;
- mostrar codigo embaixo do titulo quando ja existe coluna/campo dedicado;
- imagem quebrada sem fallback;
- texto longo empurrando layout;
- preco dentro do catalogo como se fosse fonte oficial.

### 15.4 Drawer do item

Blocos:

- resumo;
- imagens;
- dados comerciais;
- dados operacionais;
- dados fiscais;
- fornecedores;
- equivalencias;
- anexos;
- status por dominio;
- pendencias;
- auditoria;
- impacto em busca, PDV, estoque, compras e fiscal.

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

### 17.1 Eventos publicados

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

### 17.2 Eventos consumidos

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

## 18. Permissoes

Permissoes minimas:

- `catalog.item.view`
- `catalog.item.create`
- `catalog.item.update`
- `catalog.item.activate`
- `catalog.item.inactivate`
- `catalog.item.block_sale`
- `catalog.item.block_purchase`
- `catalog.item.update_fiscal_data`
- `catalog.item.update_operational_data`
- `catalog.item.manage_images`
- `catalog.item.manage_supplier_links`
- `catalog.item.manage_equivalences`
- `catalog.category.manage`
- `catalog.brand.manage`
- `catalog.export`

Permissoes sensiveis:

- alterar dados fiscais;
- bloquear venda;
- bloquear compra;
- alterar unidade de medida;
- alterar codigo interno;
- mesclar duplicados;
- exportar catalogo;
- apagar imagem/anexo;
- alterar fornecedor principal.

## 19. Inteligencia artificial

O Copiloto de Produto deve responder com base no item, categoria, fiscal, estoque, compras, pricing e historico permitido.

Perguntas esperadas:

- "Esse produto pode ser vendido?"
- "O que falta para ativar este item?"
- "Existe produto duplicado?"
- "Qual imagem esta faltando?"
- "Esse produto precisa de NCM ou CEST?"
- "Qual fornecedor costuma entregar melhor?"
- "Qual item substitui este produto?"
- "Por que este produto nao aparece no PDV?"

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

Resposta ruim:

```text
O cadastro apresenta oportunidades de melhoria.
```

Resposta melhor:

```text
O produto PRD-0014 nao aparece no PDV porque esta ativo no catalogo, mas bloqueado para venda: falta validar NCM no Tax Service e nao existe tabela de preco aplicavel para o canal Balcao.
```

## 20. Indicadores

Indicadores minimos:

- produtos ativos;
- servicos ativos;
- itens bloqueados para venda;
- itens bloqueados para compra;
- itens sem imagem;
- itens sem categoria;
- itens sem fornecedor;
- itens com fiscal incompleto;
- possiveis duplicados;
- itens sem tabela de preco;
- itens sem estoque quando deveriam controlar estoque;
- qualidade cadastral;
- atualizacoes no periodo;
- itens mais buscados;
- itens com busca sem resultado relacionado.

## 21. Auditoria

Auditar:

- criacao de item;
- alteracao de nome;
- alteracao de codigo;
- alteracao de categoria;
- alteracao de marca;
- alteracao de unidade de medida;
- alteracao de dados fiscais;
- alteracao de dados operacionais;
- ativacao/inativacao;
- bloqueio/desbloqueio de venda;
- bloqueio/desbloqueio de compra;
- upload/remocao de imagem;
- fornecedor principal alterado;
- mescla de duplicados;
- exportacao.

Dados obrigatorios:

- usuario;
- item;
- campo alterado;
- valor anterior;
- valor novo;
- motivo quando sensivel;
- horario;
- correlation id.

## 22. Observabilidade

Metricas:

```text
catalog_item_create_latency_ms
catalog_item_update_latency_ms
catalog_search_latency_ms
catalog_duplicate_candidate_count
catalog_quality_issue_count
catalog_missing_image_count
catalog_missing_fiscal_data_count
catalog_image_upload_failure_count
catalog_index_update_failure_count
```

Alertas:

- aumento de produto duplicado;
- produtos ativos sem fiscal minimo;
- produtos ativos sem imagem;
- falha de indexacao;
- falha de upload de imagem;
- alteracoes sensiveis em massa;
- itens vendidos com cadastro incompleto;
- itens sem tabela de preco.

## 23. Regras de consistencia

- Produto ativo para venda precisa passar em validacao minima.
- Servico nao deve exigir saldo de estoque.
- Produto estocavel precisa indicar unidade de estoque.
- Produto com validade precisa indicar controle de lote/validade.
- Codigo interno deve ser unico.
- Codigo de barras nao deve duplicar sem regra explicita.
- Alteracao de unidade de medida deve ser auditada.
- Item bloqueado para venda nao deve aparecer como vendavel no PDV.
- Item bloqueado para compra nao deve gerar pedido novo.
- Imagem ausente deve ter fallback visual.
- Produto nao deve guardar preco final como fonte oficial.

## 24. UI/UX esperada na pagina `/produtos-servicos`

A pagina deve suportar operacao de cadastro e consulta sem virar uma planilha gigante.

Deve conter:

- busca larga e confiavel;
- filtro por produto, servico, marca, categoria e status;
- alternancia tabela/grid;
- imagens com fallback;
- coluna dedicada para codigo;
- nome sem duplicidade;
- detalhes por drawer;
- cards de indicadores apenas se forem compactos e acionaveis;
- acoes principais padronizadas;
- responsividade para desktop e tablet.

O que evitar:

- repetir codigo abaixo do nome;
- repetir nome em carrinho, tabela ou card;
- misturar preco de venda como dado mestre;
- expor dados fiscais completos na tabela principal;
- quebrar cards por texto longo;
- usar imagens externas sem fallback;
- tratar servico como produto estocavel.

## 25. Criterios de aceite

Este Spec sera considerado implementado quando:

- Catalog Engine controlar identidade e qualidade cadastral.
- Produto e servico tiverem tipos distintos.
- Codigo interno, SKU e codigo de barras tiverem papeis claros.
- Imagens forem gerenciadas via File Service.
- Search indexar produtos e servicos.
- Tax validar cadastro fiscal minimo.
- Pricing consumir item sem depender de preco no catalogo.
- Estoque consumir flags operacionais sem o catalogo controlar saldo.
- Compras consumir fornecedores homologados sem o catalogo negociar pedido.
- UI suportar tabela, grid e drawer sem duplicidade visual.
- IA responder com contexto cadastral especifico.

## 26. Fora de escopo nesta versao

Nao sera definido agora:

- PIM completo para e-commerce avancado;
- catalogo publico de marketplace;
- enriquecimento automatico por fornecedor externo;
- workflow juridico de marcas;
- gestao completa de ativos patrimoniais;
- composicao industrial avancada;
- precificacao.

## 27. Proximos passos

1. Criar Spec do Dominio Pessoas+.
2. Criar Spec do Dominio CRM/Relacionamento.
3. Criar Spec do Dominio Oficina.
4. Mapear pagina atual de `/produtos-servicos` contra este spec.
5. Definir mocks de produtos, servicos, imagens, categorias, marcas e qualidade cadastral.
