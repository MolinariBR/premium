import {
  initialCommercialPolicies,
  initialPricingRules,
  initialPriceTables,
  type CommercialPolicy,
} from '@/data/pricing-engine'

export type CommercialPolicyStatus = CommercialPolicy['status']
export type CommercialPolicyScope = string
export type CommercialItemType = 'Produto' | 'Serviço'

export { initialCommercialPolicies as commercialPolicies }
export type { CommercialPolicy }

export const getCommercialPolicy = (id?: string) =>
  initialCommercialPolicies.find((policy) => policy.id === id)

export const getCommercialPolicyName = (id?: string) =>
  getCommercialPolicy(id)?.name || 'Sem vínculo'

export const getCommercialPolicyOptions = () =>
  initialCommercialPolicies.map((policy) => policy.name)

export const getCommercialPolicyRuleCount = (policy: CommercialPolicy) =>
  policy.ruleIds.filter((ruleId) => initialPricingRules.some((rule) => rule.id === ruleId)).length

export const getCommercialPolicyTableNames = (policy: CommercialPolicy) =>
  policy.priceTableIds
    .map((tableId) => initialPriceTables.find((table) => table.id === tableId)?.name)
    .filter((name): name is string => Boolean(name))
