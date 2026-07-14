import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileText,
  Filter,
  Import,
  MoreHorizontal,
  PackageCheck,
  PackageOpen,
  PenLine,
  Plus,
  Search,
  ShieldCheck,
  Upload,
  Wrench,
} from 'lucide-react'

import Layout from '@/components/Layout'
import MarkupExplanation from '@/components/pricing/MarkupExplanation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  formatPricingCurrency,
  type CommercialPolicy,
  type PricingComponents,
  type PricingRule,
  type Product,
  type SupplierProductCode,
  type XmlImportItem,
} from '@/data/pricing-engine'
import { usePricingData } from '@/contexts/PricingContext'
import { calculatePrice } from '@/lib/pricing-engine'
import { cn } from '@/lib/utils'

function statusForProduct(product: Product) {
  if (!product.pricingRuleId) return 'Pendente de preço'
  return 'Ativo'
}

function ProductStatusBadge({ product }: { product: Product }) {
  const pending = !product.pricingRuleId
  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-md border',
        pending
          ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
          : 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
      )}
    >
      {statusForProduct(product)}
    </Badge>
  )
}

const catalogTableGrid = 'grid-cols-[72px_116px_minmax(260px,1fr)_128px_124px_156px_120px_140px_170px_138px_72px]'

function getPolicyName(policyId: string | undefined, policies: CommercialPolicy[]) {
  return policies.find((policy) => policy.id === policyId)?.name || 'Sem política'
}

function parseXmlImport(xml: string, supplierCodes: SupplierProductCode[], products: Product[]): XmlImportItem[] {
  if (!xml.trim()) return []

  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, 'text/xml')
  const accessKey = doc.querySelector('protNFe infProt chNFe')?.textContent || doc.querySelector('infNFe')?.getAttribute('Id')?.replace(/^NFe/, '')
  const details = Array.from(doc.querySelectorAll('det'))

  return details.map((detail, index) => {
    const productNode = detail.querySelector('prod')
    const supplierCode = productNode?.querySelector('cProd')?.textContent || undefined
    const ean = productNode?.querySelector('cEAN')?.textContent || undefined
    const matchedByEan = ean ? products.find((product) => product.ean === ean) : undefined
    const matchedBySupplier = supplierCode
      ? supplierCodes.find((mapping) => mapping.supplierCode === supplierCode)
      : undefined
    const matchedProduct = matchedByEan || products.find((product) => product.id === matchedBySupplier?.productId)

    return {
      id: `xml-${index + 1}`,
      supplierCode,
      name: productNode?.querySelector('xProd')?.textContent || `Item ${index + 1}`,
      ean,
      ncm: productNode?.querySelector('NCM')?.textContent || '',
      cfop: productNode?.querySelector('CFOP')?.textContent || undefined,
      cst: detail.querySelector('ICMS CST')?.textContent || detail.querySelector('ICMS CSOSN')?.textContent || undefined,
      costValue: Number(productNode?.querySelector('vUnCom')?.textContent || productNode?.querySelector('vProd')?.textContent || 0),
      sourceDocumentId: accessKey,
      matchedProductId: matchedProduct?.id,
    }
  })
}

