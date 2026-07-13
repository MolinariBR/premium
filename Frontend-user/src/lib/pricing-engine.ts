import type {
  CommissionComponent,
  CostComponent,
  PricingComponents,
  PricingRule,
  Product,
  TaxComponent,
} from '@/data/pricing-engine'

export type CalculationLine = {
  id: string
  label: string
  amount: number
  detail?: string
}

export type PriceCalculationResult = {
  productId: string
  rule?: PricingRule
  status: 'calculated' | 'missing-rule' | 'blocked'
  baseCost: number
  costLines: CalculationLine[]
  taxLines: CalculationLine[]
  commissionLines: CalculationLine[]
  flexLine?: CalculationLine
  subtotal: number
  finalPrice: number
  markupDivisor: number
  totalTaxPercent: number
  totalCommissionPercent: number
  targetMarginPercent: number
  profitAmount: number
  marginPercent: number
  approvalRequired: boolean
  approvalReasons: string[]
}

function isActiveOnDate(entry: { validFrom: string; validUntil?: string }, asOfDate: string) {
  const current = new Date(asOfDate).getTime()
  const from = new Date(entry.validFrom).getTime()
  const until = entry.validUntil ? new Date(entry.validUntil).getTime() : Number.POSITIVE_INFINITY

  return current >= from && current <= until
}

function currentRate(component: TaxComponent | CommissionComponent, asOfDate: string) {
  const activeRate = [...component.rateHistory]
    .reverse()
    .find((entry) => isActiveOnDate(entry, asOfDate))

  return activeRate?.rate ?? 0
}

function calculateCost(component: CostComponent, product: Product) {
  if (component.id === 'cost-compra') return product.cost.value
  if (component.calcMethod === 'valor_fixo') return component.value
  if (component.calcMethod === 'rateio') {
    const totalIndirectCost = component.rateioBase?.totalIndirectCost ?? component.value
    const totalUnits = component.rateioBase?.totalUnits ?? 1
    return totalIndirectCost / Math.max(1, totalUnits)
  }
  return product.cost.value * (component.value / 100)
}

export function calculatePrice(
  product: Product,
  rules: PricingRule[],
  components: PricingComponents,
  asOfDate: string = new Date().toISOString(),
): PriceCalculationResult {
  const rule = product.pricingRuleId
    ? rules.find((entry) => entry.id === product.pricingRuleId)
    : undefined

  if (!rule) {
    return {
      productId: product.id,
      status: 'missing-rule',
      baseCost: product.cost.value,
      costLines: [],
      taxLines: [],
      commissionLines: [],
      subtotal: product.cost.value,
      finalPrice: 0,
      markupDivisor: 0,
      totalTaxPercent: 0,
      totalCommissionPercent: 0,
      targetMarginPercent: 0,
      profitAmount: 0,
      marginPercent: 0,
      approvalRequired: true,
      approvalReasons: ['Produto pendente de configuração de preço'],
    }
  }

  const costLines = rule.costComponentIds
    .map((id) => components.costs.find((component) => component.id === id))
    .filter((component): component is CostComponent => Boolean(component))
    .filter((component) => component.appliesTo === 'ambos' || component.appliesTo === product.type)
    .map((component) => ({
      id: component.id,
      label: component.name,
      amount: calculateCost(component, product),
      detail: component.calcMethod,
    }))

  const baseCost = costLines.reduce((sum, line) => sum + line.amount, 0)
  const targetMarginPercent = rule.targetMargin ?? 0
  const taxDefinitions = rule.taxComponentIds
    .map((id) => components.taxes.find((component) => component.id === id))
    .filter((component): component is TaxComponent => Boolean(component))
    .filter((component) => component.active && component.regimeRestriction.includes(rule.companyTaxRegime))
    .map((component) => {
      const rate = currentRate(component, asOfDate)
      return { component, rate }
    })

  const commissionDefinitions = rule.commissionComponentIds
    .map((id) => components.commissions.find((component) => component.id === id))
    .filter((component): component is CommissionComponent => Boolean(component))
    .map((component) => {
      const rate = currentRate(component, asOfDate)
      return { component, rate }
    })

  const totalTaxPercent = taxDefinitions.reduce((sum, item) => sum + item.rate, 0)
  const totalCommissionPercent = commissionDefinitions.reduce((sum, item) => sum + item.rate, 0)
  const markupDivisor = 1 - (totalTaxPercent + totalCommissionPercent + targetMarginPercent) / 100
  const impossibleRuleReason = 'Soma de impostos, comissões e margem ultrapassa 100% do preço — regra inviável'

  if (markupDivisor <= 0) {
    return {
      productId: product.id,
      rule,
      status: 'blocked',
      baseCost,
      costLines,
      taxLines: [],
      commissionLines: [],
      subtotal: baseCost,
      finalPrice: 0,
      markupDivisor,
      totalTaxPercent,
      totalCommissionPercent,
      targetMarginPercent,
      profitAmount: 0,
      marginPercent: 0,
      approvalRequired: true,
      approvalReasons: [impossibleRuleReason],
    }
  }

  const finalPrice = baseCost / Math.max(0.01, markupDivisor)
  const subtotal = baseCost
  const taxLines = taxDefinitions.map(({ component, rate }) => ({
    id: component.id,
    label: component.name,
    amount: finalPrice * (rate / 100),
    detail: `${rate}% ${component.calculationMode}`,
  }))
  const commissionLines = commissionDefinitions.map(({ component, rate }) => ({
    id: component.id,
    label: component.name,
    amount: finalPrice * (rate / 100),
    detail: `${rate}% sobre ${component.basis}`,
  }))
  const taxTotal = taxLines.reduce((sum, line) => sum + line.amount, 0)
  const commissionTotal = commissionLines.reduce((sum, line) => sum + line.amount, 0)
  const profitAmount = finalPrice - baseCost - taxTotal - commissionTotal
  const marginPercent = finalPrice ? (profitAmount / finalPrice) * 100 : 0
  const flexComponent = rule.flexComponentId
    ? components.flex.find((component) => component.id === rule.flexComponentId)
    : undefined
  const flexLine = flexComponent
    ? {
        id: flexComponent.id,
        label: flexComponent.name,
        amount: finalPrice * ((flexComponent.companyPercent + flexComponent.sellerPercent) / 100),
        detail: `${flexComponent.companyPercent + flexComponent.sellerPercent}%`,
      }
    : undefined

  const approvalReasons = rule.approvalComponentIds
    .map((id) => components.approvals.find((component) => component.id === id))
    .filter(Boolean)
    .flatMap((component) => {
      if (!component) return []
      if (component.triggerType === 'margem_abaixo_de' && marginPercent < component.threshold) {
        return [`${component.name}: ${marginPercent.toFixed(1)}% abaixo de ${component.threshold}%`]
      }
      return []
    })

  return {
    productId: product.id,
    rule,
    status: approvalReasons.length > 0 && rule.fallback === 'bloquear' ? 'blocked' : 'calculated',
    baseCost,
    costLines,
    taxLines,
    commissionLines,
    flexLine,
    subtotal,
    finalPrice,
    markupDivisor,
    totalTaxPercent,
    totalCommissionPercent,
    targetMarginPercent,
    profitAmount,
    marginPercent,
    approvalRequired: approvalReasons.length > 0,
    approvalReasons,
  }
}

export function getPublishedPrice(productId: string, tableId: string, tables: { id: string; publishedPrices: { productId: string; calculatedPrice: number }[] }[]) {
  return tables.find((table) => table.id === tableId)?.publishedPrices.find((price) => price.productId === productId)
}
