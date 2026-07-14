import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  Archive,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  Filter,
  Import,
  MoreHorizontal,
  PenLine,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  auxiliaryGroups,
  auxiliaryRecords,
  type AuxiliaryRecord,
  type AuxiliaryStatus,
  type AuxiliaryType,
} from '@/data/auxiliary-records'
import { cn } from '@/lib/utils'

const trend = [12, 15, 14, 18, 20, 24, 27]

function Sparkline() {
  return (
    <div className="h-8 w-20">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={trend.map((value, index) => ({ index, value }))}>
          <Line type="monotone" dataKey="value" stroke="#f8fafc" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function StatusBadge({ status }: { status: AuxiliaryStatus }) {
  const className = status === 'ativo'
    ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200'
    : status === 'em revisão'
      ? 'border-amber-400/40 bg-amber-400/10 text-amber-200'
      : 'border-muted bg-secondary text-muted-foreground'

  return <Badge variant="outline" className={cn('shrink-0 rounded-md border capitalize', className)}>{status}</Badge>
}

function CreateAuxiliarySheet({ type }: { type: AuxiliaryType }) {
  const group = auxiliaryGroups.find((item) => item.id === type)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="gap-2 rounded-lg">
          <Plus className="h-4 w-4" />
          Novo {group?.singular}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto border-border bg-background p-4 sm:max-w-xl sm:p-6">
        <SheetHeader className="text-left">
          <SheetTitle>Novo {group?.singular}</SheetTitle>
          <SheetDescription className="leading-relaxed">
            Cadastro auxiliar compartilhado por Produtos e Serviços, Precificação e demais módulos.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Nome</span>
            <Input placeholder={`Nome da ${group?.singular}`} className="h-10 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Código</span>
            <Input placeholder="Código interno" className="h-10 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted-foreground">Descrição</span>
            <Textarea placeholder="Descrição, aplicação ou observações" className="min-h-28 bg-background/70" />
          </label>
          <div className="rounded-lg border border-border/40 bg-card/80 p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Governança
            </div>
            <div className="text-sm leading-relaxed text-muted-foreground">
              Ao salvar, este registro passa a aparecer nos selects de Produtos e Serviços.
            </div>
          </div>
          <Button className="w-full rounded-lg">Salvar cadastro</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function RecordsTable({ records }: { records: AuxiliaryRecord[] }) {
  if (records.length === 0) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/45 p-6 text-center">
        <Sparkles className="mb-3 h-9 w-9 text-muted-foreground" />
        <div className="font-semibold">Nenhum cadastro encontrado</div>
        <div className="mt-1 max-w-md text-sm text-muted-foreground">Ajuste a busca, revise o grupo ativo ou crie um novo registro.</div>
      </div>
    )
  }

  return (
    <ScrollArea className="w-full">
      <div className="min-w-[960px]">
        <div className="grid grid-cols-[120px_minmax(260px,1fr)_150px_120px_132px_140px_72px] gap-3 border-b border-border/40 px-3 pb-3 text-xs font-semibold uppercase text-muted-foreground">
          <span>Código</span>
          <span>Nome</span>
          <span>Responsável</span>
          <span>Itens</span>
          <span>Status</span>
          <span>Atualização</span>
          <span>Ações</span>
        </div>
        <div className="divide-y divide-border/40">
          {records.map((record) => (
            <div key={record.id} className="grid min-h-[76px] grid-cols-[120px_minmax(260px,1fr)_150px_120px_132px_140px_72px] items-center gap-3 px-3 py-3 text-sm transition-colors hover:bg-accent/20">
              <span className="font-medium">{record.code}</span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{record.name}</span>
                <span className="mt-1 block line-clamp-1 text-xs text-muted-foreground">{record.description}</span>
              </span>
              <span className="truncate text-muted-foreground">{record.owner}</span>
              <span className="font-medium">{record.linkedItems.toLocaleString('pt-BR')}</span>
              <span><StatusBadge status={record.status} /></span>
              <span className="text-muted-foreground">{record.updatedAt}</span>
              <span className="flex justify-end">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Ações</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem><Eye className="h-4 w-4" /> Visualizar</DropdownMenuItem>
                    <DropdownMenuItem><PenLine className="h-4 w-4" /> Editar</DropdownMenuItem>
                    <DropdownMenuItem><Copy className="h-4 w-4" /> Duplicar</DropdownMenuItem>
                    <DropdownMenuItem><Archive className="h-4 w-4" /> Arquivar</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </span>
            </div>
          ))}
        </div>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}

function CadastrosAuxiliares() {
  useHead({ title: 'Cadastros Auxiliares - Frontend Grupo Empresarial' })

  const [activeType, setActiveType] = useState<AuxiliaryType>('categories')
  const [query, setQuery] = useState('')

  const activeGroup = auxiliaryGroups.find((group) => group.id === activeType)
  const records = auxiliaryRecords[activeType]
  const filteredRecords = useMemo(() => {
    const normalizedQuery = normalize(query.trim())

    return records.filter((record) => {
      if (!normalizedQuery) return true
      return [record.name, record.code, record.description, record.owner].map(normalize).join(' ').includes(normalizedQuery)
    })
  }, [query, records])

  const totalRecords = Object.values(auxiliaryRecords).reduce((sum, group) => sum + group.length, 0)
  const activeRecords = Object.values(auxiliaryRecords).flat().filter((record) => record.status === 'ativo').length
  const reviewRecords = Object.values(auxiliaryRecords).flat().filter((record) => record.status === 'em revisão').length
  const linkedItems = Object.values(auxiliaryRecords).flat().reduce((sum, record) => sum + record.linkedItems, 0)

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="mb-1 text-sm font-semibold text-muted-foreground">Governança de cadastros</div>
              <h1 className="text-2xl font-semibold tracking-tight">Cadastros Auxiliares</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                Gerencie categorias, marcas, fornecedores, fabricantes e unidades de medida usados por produtos, precificação e operação.
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-3 xl:shrink-0">
            <CreateAuxiliarySheet type={activeType} />
            <Button variant="outline" className="gap-2 rounded-lg"><Import className="h-4 w-4" /> Importar</Button>
            <Button variant="outline" className="gap-2 rounded-lg"><Download className="h-4 w-4" /> Exportar</Button>
          </div>
        </div>

        <div className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Registros', totalRecords, 'base compartilhada'],
            ['Ativos', activeRecords, 'disponíveis'],
            ['Em revisão', reviewRecords, 'governança'],
            ['Itens vinculados', linkedItems, 'uso total'],
          ].map(([label, value, indicator]) => (
            <Card key={label} className="h-full border-border/40 bg-card/80">
              <CardContent className="p-4">
                <div className="flex min-h-[106px] flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <Sparkline />
                  </div>
                  <div>
                    <div className="mt-3 truncate text-lg font-semibold">{Number(value).toLocaleString('pt-BR')}</div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-muted-foreground">{label}</span>
                      <Badge variant="secondary" className="shrink-0 rounded-md px-1.5 text-[10px]">{indicator}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={activeType} onValueChange={(value) => setActiveType(value as AuxiliaryType)} className="w-full">
          <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(260px,360px)_auto] lg:items-center">
            <ScrollArea className="min-w-0 flex-1 rounded-lg border border-border/40 bg-card/70">
              <TabsList className="flex h-auto w-max justify-start gap-1 bg-transparent p-1">
                {auxiliaryGroups.map(({ id, label, icon: Icon }) => (
                  <TabsTrigger key={id} value={id} className="min-w-[132px] shrink-0 gap-2 rounded-md px-3 text-xs">
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>

            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Buscar em ${activeGroup?.label.toLowerCase()}`} className="h-10 rounded-lg bg-background/70 pl-9" />
            </div>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="gap-2 rounded-lg">
                  <Filter className="h-4 w-4" />
                  Filtros
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-[min(calc(100vw-2rem),18rem)]">
                <div className="mb-3 text-sm font-semibold">Filtros rápidos</div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left hover:bg-accent">Somente ativos</button>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left hover:bg-accent">Em revisão</button>
                  <button type="button" className="w-full rounded-md px-2 py-1 text-left hover:bg-accent">Sem itens vinculados</button>
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {auxiliaryGroups.map(({ id, label }) => (
            <TabsContent key={id} value={id} className="mt-0">
              <Card className="border-border/40 bg-card/80">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-base">{label}</CardTitle>
                    <Badge variant="secondary" className="shrink-0 rounded-md">{filteredRecords.length} registros</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <RecordsTable records={filteredRecords} />
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        <Card className="border-border/40 bg-card/70">
          <CardContent className="grid items-stretch gap-3 p-4 md:grid-cols-3">
            <div className="min-h-[86px] rounded-lg border border-border/40 bg-background/55 p-3">
              <div className="mb-2 text-sm font-medium">Uso em Produtos e Serviços</div>
              <Progress value={88} className="h-1.5 bg-secondary" indicatorClassName="bg-emerald-400" />
            </div>
            <div className="min-h-[86px] rounded-lg border border-border/40 bg-background/55 p-3">
              <div className="mb-2 text-sm font-medium">Governança de duplicados</div>
              <Progress value={72} className="h-1.5 bg-secondary" indicatorClassName="bg-amber-400" />
            </div>
            <div className="min-h-[86px] rounded-lg border border-border/40 bg-background/55 p-3">
              <div className="mb-2 text-sm font-medium">Qualidade cadastral</div>
              <Progress value={81} className="h-1.5 bg-secondary" indicatorClassName="bg-primary" />
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}

export default CadastrosAuxiliares