function PricingRuleSelect({
  value,
  onChange,
  rules,
  placeholder = 'Escolha a regra de precificação',
}: {
  value: string | null
  onChange: (value: string | null) => void
  rules: PricingRule[]
  placeholder?: string
}) {
  return (
    <Select value={value || 'none'} onValueChange={(next) => onChange(next === 'none' ? null : next)}>
      <SelectTrigger className="bg-background/70">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">Pendente de configuração</SelectItem>
        {rules.map((rule) => (
          <SelectItem key={rule.id} value={rule.id}>{rule.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function XmlImportSheet({
  products,
  supplierCodes,
  onConfirm,
}: {
  products: Product[]
  supplierCodes: SupplierProductCode[]
  onConfirm: (items: XmlImportItem[]) => void
}) {
  const [xml, setXml] = useState('')
  const [items, setItems] = useState<XmlImportItem[]>([])

  const parse = () => setItems(parseXmlImport(xml, supplierCodes, products))

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10 gap-2 rounded-lg">
          <Import className="h-4 w-4" />
          Importar XML
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-4xl">
        <div className="border-b border-border/40 p-5">
          <SheetHeader>
            <SheetTitle>Importação de XML de entrada</SheetTitle>
            <SheetDescription>
              O XML atualiza custo e dados fiscais. A regra de venda continua sendo escolha humana no cadastro.
            </SheetDescription>
          </SheetHeader>
        </div>
        <div className="space-y-4 p-5">
          <Textarea
            value={xml}
            onChange={(event) => setXml(event.target.value)}
            placeholder="Cole aqui o XML da NF-e"
            className="min-h-48 resize-y bg-background/70 font-mono text-xs"
          />
          <Button variant="outline" className="h-10 gap-2 rounded-lg" onClick={parse}>
            <Upload className="h-4 w-4" />
            Conferir itens
          </Button>

          {items.length > 0 && (
            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={item.id} className="grid gap-3 rounded-xl border border-border/40 bg-card/80 p-4 md:grid-cols-[minmax(0,1fr)_120px_120px_140px]">
                  <label className="text-xs text-muted-foreground">
                    Produto
                    <Input value={item.name} onChange={(event) => setItems((current) => current.map((entry, i) => i === index ? { ...entry, name: event.target.value } : entry))} className="mt-1 bg-background/70 text-foreground" />
                  </label>
                  <label className="text-xs text-muted-foreground">
                    NCM
                    <Input value={item.ncm} onChange={(event) => setItems((current) => current.map((entry, i) => i === index ? { ...entry, ncm: event.target.value } : entry))} className="mt-1 bg-background/70 text-foreground" />
                  </label>
                  <label className="text-xs text-muted-foreground">
                    Custo
                    <Input value={item.costValue} type="number" onChange={(event) => setItems((current) => current.map((entry, i) => i === index ? { ...entry, costValue: Number(event.target.value) || 0 } : entry))} className="mt-1 bg-background/70 text-foreground" />
                  </label>
                  <div className="flex items-end md:justify-end">
                    <Badge variant={item.matchedProductId ? 'secondary' : 'outline'} className="rounded-md">
                      {item.matchedProductId ? 'Atualiza existente' : 'Cria pendente'}
                    </Badge>
                  </div>
                </div>
              ))}
              <Button className="w-full rounded-lg" onClick={() => onConfirm(items)}>Confirmar importação revisada</Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function ProductDetailSheet({
  product,
  onClose,
  onRuleChange,
  rules,
  components,
  policies,
}: {
  product?: Product
  onClose: (open: boolean) => void
  onRuleChange: (productId: string, ruleId: string | null) => void
  rules: PricingRule[]
  components: PricingComponents
  policies: CommercialPolicy[]
}) {
  const result = product ? calculatePrice(product, rules, components) : undefined

  return (
    <Sheet open={Boolean(product)} onOpenChange={onClose}>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-3xl">
        <div className="border-b border-border/40 p-5">
          <SheetHeader>
            <SheetTitle>{product?.name || 'Item'}</SheetTitle>
            <SheetDescription>
              O cadastro referencia uma regra existente. O preço é leitura do motor.
            </SheetDescription>
          </SheetHeader>
        </div>
        {product && result && (
          <div className="space-y-5 p-5">
            <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-card/80 p-4">
              <Avatar className="h-14 w-14 rounded-xl">
                <AvatarFallback className="rounded-xl bg-primary/10 text-primary">{product.type === 'produto' ? 'PR' : 'SV'}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <div className="font-semibold">{product.code}</div>
                <div className="text-sm text-muted-foreground">{product.sku}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="secondary" className="rounded-md">{product.type}</Badge>
                  <ProductStatusBadge product={product} />
                </div>
              </div>
            </div>
            <label className="block text-xs text-muted-foreground">
              Regra de precificação
              <div className="mt-1">
                <PricingRuleSelect value={product.pricingRuleId} rules={rules} onChange={(value) => onRuleChange(product.id, value)} />
              </div>
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/40 bg-card/80 p-3">
                <div className="text-xs text-muted-foreground">Custo</div>
                <div className="mt-1 font-semibold">{formatPricingCurrency(product.cost.value)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 p-3">
                <div className="text-xs text-muted-foreground">Preço calculado</div>
                <div className="mt-1 font-semibold text-emerald-300">{formatPricingCurrency(result.finalPrice)}</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-card/80 p-3">
                <div className="text-xs text-muted-foreground">Margem</div>
                <div className="mt-1 font-semibold">{result.marginPercent.toFixed(1)}%</div>
              </div>
            </div>
            <MarkupExplanation result={result} />
            <div className="space-y-2">
              {[
                ['Categoria', product.category],
                ['Marca', product.brand],
                ['Fornecedor', product.supplier],
                ['NCM', product.ncm],
                ['Custo origem', product.cost.source],
                ['Política', getPolicyName(product.policyId, policies)],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3 rounded-xl border border-border/30 bg-card/80 px-3 py-2.5">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="max-w-[60%] text-right text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function ProdutosServicos() {
  useHead({ title: 'Cadastro de Produtos e Serviços - Frontend Grupo Empresarial' })

  const { components, rules, products, setProducts, policies, supplierCodes } = usePricingData()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('todos')
  const [selectedId, setSelectedId] = useState<string | null>(products[0]?.id || null)

  const calculated = useMemo(() => {
    return new Map(products.map((product) => [product.id, calculatePrice(product, rules, components)]))
  }, [components, products, rules])

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return products.filter((product) => {
      const matchesQuery = !normalized || [product.code, product.sku, product.name, product.category, product.brand, product.supplier].join(' ').toLowerCase().includes(normalized)
      const matchesType = type === 'todos' || product.type === type
      return matchesQuery && matchesType
    })
  }, [products, query, type])

  const selectedProduct = products.find((product) => product.id === selectedId)
  const pendingCount = products.filter((product) => !product.pricingRuleId).length

  const updateProductRule = (productId: string, ruleId: string | null) => {
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, pricingRuleId: ruleId } : product))
  }

  const confirmXmlImport = (items: XmlImportItem[]) => {
    setProducts((current) => {
      const updated = [...current]
      items.forEach((item) => {
        if (item.matchedProductId) {
          const index = updated.findIndex((product) => product.id === item.matchedProductId)
          if (index >= 0) {
            updated[index] = {
              ...updated[index],
              ncm: item.ncm || updated[index].ncm,
              cfop: item.cfop,
              cst: item.cst,
              cost: {
                value: item.costValue,
                source: 'xml_import',
                sourceDocumentId: item.sourceDocumentId,
                importedAt: new Date().toISOString(),
              },
              updatedAt: 'Agora',
            }
          }
          return
        }

        updated.push({
          id: `xml-product-${updated.length + 1}`,
          type: 'produto',
          name: item.name,
          code: item.supplierCode || `XML-${updated.length + 1}`,
          sku: item.supplierCode || `XML-${updated.length + 1}`,
          category: 'Importado por XML',
          brand: 'A revisar',
          supplier: 'Fornecedor XML',
          ean: item.ean,
          ncm: item.ncm,
          cfop: item.cfop,
          cst: item.cst,
          cost: {
            value: item.costValue,
            source: 'xml_import',
            sourceDocumentId: item.sourceDocumentId,
            importedAt: new Date().toISOString(),
          },
          pricingRuleId: null,
          updatedAt: 'Agora',
        })
      })
      return updated
    })
  }

  return (
    <Layout>
      <TooltipProvider>
        <div className="w-full min-w-0 space-y-5 animate-in fade-in duration-500">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <PackageCheck className="h-4 w-4" />
                Itens Comerciais
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Cadastro de Produtos e Serviços</h1>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 xl:flex xl:flex-wrap xl:justify-end">
              <Button className="h-10 gap-2 rounded-lg">
                <Plus className="h-4 w-4" />
                Novo Produto
              </Button>
              <Button variant="outline" className="h-10 gap-2 rounded-lg">
                <Wrench className="h-4 w-4" />
                Novo Serviço
              </Button>
              <XmlImportSheet products={products} supplierCodes={supplierCodes} onConfirm={confirmXmlImport} />
              <Button variant="outline" className="h-10 gap-2 rounded-lg">
                <Download className="h-4 w-4" />
                Exportar
              </Button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {[
              ['Itens', products.length, PackageCheck, 'text-primary'],
              ['Produtos', products.filter((product) => product.type === 'produto').length, PackageOpen, 'text-cyan-300'],
              ['Com regra', products.length - pendingCount, CheckCircle2, 'text-emerald-300'],
              ['Pendentes', pendingCount, AlertTriangle, 'text-amber-300'],
            ].map(([label, value, Icon, color]) => (
              <Card key={label as string} className="h-full border-border/40 bg-card/80">
                <CardContent className="h-full p-4">
                  <Icon className={cn('h-5 w-5', color as string)} />
                  <div className="mt-3 text-xl font-semibold">{value as number}</div>
                  <div className="text-xs text-muted-foreground">{label as string}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-border/40 bg-card/80">
            <CardContent className="p-4">
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_170px_120px] lg:items-center">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar por código, SKU, nome, marca ou fornecedor" className="h-10 bg-background/70 pl-9" />
                </div>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="h-10 bg-background/70"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos</SelectItem>
                    <SelectItem value="produto">Produtos</SelectItem>
                    <SelectItem value="servico">Serviços</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" className="h-10 gap-2 rounded-lg">
                  <Filter className="h-4 w-4" />
                  Filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/80">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-base">Catálogo comercial</CardTitle>
                <Badge variant="secondary" className="rounded-md">{filteredProducts.length} itens</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-3 sm:p-4">
              <ScrollArea className="w-full rounded-xl border border-border/30">
                <div className="min-w-[1340px] p-2">
                  <div className={cn('sticky top-0 z-10 grid gap-2 rounded-lg border border-border/30 bg-background/80 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur', catalogTableGrid)}>
                    <span>Tipo</span>
                    <span>Código</span>
                    <span>Nome</span>
                    <span>Categoria</span>
                    <span>Marca</span>
                    <span>Fornecedor</span>
                    <span>Custo</span>
                    <span>Preço calculado</span>
                    <span>Regra</span>
                    <span>Status</span>
                    <span>Ações</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {filteredProducts.map((product) => {
                      const result = calculated.get(product.id)
                      const rule = rules.find((entry) => entry.id === product.pricingRuleId)
                      return (
                        <div
                          key={product.id}
                          role="button"
                          tabIndex={0}
                          className={cn(
                            'grid w-full cursor-pointer items-center gap-2 rounded-lg border border-transparent px-3 py-3 text-left text-sm transition-colors hover:border-border/40 hover:bg-background/55',
                            catalogTableGrid,
                            selectedId === product.id && 'border-primary/30 bg-primary/5',
                            !product.pricingRuleId && selectedId !== product.id && 'bg-amber-400/5',
                          )}
                          onClick={() => setSelectedId(product.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              setSelectedId(product.id)
                            }
                          }}
                        >
                          <span><Badge variant="secondary" className="rounded-md">{product.type}</Badge></span>
                          <span className="truncate font-medium">{product.code}</span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{product.name}</span>
                            <span className="mt-1 block text-xs text-muted-foreground">{product.sku}</span>
                          </span>
                          <span className="truncate text-muted-foreground">{product.category}</span>
                          <span className="truncate">{product.brand}</span>
                          <span className="truncate text-muted-foreground">{product.supplier}</span>
                          <span className="text-right font-medium text-muted-foreground tabular-nums">{formatPricingCurrency(product.cost.value)}</span>
                          <span className={cn('text-right font-semibold tabular-nums', result?.status === 'calculated' ? 'text-emerald-300' : 'text-amber-300')}>{formatPricingCurrency(result?.finalPrice)}</span>
                          <span className="truncate text-muted-foreground">{rule?.name || 'Selecionar regra'}</span>
                          <span><ProductStatusBadge product={product} /></span>
                          <span className="flex justify-center" onClick={(event) => event.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Ações</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onSelect={() => setSelectedId(product.id)}><Eye className="h-4 w-4" /> Visualizar</DropdownMenuItem>
                                <DropdownMenuItem><PenLine className="h-4 w-4" /> Editar</DropdownMenuItem>
                                <DropdownMenuItem><Copy className="h-4 w-4" /> Duplicar</DropdownMenuItem>
                                <DropdownMenuItem><Archive className="h-4 w-4" /> Arquivar</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/70">
            <CardContent className="grid gap-3 p-4 md:grid-cols-3">
              <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium"><ShieldCheck className="h-4 w-4" /> Regra compartilhada</div>
                <div className="text-sm text-muted-foreground">Dois produtos podem referenciar a mesma regra sem copiar impostos ou comissões.</div>
              </div>
              <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4" /> XML de entrada</div>
                <div className="text-sm text-muted-foreground">Importação atualiza custo e fiscal, nunca define regra de venda.</div>
              </div>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium"><AlertTriangle className="h-4 w-4" /> Bloqueio</div>
                    <div className="text-sm text-muted-foreground">Itens sem regra ficam pendentes e não devem ir para tabela publicada.</div>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Escolha uma regra existente para liberar cálculo e publicação.</TooltipContent>
              </Tooltip>
            </CardContent>
          </Card>

          <ProductDetailSheet
            product={selectedProduct}
            onClose={(open) => !open && setSelectedId(null)}
            onRuleChange={updateProductRule}
            rules={rules}
            components={components}
            policies={policies}
          />
        </div>
      </TooltipProvider>
    </Layout>
  )
}

export default ProdutosServicos
