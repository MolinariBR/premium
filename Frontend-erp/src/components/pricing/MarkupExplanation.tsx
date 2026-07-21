import { formatPricingCurrency } from '@/data/pricing-engine'
import type { PriceCalculationResult } from '@/lib/pricing-engine'

function formatPercent(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
    maximumFractionDigits: 1,
  }).format(value)
}

function formatDivisor(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value)
}

export default function MarkupExplanation({ result }: { result: PriceCalculationResult }) {
  const totalPercent = result.totalTaxPercent + result.totalCommissionPercent + result.targetMarginPercent

  return (
    <div className="rounded-lg border border-border/40 bg-background/55 p-4 text-sm">
      <div className="font-semibold">Conta pelo markup divisor</div>
      <div className="mt-3 space-y-1 text-muted-foreground">
        <div className="flex justify-between gap-3">
          <span>Custo do produto</span>
          <span className="font-medium text-foreground">{formatPricingCurrency(result.baseCost)}</span>
        </div>
        <div>
          + Impostos ({formatPercent(result.totalTaxPercent)}%) + Comissão ({formatPercent(result.totalCommissionPercent)}%) + Margem ({formatPercent(result.targetMarginPercent)}%) = {formatPercent(totalPercent)}% do preço
        </div>
        <div>÷ pelo markup divisor ({formatDivisor(result.markupDivisor)})</div>
        <div className="flex justify-between gap-3 pt-1">
          <span>= Preço de venda</span>
          <span className="font-semibold text-emerald-300">{formatPricingCurrency(result.finalPrice)}</span>
        </div>
      </div>

      {result.status !== 'calculated' ? (
        <div className="mt-3 rounded-md border border-amber-400/40 bg-amber-400/10 p-3 text-amber-100">
          {result.approvalReasons.join(', ')}
        </div>
      ) : (
        <div className="mt-3 text-muted-foreground">
          Confirmação: depois de pagar imposto e comissão, sobram{' '}
          <span className="font-semibold text-foreground">{formatPricingCurrency(result.profitAmount)}</span>{' '}
          de lucro real ({formatPercent(result.marginPercent)}% do preço de venda), igual à margem configurada.
        </div>
      )}
    </div>
  )
}
