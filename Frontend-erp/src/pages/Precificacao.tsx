import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  BadgeDollarSign,
  Calculator,
  CheckCircle2,
  Coins,
  CreditCard,
  Database,
  FileClock,
  History,
  Landmark,
  Layers3,
  Percent,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react'

import Layout from '@/components/Layout'
import MarkupExplanation from '@/components/pricing/MarkupExplanation'
import PricingStatusBadge from '@/components/pricing/PricingStatusBadge'
import PricingToggle from '@/components/pricing/PricingToggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'
import {
  formatPricingCurrency,
  pricingEngineSettings,
  pricingRuleScopeLabels,
  pricingTabs,
  type CommissionComponent,
  type CommercialPolicy,
  type CostComponent,
  type FlexComponent,
  type PriceTable,
  type PricingComponents,
  type PricingRule,
  type Product,
  type TaxComponent,
} from '@/data/pricing-engine'
import { usePricingData } from '@/contexts/PricingContext'
import { calculatePrice } from '@/lib/pricing-engine'
import { cn } from '@/lib/utils'

const tabIcon = {
  custos: Database,
  impostos: Landmark,
  comissoes: UserCheck,
  flex: CreditCard,
  precificacao: Calculator,
  politicas: ShieldCheck,
  tabelas: Layers3,
  simulador: Sparkles,
  historico: History,
  configuracoes: FileClock,
}

function toNumber(value: string) {
  return Number(value.replace(',', '.')) || 0
}

function latestRate(item: TaxComponent | CommissionComponent) {
  return item.rateHistory[item.rateHistory.length - 1]?.rate ?? 0
}

