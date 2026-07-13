import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  FileText,
  Package,
  Paperclip,
  ReceiptText,
  Search,
  ShoppingCart,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { usePricingData } from '@/contexts/PricingContext'
import {
  employeeRoleLabels,
  employeeRoleSearchFocus,
  type EmployeeRole,
} from '@/data/search-simulator'
import {
  groupSearchResults,
  searchGlobal,
  searchResultTypeLabels,
  type SearchEntityType,
  type SearchResult,
} from '@/lib/search-engine'
import { cn } from '@/lib/utils'

const resultTypeOrder: SearchEntityType[] = ['usuario', 'venda', 'nota', 'recibo', 'produto', 'departamento', 'anexo']

const resultTypeIcon: Record<SearchEntityType, LucideIcon> = {
  usuario: UserRound,
  venda: ShoppingCart,
  nota: FileText,
  recibo: ReceiptText,
  produto: Package,
  departamento: Building2,
  anexo: Paperclip,
}

const roleOptions: EmployeeRole[] = ['vendedor', 'financeiro', 'estoque', 'gerente', 'fiscal', 'rh']

function ResultRow({
  result,
  onSelect,
}: {
  result: SearchResult
  onSelect: (result: SearchResult) => void
}) {
  const Icon = resultTypeIcon[result.type]

  return (
    <button
      type="button"
      onClick={() => onSelect(result)}
      className="flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold">{result.title}</span>
          <Badge variant="secondary" className="rounded-md text-[10px]">
            {searchResultTypeLabels[result.type]}
          </Badge>
        </span>
        <span className="mt-1 block truncate text-xs text-muted-foreground">{result.subtitle}</span>
        <span className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{result.description}</span>
        <span className="mt-2 flex flex-wrap gap-1.5">
          {result.highlights.slice(0, 3).map((highlight) => (
            <span key={highlight} className="rounded-md border border-border/40 bg-background/70 px-2 py-1 text-[10px] text-muted-foreground">
              {highlight}
            </span>
          ))}
        </span>
        {result.related.length > 0 && (
          <span className="mt-2 flex flex-wrap gap-1.5">
            {result.related.slice(0, 3).map((relation) => (
              <span key={`${relation.type}-${relation.label}`} className="rounded-md bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                {relation.label}
              </span>
            ))}
          </span>
        )}
      </span>
    </button>
  )
}

export default function GlobalSearch({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { products } = usePricingData()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<EmployeeRole>('vendedor')

  const results = useMemo(() => searchGlobal(query, { products, role }), [products, query, role])
  const groupedResults = useMemo(() => groupSearchResults(results), [results])
  const hasQuery = query.trim().length > 0

  const selectResult = (result: SearchResult) => {
    setOpen(false)
    if (result.route) {
      navigate(result.route)
      return
    }
    toast(`${result.title}: resultado simulado sem tela dedicada`)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={cn('flex w-full max-w-xl items-center gap-2 rounded-md border border-input bg-background px-3 py-2 shadow-sm', className)}>
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && results[0]) selectResult(results[0])
            }}
            placeholder="Buscar usuários, notas, produtos e setores..."
            className="h-8 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
          />
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        sideOffset={10}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="w-[min(calc(100vw-2rem),760px)] overflow-hidden p-0"
      >
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-sm font-semibold">{hasQuery ? `Resultados para "${query}"` : 'Busca simulada'}</div>
            <div className="mt-1 line-clamp-1 text-xs text-muted-foreground">{employeeRoleSearchFocus[role]}</div>
          </div>
          <Select value={role} onValueChange={(value) => setRole(value as EmployeeRole)}>
            <SelectTrigger className="h-9 bg-background sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {roleOptions.map((option) => (
                <SelectItem key={option} value={option}>{employeeRoleLabels[option]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        <ScrollArea className="h-[min(460px,calc(100vh-14rem))]">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <div className="text-sm font-medium">Nenhum resultado encontrado</div>
              <div className="mt-1 text-xs text-muted-foreground">Tente buscar por vendedor, NF-e, recibo, produto, cliente ou setor.</div>
            </div>
          ) : (
            <div className="py-1">
              {resultTypeOrder.map((type) => {
                const items = groupedResults[type] || []
                if (items.length === 0) return null

                return (
                  <div key={type}>
                    <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-3">
                      <div className="text-[11px] font-semibold uppercase text-muted-foreground">{searchResultTypeLabels[type]}</div>
                      <Badge variant="outline" className="rounded-md text-[10px]">{items.length}</Badge>
                    </div>
                    {items.map((result) => (
                      <ResultRow key={`${result.type}-${result.id}`} result={result} onSelect={selectResult} />
                    ))}
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-muted-foreground">
          <span>{results.length} resultado(s) usando o perfil {employeeRoleLabels[role].toLowerCase()}</span>
          <Button variant="ghost" size="sm" className="h-8 rounded-md px-2 text-xs" onClick={() => setQuery('Carlos Silva')}>
            Exemplo vendedor
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
