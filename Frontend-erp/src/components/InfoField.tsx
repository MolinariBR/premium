import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

function InfoField({
  label,
  children,
  mono,
  className,
}: {
  label: string
  children: ReactNode
  mono?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
        {label}
      </span>
      <span className={cn('text-sm text-foreground', mono && 'font-mono tracking-wider')}>
        {children}
      </span>
    </div>
  )
}

export default InfoField