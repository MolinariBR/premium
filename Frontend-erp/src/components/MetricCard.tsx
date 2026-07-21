import type { LucideIcon } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'

function MetricCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: string
  icon: LucideIcon
  color: string
}) {
  return (
    <Card className="h-full border-border/40 bg-card/80">
      <CardContent className="p-4">
        <div className="min-h-[82px]">
          <Icon className={`h-5 w-5 ${color}`} />
          <p className="mt-3 truncate text-lg font-semibold">{value}</p>
          <p className="truncate text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default MetricCard
