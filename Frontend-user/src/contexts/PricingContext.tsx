import { createContext, useContext, useState, type ReactNode } from 'react'

import {
  initialCommercialPolicies,
  initialPriceTables,
  initialPricingComponents,
  initialPricingRules,
  initialProducts,
  initialSupplierProductCodes,
  type CommercialPolicy,
  type PriceTable,
  type PricingComponents,
  type PricingRule,
  type Product,
  type SupplierProductCode,
} from '@/data/pricing-engine'

type PricingContextValue = {
  components: PricingComponents
  setComponents: React.Dispatch<React.SetStateAction<PricingComponents>>
  rules: PricingRule[]
  setRules: React.Dispatch<React.SetStateAction<PricingRule[]>>
  products: Product[]
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  policies: CommercialPolicy[]
  tables: PriceTable[]
  supplierCodes: SupplierProductCode[]
}

const PricingContext = createContext<PricingContextValue | undefined>(undefined)

function cloneComponents(components: PricingComponents): PricingComponents {
  return {
    costs: components.costs.map((item) => ({ ...item, rateioBase: item.rateioBase ? { ...item.rateioBase } : undefined })),
    taxes: components.taxes.map((item) => ({ ...item, rateHistory: item.rateHistory.map((rate) => ({ ...rate })) })),
    commissions: components.commissions.map((item) => ({ ...item, rateHistory: item.rateHistory.map((rate) => ({ ...rate })) })),
    flex: components.flex.map((item) => ({ ...item })),
    approvals: components.approvals.map((item) => ({ ...item })),
  }
}

export function PricingProvider({ children }: { children: ReactNode }) {
  const [components, setComponents] = useState<PricingComponents>(() => cloneComponents(initialPricingComponents))
  const [rules, setRules] = useState<PricingRule[]>(() => initialPricingRules.map((item) => ({ ...item })))
  const [products, setProducts] = useState<Product[]>(() => initialProducts.map((item) => ({ ...item, cost: { ...item.cost } })))
  const [policies] = useState<CommercialPolicy[]>(() => initialCommercialPolicies.map((item) => ({ ...item, ruleIds: [...item.ruleIds], priceTableIds: [...item.priceTableIds] })))
  const [tables] = useState<PriceTable[]>(() => initialPriceTables.map((item) => ({ ...item, publishedPrices: item.publishedPrices.map((price) => ({ ...price })) })))
  const [supplierCodes] = useState<SupplierProductCode[]>(() => initialSupplierProductCodes.map((item) => ({ ...item })))

  return (
    <PricingContext.Provider value={{ components, setComponents, rules, setRules, products, setProducts, policies, tables, supplierCodes }}>
      {children}
    </PricingContext.Provider>
  )
}

export function usePricingData() {
  const value = useContext(PricingContext)
  if (!value) throw new Error('usePricingData must be used inside PricingProvider')
  return value
}
