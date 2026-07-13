import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

function PricingStatusBadge({ status }: { status: string }) {
  const className = status.includes('Ativa') || status === 'Aprovado'
    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
    : status.includes('Revisão') || status === 'Pendente' || status.includes('Aprovação')
      ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
      : 'border-muted bg-secondary text-muted-foreground'

  return <Badge variant="outline" className={cn('rounded-md border', className)}>{status}</Badge>
}

export default PricingStatusBadge