function SectionHeader({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0">
        <h2 className="text-base font-semibold leading-snug">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

function CostComponentsPanel({
  costs,
  onChange,
}: {
  costs: CostComponent[]
  onChange: (items: CostComponent[]) => void
}) {
  const updateCost = (id: string, patch: Partial<CostComponent>) => {
    onChange(costs.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  const updateRateioBase = (id: string, patch: Partial<NonNullable<CostComponent['rateioBase']>>) => {
    onChange(costs.map((item) => {
      if (item.id !== id) return item
      const rateioBase = item.rateioBase || { totalIndirectCost: item.value, totalUnits: 1 }
      return { ...item, rateioBase: { ...rateioBase, ...patch } }
    }))
  }

  return (
    <Card className="border-border/40 bg-card/80">
      <CardContent className="p-5">
        <SectionHeader
          title="Componentes de custo"
          description="Custos são cadastrados uma vez e referenciados por regras via id."
          action={(
            <Button
              size="sm"
              className="gap-2 rounded-md"
              onClick={() => onChange([...costs, {
                id: `cost-${costs.length + 1}`,
                type: 'direto',
                name: 'Novo custo',
                calcMethod: 'valor_fixo',
                value: 0,
                rateioBase: { totalIndirectCost: 0, totalUnits: 1 },
                appliesTo: 'ambos',
              }])}
            >
              <Plus className="h-4 w-4" />
              Novo custo
            </Button>
          )}
        />
        <div className="grid gap-3">
          {costs.map((item) => (
            <div key={item.id} className="grid gap-3 rounded-xl border border-border/40 bg-background/55 p-4 lg:grid-cols-[minmax(220px,1.25fr)_140px_180px_minmax(220px,1fr)_120px]">
              <Input value={item.name} onChange={(event) => updateCost(item.id, { name: event.target.value })} className="h-10 bg-background/70" />
              <Select value={item.type} onValueChange={(value) => updateCost(item.id, { type: value as CostComponent['type'] })}>
                <SelectTrigger className="h-10 bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="direto">Direto</SelectItem>
                  <SelectItem value="indireto">Indireto</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={item.calcMethod}
                onValueChange={(value) => {
                  const calcMethod = value as CostComponent['calcMethod']
                  updateCost(item.id, {
                    calcMethod,
                    ...(calcMethod === 'rateio' && !item.rateioBase
                      ? { rateioBase: { totalIndirectCost: item.value, totalUnits: 1 } }
                      : {}),
                  })
                }}
              >
                <SelectTrigger className="h-10 bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="valor_fixo">Valor fixo</SelectItem>
                  <SelectItem value="percentual_custo">% do custo</SelectItem>
                  <SelectItem value="rateio">Rateio</SelectItem>
                </SelectContent>
              </Select>
              {item.calcMethod === 'rateio' ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={item.rateioBase?.totalIndirectCost ?? 0}
                    type="number"
                    placeholder="Custos fixos"
                    onChange={(event) => updateRateioBase(item.id, { totalIndirectCost: toNumber(event.target.value) })}
                    className="h-10 bg-background/70"
                  />
                  <Input
                    value={item.rateioBase?.totalUnits ?? 1}
                    type="number"
                    placeholder="Unidades"
                    onChange={(event) => updateRateioBase(item.id, { totalUnits: toNumber(event.target.value) })}
                    className="h-10 bg-background/70"
                  />
                  <div className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                    Rateio aplicado: {formatPricingCurrency((item.rateioBase?.totalIndirectCost ?? item.value) / Math.max(1, item.rateioBase?.totalUnits ?? 1))}
                  </div>
                </div>
              ) : (
                <Input value={item.value} type="number" onChange={(event) => updateCost(item.id, { value: toNumber(event.target.value) })} className="h-10 bg-background/70" />
              )}
              <Select value={item.appliesTo} onValueChange={(value) => updateCost(item.id, { appliesTo: value as CostComponent['appliesTo'] })}>
                <SelectTrigger className="h-10 bg-background/70"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="produto">Produto</SelectItem>
                  <SelectItem value="servico">Serviço</SelectItem>
                  <SelectItem value="ambos">Ambos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function TaxComponentsPanel({
  taxes,
  onChange,
}: {
  taxes: TaxComponent[]
  onChange: (items: TaxComponent[]) => void
}) {
  const updateTax = (id: string, patch: Partial<TaxComponent>) => {
    onChange(taxes.map((item) => item.id === id ? { ...item, ...patch } : item))
  }

  const updateRate = (id: string, rate: number) => {
    onChange(taxes.map((item) => item.id === id
      ? { ...item, rateHistory: [{ ...item.rateHistory[item.rateHistory.length - 1], rate, validFrom: item.rateHistory[item.rateHistory.length - 1]?.validFrom || '2026-01-01' }] }
      : item))
  }

  return (
    <Card className="border-border/40 bg-card/80">
      <CardContent className="p-5">
        <SectionHeader title="Componentes tributários" description="Alíquotas têm histórico de vigência e são filtradas pelo regime tributário da regra." />
        <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
          {taxes.map((item) => (
            <div key={item.id} className="h-full rounded-xl border border-border/40 bg-background/55 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <Input value={item.name} onChange={(event) => updateTax(item.id, { name: event.target.value })} className="h-10 bg-background/70 font-semibold" />
                <PricingToggle active={item.active} onToggle={() => updateTax(item.id, { active: !item.active })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-muted-foreground">
                  Alíquota vigente
                  <Input value={latestRate(item)} type="number" onChange={(event) => updateRate(item.id, toNumber(event.target.value))} className="mt-1 h-10 bg-background/70 text-base text-foreground" />
                </label>
                <label className="text-xs text-muted-foreground">
                  Cálculo
                  <Select value={item.calculationMode} onValueChange={(value) => updateTax(item.id, { calculationMode: value as TaxComponent['calculationMode'] })}>
                    <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="por_dentro">Por dentro</SelectItem>
                      <SelectItem value="por_fora">Por fora</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.regimeRestriction.map((regime) => (
                  <Badge key={regime} variant="secondary" className="rounded-md capitalize">{regime}</Badge>
                ))}
              </div>
              <div className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                Fonte: {item.rateHistory[item.rateHistory.length - 1]?.source || 'Sem fonte normativa'}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function CommissionPanel({
  commissions,
  onChange,
}: {
  commissions: CommissionComponent[]
  onChange: (items: CommissionComponent[]) => void
}) {
  const updateRate = (id: string, rate: number) => {
    onChange(commissions.map((item) => item.id === id
      ? { ...item, rateHistory: [{ ...item.rateHistory[item.rateHistory.length - 1], rate, validFrom: item.rateHistory[item.rateHistory.length - 1]?.validFrom || '2026-01-01' }] }
      : item))
  }

  return (
    <Card className="border-border/40 bg-card/80">
      <CardContent className="p-5">
        <SectionHeader title="Componentes de comissão" description="Comissões são componentes reutilizáveis com vigência, não valores duplicados em regras." />
        <div className="grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
          {commissions.map((item) => (
            <div key={item.id} className="h-full rounded-xl border border-border/40 bg-background/55 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-semibold">{item.name}</div>
                  <div className="mt-1 truncate text-xs text-muted-foreground">{item.role} • {item.basis}</div>
                </div>
                <Badge variant="secondary" className="shrink-0 rounded-md">{item.tieredBy || 'linear'}</Badge>
              </div>
              <label className="mt-4 block text-xs text-muted-foreground">
                Percentual vigente
                <Input value={latestRate(item)} type="number" onChange={(event) => updateRate(item.id, toNumber(event.target.value))} className="mt-1 h-10 bg-background/70 text-base text-foreground" />
              </label>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function FlexPanel({ flex }: { flex: FlexComponent[] }) {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="border-border/40 bg-card/80">
        <CardContent className="p-5">
          <SectionHeader title="Configuração de Flex" description="Flex é componente reutilizável escolhido pela regra. Carteira e extrato ficam separados como consulta." />
          <div className="grid items-stretch gap-3 md:grid-cols-2">
            {flex.map((item) => (
              <div key={item.id} className="h-full rounded-xl border border-border/40 bg-background/55 p-4">
                <div className="font-semibold leading-snug">{item.name}</div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  <div className="min-h-[58px] rounded-lg bg-card/70 p-2"><span className="text-muted-foreground">Empresa</span><div className="font-semibold">{item.companyPercent}%</div></div>
                  <div className="min-h-[58px] rounded-lg bg-card/70 p-2"><span className="text-muted-foreground">Vendedor</span><div className="font-semibold">{item.sellerPercent}%</div></div>
                  <div className="min-h-[58px] rounded-lg bg-card/70 p-2"><span className="text-muted-foreground">Validade</span><div className="font-semibold">{item.expirationDays}d</div></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
        <CardHeader><CardTitle className="text-base">Carteira Flex</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[
            ['Saldo atual', 'R$ 184.200'],
            ['Disponível', 'R$ 65.800'],
            ['Em aprovação', 'R$ 12.400'],
          ].map(([label, value]) => (
            <div key={label} className="min-h-[74px] rounded-xl border border-border/40 bg-background/55 p-3">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="mt-1 text-lg font-semibold">{value}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function ComponentPicker({
  title,
  selected,
  options,
  onToggle,
}: {
  title: string
  selected: string[]
  options: { id: string; name: string }[]
  onToggle: (id: string) => void
}) {
  return (
    <div>
      <div className="mb-2 text-xs font-medium text-muted-foreground">{title}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option.id)
          return (
            <Button
              key={option.id}
              type="button"
              variant={active ? 'default' : 'outline'}
              size="sm"
              className="min-h-8 rounded-md"
              onClick={() => onToggle(option.id)}
            >
              {option.name}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

function PricingRulesPanel({
  rules,
  components,
  products,
  selectedRuleId,
  onSelectRule,
  onChange,
}: {
  rules: PricingRule[]
  components: PricingComponents
  products: Product[]
  selectedRuleId: string
  onSelectRule: (id: string) => void
  onChange: (items: PricingRule[]) => void
}) {
  const rule = rules.find((item) => item.id === selectedRuleId) || rules[0]
  const exampleProduct = products.find((product) => product.pricingRuleId === rule.id) || products[0]
  const exampleResult = exampleProduct
    ? calculatePrice({ ...exampleProduct, pricingRuleId: rule.id }, rules, components)
    : undefined

  const updateRule = (patch: Partial<PricingRule>) => {
    onChange(rules.map((item) => item.id === rule.id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item))
  }
  const toggleList = (field: 'costComponentIds' | 'taxComponentIds' | 'commissionComponentIds' | 'approvalComponentIds', id: string) => {
    const current = rule[field]
    updateRule({ [field]: current.includes(id) ? current.filter((item) => item !== id) : [...current, id] })
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
      <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
        <CardHeader><CardTitle className="text-base">Regras disponíveis</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {rules.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn('min-h-[78px] w-full rounded-xl border border-border/40 p-3 text-left transition-colors hover:bg-card', item.id === rule.id && 'bg-primary/10')}
              onClick={() => onSelectRule(item.id)}
            >
              <div className="truncate font-medium">{item.name}</div>
              <div className="mt-1 text-xs text-muted-foreground">{pricingRuleScopeLabels[item.scope]} • prioridade {item.priority}</div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border/40 bg-card/80">
        <CardContent className="space-y-5 p-5">
          <SectionHeader title="Editor de regra" description="A regra guarda referências por id. Nenhum custo, imposto, comissão, Flex ou tabela é copiado para dentro dela." />
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <label className="block text-xs text-muted-foreground">
              Nome
              <Input value={rule.name} onChange={(event) => updateRule({ name: event.target.value })} className="mt-1 h-10 bg-background/70 text-foreground" />
            </label>
            <label className="block text-xs text-muted-foreground">
              Escopo
              <Select value={rule.scope} onValueChange={(value) => updateRule({ scope: value as PricingRule['scope'] })}>
                <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(pricingRuleScopeLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </label>
            <label className="block text-xs text-muted-foreground">
              Prioridade
              <Input value={rule.priority} type="number" onChange={(event) => updateRule({ priority: toNumber(event.target.value) })} className="mt-1 h-10 bg-background/70 text-foreground" />
            </label>
            <label className="block text-xs text-muted-foreground">
              Regime
              <Select value={rule.companyTaxRegime} onValueChange={(value) => updateRule({ companyTaxRegime: value as PricingRule['companyTaxRegime'] })}>
                <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="simples">Simples</SelectItem>
                  <SelectItem value="presumido">Presumido</SelectItem>
                  <SelectItem value="real">Real</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <label className="block text-xs text-muted-foreground">
              Margem alvo
              <Input value={rule.targetMargin ?? 0} type="number" onChange={(event) => updateRule({ targetMargin: toNumber(event.target.value) })} className="mt-1 h-10 bg-background/70 text-foreground" />
            </label>
            <label className="block text-xs text-muted-foreground md:col-span-2">
              Condição
              <Input value={rule.condition || ''} onChange={(event) => updateRule({ condition: event.target.value })} className="mt-1 h-10 bg-background/70 text-foreground" />
            </label>
          </div>
          <ComponentPicker title="Custos" selected={rule.costComponentIds} options={components.costs} onToggle={(id) => toggleList('costComponentIds', id)} />
          <ComponentPicker title="Impostos" selected={rule.taxComponentIds} options={components.taxes} onToggle={(id) => toggleList('taxComponentIds', id)} />
          <ComponentPicker title="Comissões" selected={rule.commissionComponentIds} options={components.commissions} onToggle={(id) => toggleList('commissionComponentIds', id)} />
          <ComponentPicker title="Aprovações" selected={rule.approvalComponentIds} options={components.approvals} onToggle={(id) => toggleList('approvalComponentIds', id)} />
          {exampleResult && <MarkupExplanation result={exampleResult} />}
          <div>
            <div className="mb-2 text-xs font-medium text-muted-foreground">Flex</div>
            <div className="flex flex-wrap gap-2">
              <Button variant={!rule.flexComponentId ? 'default' : 'outline'} size="sm" className="min-h-8 rounded-md" onClick={() => updateRule({ flexComponentId: undefined })}>Sem Flex</Button>
              {components.flex.map((item) => (
                <Button key={item.id} variant={rule.flexComponentId === item.id ? 'default' : 'outline'} size="sm" className="min-h-8 rounded-md" onClick={() => updateRule({ flexComponentId: item.id })}>{item.name}</Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function PoliciesPanel({
  policies,
  rules,
  tables,
}: {
  policies: CommercialPolicy[]
  rules: PricingRule[]
  tables: PriceTable[]
}) {
  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-2">
      {policies.map((policy) => (
        <Card key={policy.id} className="h-full border-border/40 bg-card/80">
          <CardContent className="p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-semibold">{policy.name}</div>
                <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{policy.description}</p>
              </div>
              <PricingStatusBadge status={policy.status === 'ativa' ? 'Ativa' : policy.status} />
            </div>
            <div className="grid items-stretch gap-3 sm:grid-cols-3">
              <div className="min-h-[72px] rounded-lg bg-background/55 p-3">
                <div className="text-xs text-muted-foreground">Regras</div>
                <div className="mt-1 font-semibold">{policy.ruleIds.length}</div>
              </div>
              <div className="min-h-[72px] rounded-lg bg-background/55 p-3">
                <div className="text-xs text-muted-foreground">Tabelas</div>
                <div className="mt-1 font-semibold">{policy.priceTableIds.length}</div>
              </div>
              <div className="min-h-[72px] rounded-lg bg-background/55 p-3">
                <div className="text-xs text-muted-foreground">Aprovação</div>
                <div className="mt-1 font-semibold">{policy.approvalRequired ? 'Obrigatória' : 'Livre'}</div>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-sm">
              <div className="line-clamp-2"><span className="text-muted-foreground">Regras: </span>{policy.ruleIds.map((id) => rules.find((rule) => rule.id === id)?.name).filter(Boolean).join(', ')}</div>
              <div className="line-clamp-2"><span className="text-muted-foreground">Tabelas: </span>{policy.priceTableIds.map((id) => tables.find((table) => table.id === id)?.name).filter(Boolean).join(', ')}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function TablesPanel({
  tables,
  rules,
}: {
  tables: PriceTable[]
  rules: PricingRule[]
}) {
  return (
    <div className="space-y-4">
      {tables.map((table) => (
        <Card key={table.id} className="border-border/40 bg-card/80">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle className="text-base">{table.name}</CardTitle>
              <Badge variant="secondary" className="rounded-md">{table.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid items-stretch gap-3 md:grid-cols-3">
              {table.publishedPrices.map((price) => (
                <div key={`${table.id}-${price.productId}`} className="min-h-[118px] rounded-xl border border-border/40 bg-background/55 p-4">
                  <div className="text-xs text-muted-foreground">Produto #{price.productId}</div>
                  <div className="mt-1 text-lg font-semibold">{formatPricingCurrency(price.calculatedPrice)}</div>
                  <div className="mt-2 line-clamp-2 text-xs text-muted-foreground">Regra: {rules.find((rule) => rule.id === price.sourceRuleId)?.name}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function SimulatorPanel({
  rules,
  components,
  tables,
  products,
}: {
  rules: PricingRule[]
  components: PricingComponents
  tables: PriceTable[]
  products: Product[]
}) {
  const [productId, setProductId] = useState(products[0].id)
  const [ruleId, setRuleId] = useState(products[0].pricingRuleId || rules[0].id)
  const [tableId, setTableId] = useState(tables[0].id)
  const product = products.find((item) => item.id === productId) || products[0]
  const simulatedProduct = { ...product, pricingRuleId: ruleId }
  const result = calculatePrice(simulatedProduct, rules, components)

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="border-border/40 bg-card/80 xl:sticky xl:top-4">
        <CardContent className="space-y-4 p-5">
          <SectionHeader title="Simulador" description="Produto real + regra existente + tabela de destino. O cálculo vem de calculatePrice()." />
          <label className="block text-xs text-muted-foreground">
            Produto
            <Select value={productId} onValueChange={(value) => {
              const selected = products.find((item) => item.id === value)
              setProductId(value)
              setRuleId(selected?.pricingRuleId || rules[0].id)
            }}>
              <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
              <SelectContent>
                {products.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Regra
            <Select value={ruleId} onValueChange={setRuleId}>
              <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
              <SelectContent>
                {rules.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          <label className="block text-xs text-muted-foreground">
            Tabela destino
            <Select value={tableId} onValueChange={setTableId}>
              <SelectTrigger className="mt-1 h-10 bg-background/70 text-foreground"><SelectValue /></SelectTrigger>
              <SelectContent>
                {tables.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
        </CardContent>
      </Card>

      <Card className="border-border/40 bg-card/80">
        <CardContent className="p-5">
          <div className="mb-5 grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="min-h-[76px] rounded-lg bg-background/55 p-3"><div className="text-xs text-muted-foreground">Custo</div><div className="truncate font-semibold">{formatPricingCurrency(result.baseCost)}</div></div>
            <div className="min-h-[76px] rounded-lg bg-background/55 p-3"><div className="text-xs text-muted-foreground">Divisor</div><div className="truncate font-semibold">{result.markupDivisor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</div></div>
            <div className="min-h-[76px] rounded-lg bg-background/55 p-3"><div className="text-xs text-muted-foreground">Preço final</div><div className="truncate font-semibold text-emerald-300">{formatPricingCurrency(result.finalPrice)}</div></div>
            <div className="min-h-[76px] rounded-lg bg-background/55 p-3"><div className="text-xs text-muted-foreground">Margem</div><div className="font-semibold">{result.marginPercent.toFixed(1)}%</div></div>
          </div>
          <div className="mb-4">
            <MarkupExplanation result={result} />
          </div>
          <div className="grid items-start gap-4 lg:grid-cols-3">
            {[
              ['Custos usados', result.costLines],
              ['Impostos aplicados', result.taxLines],
              ['Comissões aplicadas', result.commissionLines],
            ].map(([title, lines]) => (
              <div key={title as string} className="rounded-xl border border-border/40 bg-background/55 p-4">
                <div className="mb-3 text-sm font-semibold">{title as string}</div>
                {(lines as typeof result.costLines).map((line) => (
                  <div key={line.id} className="flex justify-between gap-3 border-b border-border/30 py-2 text-sm last:border-b-0">
                    <span className="min-w-0 truncate text-muted-foreground">{line.label}</span>
                    <span className="shrink-0 font-medium">{formatPricingCurrency(line.amount)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {result.approvalRequired && (
            <div className="mt-4 rounded-lg border border-amber-400/40 bg-amber-400/10 p-4 text-sm text-amber-100">
              {result.approvalReasons.join(', ')}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function HistoryPanel({ components, rules }: { components: PricingComponents; rules: PricingRule[] }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card className="border-border/40 bg-card/80">
        <CardHeader><CardTitle className="text-base">Histórico de vigência</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {[...components.taxes, ...components.commissions].flatMap((component) => (
            component.rateHistory.map((rate) => (
              <div key={`${component.id}-${rate.validFrom}`} className="min-h-[72px] rounded-xl border border-border/40 bg-background/55 p-3">
                <div className="truncate font-medium">{component.name}</div>
                <div className="mt-1 text-sm text-muted-foreground">{rate.rate}% desde {rate.validFrom}{rate.validUntil ? ` até ${rate.validUntil}` : ''}</div>
              </div>
            ))
          ))}
        </CardContent>
      </Card>
      <Card className="border-border/40 bg-card/80">
        <CardHeader><CardTitle className="text-base">Versões de regras</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {rules.map((rule) => (
            <div key={rule.id} className="min-h-[72px] rounded-xl border border-border/40 bg-background/55 p-3">
              <div className="truncate font-medium">{rule.name}</div>
              <div className="text-sm text-muted-foreground">Atualizada em {new Date(rule.updatedAt).toLocaleString('pt-BR')}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function Precificacao() {
  useHead({ title: 'Motor de Precificação - Frontend Grupo Empresarial' })

  const { components, setComponents, rules, setRules, products, policies, tables } = usePricingData()
  const [activeTab, setActiveTab] = useState('custos')
  const [selectedRuleId, setSelectedRuleId] = useState(rules[0].id)

  const totals = useMemo(() => {
    const calculated = products.map((product) => calculatePrice(product, rules, components))
    return {
      activeRules: rules.filter((rule) => rule.status === 'ativa').length,
      components: components.costs.length + components.taxes.length + components.commissions.length + components.flex.length + components.approvals.length,
      pricedProducts: calculated.filter((result) => result.status === 'calculated').length,
      pendingProducts: calculated.filter((result) => result.status !== 'calculated').length,
    }
  }, [components, products, rules])

  const setCosts = (costs: CostComponent[]) => setComponents((current) => ({ ...current, costs }))
  const setTaxes = (taxes: TaxComponent[]) => setComponents((current) => ({ ...current, taxes }))
  const setCommissions = (commissions: CommissionComponent[]) => setComponents((current) => ({ ...current, commissions }))

  return (
    <Layout>
      <TooltipProvider>
        <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BadgeDollarSign className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 text-sm font-semibold text-muted-foreground">Estratégia comercial</div>
                <h1 className="text-2xl font-semibold tracking-tight">Motor de Precificação</h1>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                  Configure custos, impostos, comissões, crédito Flex, regras, políticas e simulações usando componentes reutilizáveis.
                </p>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 xl:shrink-0">
              <Button variant="outline" className="gap-2 rounded-lg" onClick={() => setActiveTab('simulador')}>
                <Calculator className="h-4 w-4" />
                Simular Venda
              </Button>
              <Button className="gap-2 rounded-lg">
                <Save className="h-4 w-4" />
                Salvar
              </Button>
            </div>
          </div>

          <div className="grid items-stretch gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Regras ativas', totals.activeRules, BadgeDollarSign],
              ['Componentes', totals.components, Coins],
              ['Itens calculados', totals.pricedProducts, CheckCircle2],
              ['Pendentes', totals.pendingProducts, Percent],
            ].map(([label, value, Icon]) => (
              <Card key={label as string} className="h-full border-border/40 bg-card/80">
                <CardContent className="p-4">
                  <div className="min-h-[82px]">
                    <Icon className="h-5 w-5 text-primary" />
                    <div className="mt-3 text-xl font-semibold">{value as number}</div>
                    <div className="text-xs text-muted-foreground">{label as string}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0">
            <div className="mb-5 flex items-center gap-3">
              <ScrollArea className="min-w-0 flex-1 rounded-lg border border-border/40 bg-card/70">
                <TabsList className="flex h-auto w-max justify-start gap-1 bg-transparent p-1">
                  {pricingTabs.map(({ id, label }) => {
                    const Icon = tabIcon[id as keyof typeof tabIcon]
                    return (
                      <TabsTrigger key={id} value={id} className="min-w-[132px] shrink-0 gap-2 rounded-md px-3 text-xs">
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </TabsTrigger>
                    )
                  })}
                </TabsList>
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </div>

            <TabsContent value="custos" className="mt-0"><CostComponentsPanel costs={components.costs} onChange={setCosts} /></TabsContent>
            <TabsContent value="impostos" className="mt-0"><TaxComponentsPanel taxes={components.taxes} onChange={setTaxes} /></TabsContent>
            <TabsContent value="comissoes" className="mt-0"><CommissionPanel commissions={components.commissions} onChange={setCommissions} /></TabsContent>
            <TabsContent value="flex" className="mt-0"><FlexPanel flex={components.flex} /></TabsContent>
            <TabsContent value="precificacao" className="mt-0"><PricingRulesPanel rules={rules} components={components} products={products} selectedRuleId={selectedRuleId} onSelectRule={setSelectedRuleId} onChange={setRules} /></TabsContent>
            <TabsContent value="politicas" className="mt-0"><PoliciesPanel policies={policies} rules={rules} tables={tables} /></TabsContent>
            <TabsContent value="tabelas" className="mt-0"><TablesPanel tables={tables} rules={rules} /></TabsContent>
            <TabsContent value="simulador" className="mt-0"><SimulatorPanel rules={rules} components={components} tables={tables} products={products} /></TabsContent>
            <TabsContent value="historico" className="mt-0"><HistoryPanel components={components} rules={rules} /></TabsContent>
            <TabsContent value="configuracoes" className="mt-0">
              <Card className="border-border/40 bg-card/80">
                <CardContent className="grid items-stretch gap-3 p-5 md:grid-cols-3">
                  {pricingEngineSettings.map((setting) => (
                    <div key={setting.id} className="min-h-[112px] rounded-xl border border-border/40 bg-background/55 p-4">
                      <div className="text-xs text-muted-foreground">{setting.scope}</div>
                      <div className="mt-1 font-semibold leading-snug">{setting.label}</div>
                      <div className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{setting.value}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </TooltipProvider>
    </Layout>
  )
}

export default Precificacao
