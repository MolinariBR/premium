import {
  formatPricingCurrency,
  initialPricingComponents,
  initialPricingRules,
  initialProducts,
} from '@/data/pricing-engine'
import { calculatePrice } from '@/lib/pricing-engine'

export type PricingStatus = 'precificado' | 'pendente' | 'sem-politica'

export interface ItemPricing {
  itemId: string
  costBase: number
  calculatedPrice: number
  minimumPrice: number
  idealPrice: number
  pricingStatus: PricingStatus
  pricingSource: string
  updatedAt: string
}

export const itemPricing: ItemPricing[] = initialProducts.map((product) => {
  const result = calculatePrice(product, initialPricingRules, initialPricingComponents)

  return {
    itemId: product.id,
    costBase: product.cost.value,
    calculatedPrice: result.finalPrice,
    minimumPrice: result.subtotal,
    idealPrice: result.finalPrice,
    pricingStatus: result.status === 'missing-rule' ? 'sem-politica' : result.approvalRequired ? 'pendente' : 'precificado',
    pricingSource: result.rule?.name || 'Aguardando regra de precificação',
    updatedAt: product.updatedAt,
  }
})

export const getItemPricing = (itemId?: string) =>
  itemPricing.find((pricing) => pricing.itemId === itemId)

export { formatPricingCurrency }
