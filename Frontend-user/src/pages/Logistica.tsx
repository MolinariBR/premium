import { useMemo, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock3,
  ClipboardList,
  CreditCard,
  MapPin,
  PackageCheck,
  PackageSearch,
  Send,
  ShoppingCart,
  Truck,
  Wrench,
} from 'lucide-react'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency, units } from '@/data/units'

const columns = [
  { id: 'novo', label: 'Novo', icon: ClipboardList },
  { id: 'liberacao', label: 'Liberação', icon: CreditCard },
  { id: 'separacao', label: 'Separação', icon: PackageSearch },
  { id: 'pronto', label: 'Pronto', icon: PackageCheck },
  { id: 'execucao', label: 'Entrega / Execução', icon: Truck },
  { id: 'finalizado', label: 'Finalizado', icon: CheckCircle2 },
] as const

const flowTypes = [
  { id: 'servico-oficina', label: 'Serviço oficina', short: 'Oficina', icon: Wrench, color: 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200' },
  { id: 'varejo-retirada', label: 'Varejo retirada', short: 'Varejo', icon: ShoppingCart, color: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200' },
  { id: 'atacado-retirada', label: 'Atacado retirada', short: 'Atacado', icon: Boxes, color: 'border-amber-400/40 bg-amber-400/10 text-amber-200' },
  { id: 'varejo-despacho', label: 'Varejo despacho', short: 'Despacho', icon: Send, color: 'border-sky-400/40 bg-sky-400/10 text-sky-200' },
  { id: 'atacado-despacho', label: 'Atacado despacho', short: 'Atacado', icon: Truck, color: 'border-violet-400/40 bg-violet-400/10 text-violet-200' },
  { id: 'transferencia', label: 'Transferência', short: 'Transferência', icon: ArrowRight, color: 'border-rose-400/40 bg-rose-400/10 text-rose-200' },
] as const

type FlowId = typeof flowTypes[number]['id']
type Priority = 'normal' | 'alta' | 'critica'

type LogisticsOrder = {
  id: string
  flowId: FlowId
  unitId: string
  customer: string
  destination?: string
  summary: string
  items: number
  amount: number
  owner: string
  age: string
  priority: Priority
  statusIndex: number
}

const statusLabels: Record<FlowId, string[]> = {
  'servico-oficina': ['Vistoria e orçamento', 'Aguardando pagamento', 'Pedido de retirada', 'Pronto para retirada', 'Em manutenção', 'Concluído'],
  'varejo-retirada': ['Venda criada', 'Aguardando pagamento', 'Em separação', 'Pronto para retirada', 'Aguardando retirada', 'Retirado'],
  'atacado-retirada': ['Pedido atacado', 'Aprovação comercial', 'Em separação', 'Conferência', 'Aguardando retirada', 'Concluído'],
  'varejo-despacho': ['Venda criada', 'Aguardando pagamento', 'Em separação', 'Conferência', 'Em rota', 'Entregue'],
  'atacado-despacho': ['Pedido atacado', 'Crédito e faturamento', 'Em separação', 'NF-e e conferência', 'Com transportadora', 'Entregue'],
  transferencia: ['Solicitação criada', 'Aprovação da origem', 'Separação na origem', 'Pronto para transferência', 'Em trânsito', 'Recebido'],
}

const initialOrders: LogisticsOrder[] = [
  { id: 'OF-1048', flowId: 'servico-oficina', unitId: 'imperatriz', customer: 'Marcos Ferreira', summary: 'Troca de óleo, filtros e revisão de freio', items: 7, amount: 1280, owner: 'Oficina', age: '18 min', priority: 'alta', statusIndex: 2 },
  { id: 'OF-1049', flowId: 'servico-oficina', unitId: 'sao-luis', customer: 'Ana Paula', summary: 'Diagnóstico de ruído e correia dentada', items: 4, amount: 960, owner: 'Mecânico', age: '42 min', priority: 'normal', statusIndex: 4 },
  { id: 'VR-2217', flowId: 'varejo-retirada', unitId: 'bacabal', customer: 'José Ribamar', summary: 'Óleo 15W40, filtro de ar e palhetas', items: 5, amount: 438, owner: 'Vendas', age: '9 min', priority: 'normal', statusIndex: 1 },
  { id: 'VR-2218', flowId: 'varejo-retirada', unitId: 'pinheiro', customer: 'Carla Sousa', summary: 'Bateria 60Ah e aditivo de radiador', items: 2, amount: 745, owner: 'Estoque', age: '27 min', priority: 'alta', statusIndex: 3 },
  { id: 'AR-0871', flowId: 'atacado-retirada', unitId: 'santa-ines', customer: 'Auto Peças Central', summary: 'Caixas fechadas de lubrificantes diesel', items: 34, amount: 18420, owner: 'Comercial', age: '1h 12min', priority: 'critica', statusIndex: 1 },
  { id: 'AR-0872', flowId: 'atacado-retirada', unitId: 'ananindeua', customer: 'Frota Norte', summary: 'Pedido recorrente para manutenção de frota', items: 28, amount: 12680, owner: 'Estoque', age: '51 min', priority: 'normal', statusIndex: 2 },
  { id: 'VD-3320', flowId: 'varejo-despacho', unitId: 'balsas-i', customer: 'Raimundo Lopes', summary: 'Kit de lubrificação para moto', items: 3, amount: 286, owner: 'Logística', age: '35 min', priority: 'normal', statusIndex: 4 },
  { id: 'AD-1904', flowId: 'atacado-despacho', unitId: 'premium-pneus-imperatriz', customer: 'Transportes Buriti', summary: 'Pneus, graxas e lubrificantes para frota', items: 46, amount: 38200, owner: 'Faturamento', age: '2h 05min', priority: 'critica', statusIndex: 3 },
  { id: 'AD-1905', flowId: 'atacado-despacho', unitId: 'acailandia', customer: 'Agropecuária Vale', summary: 'Lubrificantes agrícolas e fluido hidráulico', items: 21, amount: 21940, owner: 'Transportadora', age: '1h 44min', priority: 'alta', statusIndex: 4 },
  { id: 'TR-0632', flowId: 'transferencia', unitId: 'balsas-ii', customer: 'Balsas II', destination: 'Imperatriz (Premium Lub)', summary: 'Reposição de filtros e óleo sintético', items: 16, amount: 7820, owner: 'Origem', age: '24 min', priority: 'alta', statusIndex: 1 },
  { id: 'TR-0633', flowId: 'transferencia', unitId: 'sao-luis', customer: 'São Luís', destination: 'Santa Inês', summary: 'Transferência emergencial de baterias', items: 6, amount: 6120, owner: 'Motorista', age: '58 min', priority: 'critica', statusIndex: 4 },
  { id: 'VR-2219', flowId: 'varejo-retirada', unitId: 'imperatriz', customer: 'Pedro Almeida', summary: 'Filtro de óleo e fluido de freio', items: 2, amount: 214, owner: 'Estoque', age: '12 min', priority: 'normal', statusIndex: 2 },
]

const tabs = [{ id: 'todos', label: 'Todos' }, ...flowTypes.map(({ id, label }) => ({ id, label }))]

function getFlow(flowId: FlowId) {
  return flowTypes.find((flow) => flow.id === flowId) || flowTypes[0]
}

function getUnitName(unitId: string) {
  return units.find((unit) => unit.id === unitId)?.name || unitId
}

function getPriorityClass(priority: Priority) {
  if (priority === 'critica') return 'border-destructive/50 bg-destructive/10 text-red-200'
  if (priority === 'alta') return 'border-amber-400/50 bg-amber-400/10 text-amber-200'
  return 'border-border/60 bg-secondary/70 text-muted-foreground'
}

function clampStatus(index: number) {
  return Math.max(0, Math.min(columns.length - 1, index))
}

function Logistica() {
  useHead({ title: 'Logística - Frontend Grupo Empresarial' })

  const [orders, setOrders] = useState(initialOrders)
  const [activeFlow, setActiveFlow] = useState('todos')
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      return activeFlow === 'todos' || order.flowId === activeFlow
    })
  }, [activeFlow, orders])

  const selectedOrder = selectedOrderId ? orders.find((order) => order.id === selectedOrderId) : undefined

  const totals = useMemo(() => {
    const active = orders.filter((order) => order.statusIndex < columns.length - 1)
    return {
      active: active.length,
      separation: orders.filter((order) => order.statusIndex === 2).length,
      ready: orders.filter((order) => order.statusIndex === 3).length,
      critical: active.filter((order) => order.priority === 'critica').length,
    }
  }, [orders])

  const moveOrder = (orderId: string, direction: -1 | 1) => {
    setOrders((current) => current.map((order) => (
      order.id === orderId
        ? { ...order, statusIndex: clampStatus(order.statusIndex + direction) }
        : order
    )))
  }

  return (
    <Layout>
      <div className="w-full min-w-0 space-y-6 animate-in fade-in duration-500">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="border-border/40 bg-card/80">
            <div className="p-4">
              <ClipboardList className="h-5 w-5 text-primary" />
              <p className="mt-3 truncate text-lg font-semibold">{totals.active}</p>
              <p className="text-xs text-muted-foreground">Ativos</p>
            </div>
          </Card>
          <Card className="border-border/40 bg-card/80">
            <div className="p-4">
              <PackageSearch className="h-5 w-5 text-cyan-400" />
              <p className="mt-3 truncate text-lg font-semibold">{totals.separation}</p>
              <p className="text-xs text-muted-foreground">Separação</p>
            </div>
          </Card>
          <Card className="border-border/40 bg-card/80">
            <div className="p-4">
              <PackageCheck className="h-5 w-5 text-emerald-400" />
              <p className="mt-3 truncate text-lg font-semibold">{totals.ready}</p>
              <p className="text-xs text-muted-foreground">Prontos</p>
            </div>
          </Card>
          <Card className="border-border/40 bg-card/80">
            <div className="p-4">
              <Clock3 className="h-5 w-5 text-red-300" />
              <p className="mt-3 truncate text-lg font-semibold">{totals.critical}</p>
              <p className="text-xs text-muted-foreground">Críticos</p>
            </div>
          </Card>
        </div>

        <Tabs value={activeFlow} onValueChange={setActiveFlow} className="w-full">
          <TabsList className="mx-auto flex h-auto w-fit max-w-full justify-center gap-1 overflow-x-auto rounded-lg bg-card/70 p-1">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="shrink-0 rounded-md px-3 text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <ScrollArea className="w-full pb-4">
          <div className="grid min-w-[1180px] grid-cols-6 gap-3">
            {columns.map((column, columnIndex) => {
              const ColumnIcon = column.icon
              const columnOrders = filteredOrders.filter((order) => order.statusIndex === columnIndex)

              return (
                <div key={column.id} className="flex min-h-[560px] flex-col rounded-lg border border-border/40 bg-card/45">
                  <div className="flex items-center justify-between border-b border-border/40 p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <ColumnIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="truncate text-sm font-semibold">{column.label}</span>
                    </div>
                    <Badge variant="secondary" className="rounded-md px-2">{columnOrders.length}</Badge>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-2">
                    {columnOrders.map((order) => {
                      const flow = getFlow(order.flowId)
                      const FlowIcon = flow.icon
                      const progress = Math.round(((order.statusIndex + 1) / columns.length) * 100)

                      return (
                        <Card key={order.id} className="rounded-lg border-border/50 bg-background/80 p-3 shadow-sm transition-colors hover:bg-background">
                          <button
                            type="button"
                            className="block w-full text-left"
                            onClick={() => setSelectedOrderId(order.id)}
                          >
                            <div className="mb-3 flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold">{order.id}</span>
                                  <Badge variant="outline" className={`rounded-md border px-2 ${getPriorityClass(order.priority)}`}>
                                    {order.priority}
                                  </Badge>
                                </div>
                                <p className="mt-1 truncate text-xs text-muted-foreground">{order.customer}</p>
                              </div>
                              <FlowIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </div>

                            <p className="line-clamp-2 min-h-[40px] text-sm leading-5">{order.summary}</p>

                            <div className="mt-3 flex flex-wrap gap-1.5">
                              <Badge variant="outline" className={`rounded-md border ${flow.color}`}>
                                {flow.short}
                              </Badge>
                              <Badge variant="secondary" className="rounded-md">
                                {statusLabels[order.flowId][order.statusIndex]}
                              </Badge>
                            </div>

                            <div className="mt-3 space-y-2">
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>{order.items} itens</span>
                                <span>{formatCurrency(order.amount)}</span>
                              </div>
                              <Progress value={progress} className="h-1.5 bg-secondary" indicatorClassName="bg-primary" />
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{getUnitName(order.unitId)}</span>
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock3 className="h-3.5 w-3.5" />
                                {order.age}
                              </span>
                            </div>
                          </button>

                          <div className="mt-3 flex gap-2 border-t border-border/40 pt-3">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 flex-1 rounded-md px-2"
                              disabled={order.statusIndex === 0}
                              onClick={() => moveOrder(order.id, -1)}
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              className="h-8 flex-1 rounded-md px-2"
                              disabled={order.statusIndex === columns.length - 1}
                              onClick={() => moveOrder(order.id, 1)}
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </Card>
                      )
                    })}

                    {columnOrders.length === 0 && (
                      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/50 p-4 text-center text-xs text-muted-foreground">
                        Nenhum pedido nesta etapa.
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <Sheet open={Boolean(selectedOrder)} onOpenChange={(open) => !open && setSelectedOrderId(null)}>
        <SheetContent className="w-full overflow-y-auto border-border bg-background sm:max-w-xl">
          {selectedOrder && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  {selectedOrder.id}
                  <Badge variant="outline" className={`rounded-md border px-2 ${getPriorityClass(selectedOrder.priority)}`}>
                    {selectedOrder.priority}
                  </Badge>
                </SheetTitle>
                <SheetDescription>
                  {getFlow(selectedOrder.flowId).label} em {getUnitName(selectedOrder.unitId)}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                <div>
                  <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Resumo</div>
                  <div className="rounded-lg border border-border/40 bg-card/70 p-4">
                    <div className="text-sm font-medium">{selectedOrder.customer}</div>
                    <p className="mt-2 text-sm text-muted-foreground">{selectedOrder.summary}</p>
                    {selectedOrder.destination && (
                      <p className="mt-2 text-sm text-muted-foreground">Destino: {selectedOrder.destination}</p>
                    )}
                    <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <div className="text-xs text-muted-foreground">Itens</div>
                        <div className="font-semibold">{selectedOrder.items}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Valor</div>
                        <div className="font-semibold">{formatCurrency(selectedOrder.amount)}</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">Responsável</div>
                        <div className="font-semibold">{selectedOrder.owner}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-3 text-xs font-semibold uppercase text-muted-foreground">Fluxo operacional</div>
                  <div className="space-y-3">
                    {columns.map((column, index) => {
                      const done = selectedOrder.statusIndex > index
                      const current = selectedOrder.statusIndex === index
                      const label = statusLabels[selectedOrder.flowId][index]

                      return (
                        <div key={column.id} className="flex gap-3">
                          <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                            done
                              ? 'border-emerald-400 bg-emerald-400 text-background'
                              : current
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border bg-card text-muted-foreground'
                          }`}>
                            {index + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium">{column.label}</div>
                            <div className="text-sm text-muted-foreground">{label}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-lg"
                    disabled={selectedOrder.statusIndex === 0}
                    onClick={() => moveOrder(selectedOrder.id, -1)}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Voltar
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 rounded-lg"
                    disabled={selectedOrder.statusIndex === columns.length - 1}
                    onClick={() => moveOrder(selectedOrder.id, 1)}
                  >
                    Avançar
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Layout>
  )
}

export default Logistica
