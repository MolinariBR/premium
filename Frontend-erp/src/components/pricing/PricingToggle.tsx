import { cn } from '@/lib/utils'

function PricingToggle({
  active,
  onToggle,
  label = 'Alternar configuração',
}: {
  active: boolean
  onToggle?: () => void
  label?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        'inline-flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active ? 'border-emerald-400/50 bg-emerald-400/20' : 'border-border bg-secondary',
      )}
    >
      <span className={cn('h-3.5 w-3.5 rounded-full transition-transform', active ? 'translate-x-4 bg-emerald-300' : 'bg-muted-foreground')} />
    </button>
  )
}

export default PricingToggle
