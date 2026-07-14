import { useMemo, useRef, useState } from 'react'
import { useHead } from '@unhead/react'
import {
  AlertTriangle,
  ArrowRightLeft,
  Boxes,
  CheckCircle2,
  Clock3,
  ClipboardList,
  Edit3,
  Layers3,
  MapPin,
  Maximize2,
  PackageCheck,
  PackageSearch,
  Plus,
  RotateCw,
  Save,
  Search,
  ShieldAlert,
  Truck,
  Warehouse,
  XCircle,
} from 'lucide-react'

import Layout from '@/components/Layout'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { units } from '@/data/units'
import { cn } from '@/lib/utils'

type StockStatus = 'saudavel' | 'baixo' | 'falta' | 'reservado' | 'bloqueado' | 'separacao' | 'transito'
type StockPosition = {
  id: string
  unitId: string
  zoneId: string
  address: string
  product: string
  sku: string
  category: string
  quantity: number
  minStock: number
  capacity: number
  reserved: number
  lot: string
  expiresAt: string
  status: StockStatus
  lastMove: string
  owner: string
}

type WarehouseZone = {
  id: string
  name: string
  description: string
  kind: 'inside' | 'outside'
  column: string
  row: string
}
type FixtureKind = 'rack' | 'area' | 'dock'
type FixtureOrientation = 'horizontal' | 'vertical'
type WarehouseFixture = {
  id: string
  label: string
  zoneId: string
  kind: FixtureKind
  x: number
  y: number
  w: number
  h: number
  orientation: FixtureOrientation
  levels: number
  bays: number
}
type UserMapLocation = {
  x: number
  y: number
  label: string
}

const statusMeta: Record<StockStatus, { label: string; color: string; dot: string; iconColor: string; icon: typeof CheckCircle2 }> = {
  saudavel: {
    label: 'Saudável',
    color: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
    dot: 'bg-emerald-400',
    iconColor: 'text-emerald-300',
    icon: CheckCircle2,
  },
  baixo: {
    label: 'Baixo estoque',
    color: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
    dot: 'bg-amber-400',
    iconColor: 'text-amber-300',
    icon: AlertTriangle,
  },
  falta: {
    label: 'Em falta',
    color: 'border-red-400/40 bg-red-400/10 text-red-200',
    dot: 'bg-red-400',
    iconColor: 'text-red-300',
    icon: XCircle,
  },
  reservado: {
    label: 'Reservado',
    color: 'border-sky-400/40 bg-sky-400/10 text-sky-200',
    dot: 'bg-sky-400',
    iconColor: 'text-sky-300',
    icon: ClipboardList,
  },
  bloqueado: {
    label: 'Bloqueado',
    color: 'border-rose-400/40 bg-rose-400/10 text-rose-200',
    dot: 'bg-rose-400',
    iconColor: 'text-rose-300',
    icon: ShieldAlert,
  },
  separacao: {
    label: 'Em separação',
    color: 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200',
    dot: 'bg-cyan-400',
    iconColor: 'text-cyan-300',
    icon: PackageSearch,
  },
  transito: {
    label: 'Em trânsito',
    color: 'border-violet-400/40 bg-violet-400/10 text-violet-200',
    dot: 'bg-violet-400',
    iconColor: 'text-violet-300',
    icon: Truck,
  },
}

const zones: WarehouseZone[] = [
  { id: 'recebimento', name: 'Recebimento', description: 'Conferência de entrada e pré-endereçamento', kind: 'outside', column: '1 / span 2', row: '1 / span 2' },
  { id: 'pulmao', name: 'Pulmão', description: 'Estoque de reserva e caixas fechadas', kind: 'inside', column: '3 / span 3', row: '1 / span 2' },
  { id: 'oleos-leves', name: 'Óleos linha leve', description: 'Lubrificantes de alto giro para varejo e oficina', kind: 'inside', column: '6 / span 3', row: '1 / span 3' },
  { id: 'diesel-frotas', name: 'Diesel e frotas', description: 'Lubrificantes pesados e fluido hidráulico', kind: 'inside', column: '9 / span 3', row: '1 / span 3' },
  { id: 'filtros', name: 'Filtros', description: 'Filtros de óleo, ar, combustível e cabine', kind: 'inside', column: '3 / span 3', row: '3 / span 3' },
  { id: 'pneus', name: 'Pneus', description: 'Pneus, câmaras e itens volumosos', kind: 'inside', column: '6 / span 3', row: '4 / span 2' },
  { id: 'quimicos', name: 'Químicos', description: 'Aditivos, graxas, fluidos e itens controlados', kind: 'inside', column: '9 / span 3', row: '4 / span 2' },
  { id: 'separacao', name: 'Separação', description: 'Pedidos de retirada, oficina e despacho', kind: 'outside', column: '1 / span 2', row: '3 / span 3' },
  { id: 'oficina', name: 'Oficina', description: 'Itens retirados para execução de serviço', kind: 'outside', column: '3 / span 4', row: '6 / span 2' },
  { id: 'expedicao', name: 'Expedição', description: 'Pronto para retirada, transferência ou transportadora', kind: 'outside', column: '7 / span 5', row: '6 / span 2' },
]

const initialFixtures: WarehouseFixture[] = [
  { id: 'dock-entrada', label: 'Doca entrada', zoneId: 'recebimento', kind: 'dock', x: 2, y: 8, w: 13, h: 18, orientation: 'horizontal', levels: 1, bays: 2 },
  { id: 'conf-01', label: 'Conferência', zoneId: 'recebimento', kind: 'area', x: 2, y: 31, w: 13, h: 16, orientation: 'horizontal', levels: 1, bays: 2 },
  { id: 'sep-01', label: 'Separação 01', zoneId: 'separacao', kind: 'area', x: 2, y: 55, w: 13, h: 16, orientation: 'horizontal', levels: 1, bays: 4 },
  { id: 'sep-02', label: 'Separação 02', zoneId: 'separacao', kind: 'area', x: 2, y: 75, w: 13, h: 14, orientation: 'horizontal', levels: 1, bays: 4 },
  { id: 'pul-a', label: 'PUL-A', zoneId: 'pulmao', kind: 'rack', x: 22, y: 10, w: 21, h: 6, orientation: 'horizontal', levels: 4, bays: 8 },
  { id: 'pul-b', label: 'PUL-B', zoneId: 'pulmao', kind: 'rack', x: 22, y: 24, w: 21, h: 6, orientation: 'horizontal', levels: 4, bays: 8 },
  { id: 'pul-c', label: 'PUL-C', zoneId: 'pulmao', kind: 'rack', x: 22, y: 38, w: 21, h: 6, orientation: 'horizontal', levels: 4, bays: 8 },
  { id: 'ole-a', label: 'OLE-A', zoneId: 'oleos-leves', kind: 'rack', x: 51, y: 8, w: 5, h: 42, orientation: 'vertical', levels: 5, bays: 10 },
  { id: 'ole-b', label: 'OLE-B', zoneId: 'oleos-leves', kind: 'rack', x: 60, y: 8, w: 5, h: 42, orientation: 'vertical', levels: 5, bays: 10 },
  { id: 'ole-c', label: 'OLE-C', zoneId: 'oleos-leves', kind: 'rack', x: 69, y: 8, w: 5, h: 42, orientation: 'vertical', levels: 5, bays: 10 },
  { id: 'die-a', label: 'DSL-A', zoneId: 'diesel-frotas', kind: 'rack', x: 82, y: 8, w: 5, h: 42, orientation: 'vertical', levels: 4, bays: 8 },
  { id: 'die-b', label: 'DSL-B', zoneId: 'diesel-frotas', kind: 'rack', x: 91, y: 8, w: 5, h: 42, orientation: 'vertical', levels: 4, bays: 8 },
  { id: 'fil-a', label: 'FIL-A', zoneId: 'filtros', kind: 'rack', x: 22, y: 57, w: 23, h: 5.8, orientation: 'horizontal', levels: 4, bays: 12 },
  { id: 'fil-b', label: 'FIL-B', zoneId: 'filtros', kind: 'rack', x: 22, y: 68, w: 23, h: 5.8, orientation: 'horizontal', levels: 4, bays: 12 },
  { id: 'fil-c', label: 'FIL-C', zoneId: 'filtros', kind: 'rack', x: 22, y: 79, w: 23, h: 5.8, orientation: 'horizontal', levels: 4, bays: 12 },
  { id: 'pne-a', label: 'PNE-A', zoneId: 'pneus', kind: 'rack', x: 51, y: 60, w: 22, h: 9, orientation: 'horizontal', levels: 2, bays: 6 },
  { id: 'pne-b', label: 'PNE-B', zoneId: 'pneus', kind: 'rack', x: 51, y: 76, w: 22, h: 9, orientation: 'horizontal', levels: 2, bays: 6 },
  { id: 'qui-a', label: 'QUI-A', zoneId: 'quimicos', kind: 'rack', x: 82, y: 58, w: 5, h: 30, orientation: 'vertical', levels: 3, bays: 7 },
  { id: 'qui-b', label: 'QUI-B', zoneId: 'quimicos', kind: 'rack', x: 91, y: 58, w: 5, h: 30, orientation: 'vertical', levels: 3, bays: 7 },
  { id: 'oficina-01', label: 'Bancada oficina', zoneId: 'oficina', kind: 'area', x: 30, y: 91, w: 18, h: 7, orientation: 'horizontal', levels: 1, bays: 3 },
  { id: 'exp-01', label: 'Expedição retirada', zoneId: 'expedicao', kind: 'dock', x: 57, y: 91, w: 16, h: 7, orientation: 'horizontal', levels: 1, bays: 4 },
  { id: 'exp-02', label: 'Transportadora', zoneId: 'expedicao', kind: 'dock', x: 79, y: 91, w: 17, h: 7, orientation: 'horizontal', levels: 1, bays: 4 },
]

const positions: StockPosition[] = [
  { id: 'IMP-A01', unitId: 'imperatriz', zoneId: 'oleos-leves', address: 'A-01-01', product: 'Óleo Premium 5W30 Sintético 1L', sku: 'OL-5W30-1L', category: 'Lubrificantes', quantity: 184, minStock: 80, capacity: 240, reserved: 18, lot: 'L2507-5W30', expiresAt: '12/2028', status: 'saudavel', lastMove: 'Hoje 08:42', owner: 'Estoque' },
  { id: 'IMP-A02', unitId: 'imperatriz', zoneId: 'oleos-leves', address: 'A-01-02', product: 'Óleo Premium 15W40 Diesel 20L', sku: 'OL-15W40-20L', category: 'Lubrificantes', quantity: 34, minStock: 42, capacity: 80, reserved: 6, lot: 'L2506-D20', expiresAt: '10/2028', status: 'baixo', lastMove: 'Hoje 09:16', owner: 'Estoque' },
  { id: 'IMP-A03', unitId: 'imperatriz', zoneId: 'diesel-frotas', address: 'D-03-01', product: 'Fluido Hidráulico 68 Balde 20L', sku: 'FH-68-20L', category: 'Frotas', quantity: 0, minStock: 18, capacity: 60, reserved: 0, lot: 'Sem lote ativo', expiresAt: '-', status: 'falta', lastMove: 'Ontem 17:44', owner: 'Compras' },
  { id: 'IMP-A04', unitId: 'imperatriz', zoneId: 'filtros', address: 'F-02-03', product: 'Filtro de Óleo Tecfil PSL55', sku: 'FT-PSL55', category: 'Filtros', quantity: 96, minStock: 45, capacity: 140, reserved: 32, lot: 'F2507-PSL', expiresAt: '-', status: 'reservado', lastMove: 'Hoje 10:02', owner: 'Vendas' },
  { id: 'IMP-A05', unitId: 'imperatriz', zoneId: 'quimicos', address: 'Q-01-04', product: 'Aditivo Radiador Concentrado 1L', sku: 'AD-RAD-1L', category: 'Químicos', quantity: 52, minStock: 30, capacity: 90, reserved: 0, lot: 'Q2505-RAD', expiresAt: '05/2027', status: 'bloqueado', lastMove: 'Hoje 07:58', owner: 'Conferência' },
  { id: 'IMP-A06', unitId: 'imperatriz', zoneId: 'separacao', address: 'SEP-04', product: 'Kit troca de óleo Civic 5W30', sku: 'KIT-CIVIC-5W30', category: 'Kits', quantity: 3, minStock: 0, capacity: 12, reserved: 3, lot: 'Pedido OF-1048', expiresAt: '-', status: 'separacao', lastMove: 'Há 18 min', owner: 'Oficina' },
  { id: 'IMP-A07', unitId: 'imperatriz', zoneId: 'oficina', address: 'OF-02', product: 'Filtro de ar + óleo 10W40 moto', sku: 'KIT-MOTO-10W40', category: 'Serviço', quantity: 1, minStock: 0, capacity: 8, reserved: 1, lot: 'Pedido OF-1051', expiresAt: '-', status: 'separacao', lastMove: 'Há 6 min', owner: 'Mecânico' },
  { id: 'IMP-A08', unitId: 'imperatriz', zoneId: 'expedicao', address: 'EXP-07', product: 'Pedido atacado Auto Peças Central', sku: 'PED-AR-0871', category: 'Pedido', quantity: 34, minStock: 0, capacity: 40, reserved: 34, lot: 'NF pendente', expiresAt: '-', status: 'reservado', lastMove: 'Há 1h 12min', owner: 'Expedição' },
  { id: 'IMP-A09', unitId: 'imperatriz', zoneId: 'recebimento', address: 'REC-02', product: 'Pneus 175/70 R14', sku: 'PN-17570R14', category: 'Pneus', quantity: 28, minStock: 12, capacity: 48, reserved: 0, lot: 'NFE-98214', expiresAt: '-', status: 'bloqueado', lastMove: 'Hoje 11:08', owner: 'Conferência' },
  { id: 'IMP-A10', unitId: 'imperatriz', zoneId: 'pulmao', address: 'P-04-02', product: 'Graxa Azul Alta Temperatura 1kg', sku: 'GR-AZ-1KG', category: 'Graxas', quantity: 210, minStock: 60, capacity: 260, reserved: 24, lot: 'G2507-AZ', expiresAt: '07/2029', status: 'saudavel', lastMove: 'Ontem 15:12', owner: 'Estoque' },
  { id: 'SLZ-B01', unitId: 'sao-luis', zoneId: 'oleos-leves', address: 'A-02-01', product: 'Óleo Premium 0W20 1L', sku: 'OL-0W20-1L', category: 'Lubrificantes', quantity: 22, minStock: 36, capacity: 90, reserved: 5, lot: 'L2504-0W20', expiresAt: '04/2028', status: 'baixo', lastMove: 'Hoje 09:44', owner: 'Estoque' },
  { id: 'SLZ-B02', unitId: 'sao-luis', zoneId: 'expedicao', address: 'EXP-03', product: 'Transferência para Santa Inês', sku: 'TR-0633', category: 'Transferência', quantity: 6, minStock: 0, capacity: 12, reserved: 6, lot: 'TR-0633', expiresAt: '-', status: 'transito', lastMove: 'Há 58 min', owner: 'Motorista' },
  { id: 'ANA-C01', unitId: 'ananindeua', zoneId: 'diesel-frotas', address: 'D-01-04', product: 'Arla 32 Bombona 20L', sku: 'ARLA-20L', category: 'Frotas', quantity: 146, minStock: 70, capacity: 180, reserved: 18, lot: 'A2506-32', expiresAt: '06/2027', status: 'saudavel', lastMove: 'Hoje 08:05', owner: 'Estoque' },
  { id: 'BAC-D01', unitId: 'bacabal', zoneId: 'filtros', address: 'F-01-01', product: 'Filtro Combustível Diesel PSC410', sku: 'FT-PSC410', category: 'Filtros', quantity: 0, minStock: 25, capacity: 80, reserved: 0, lot: 'Sem lote ativo', expiresAt: '-', status: 'falta', lastMove: 'Ontem 13:20', owner: 'Compras' },
  { id: 'BAL-E01', unitId: 'balsas-i', zoneId: 'quimicos', address: 'Q-03-02', product: 'Fluido de Freio DOT4 500ml', sku: 'FL-DOT4-500', category: 'Químicos', quantity: 64, minStock: 30, capacity: 96, reserved: 8, lot: 'Q2507-DOT4', expiresAt: '07/2027', status: 'saudavel', lastMove: 'Hoje 10:38', owner: 'Estoque' },
  { id: 'PIN-F01', unitId: 'pinheiro', zoneId: 'pneus', address: 'PN-02-01', product: 'Pneu 185/65 R15', sku: 'PN-18565R15', category: 'Pneus', quantity: 9, minStock: 10, capacity: 36, reserved: 2, lot: 'P2506-185', expiresAt: '-', status: 'baixo', lastMove: 'Ontem 16:52', owner: 'Estoque' },
  { id: 'SIN-G01', unitId: 'santa-ines', zoneId: 'pulmao', address: 'P-01-03', product: 'Óleo 20W50 Moto 1L', sku: 'OL-20W50-MOTO', category: 'Moto', quantity: 188, minStock: 80, capacity: 220, reserved: 12, lot: 'M2507-20W50', expiresAt: '07/2028', status: 'saudavel', lastMove: 'Hoje 09:02', owner: 'Estoque' },
  { id: 'ACA-H01', unitId: 'acailandia', zoneId: 'separacao', address: 'SEP-02', product: 'Pedido Agropecuária Vale', sku: 'AD-1905', category: 'Despacho', quantity: 21, minStock: 0, capacity: 28, reserved: 21, lot: 'NF-1905', expiresAt: '-', status: 'separacao', lastMove: 'Há 1h 44min', owner: 'Logística' },
]

const statusOptions: Array<{ value: StockStatus | 'todos'; label: string }> = [
  { value: 'todos', label: 'Todos os status' },
  { value: 'saudavel', label: 'Saudável' },
  { value: 'baixo', label: 'Baixo estoque' },
  { value: 'falta', label: 'Em falta' },
  { value: 'reservado', label: 'Reservado' },
  { value: 'bloqueado', label: 'Bloqueado' },
  { value: 'separacao', label: 'Em separação' },
  { value: 'transito', label: 'Em trânsito' },
]

function getOccupancy(position: StockPosition) {
  return position.capacity ? Math.min(100, Math.round((position.quantity / position.capacity) * 100)) : 0
}

function metricValue(positionsList: StockPosition[], status: StockStatus) {
  return positionsList.filter((position) => position.status === status).length
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function getFixtureCenter(fixture: WarehouseFixture) {
  return {
    x: fixture.x + fixture.w / 2,
    y: fixture.y + fixture.h / 2,
  }
}

function closestAisle(x: number) {
  return [16, 47, 78].reduce((closest, aisle) => (Math.abs(aisle - x) < Math.abs(closest - x) ? aisle : closest), 16)
}

function buildWarehouseRoute(start: UserMapLocation, fixture: WarehouseFixture) {
  const target = getFixtureCenter(fixture)
  const startAisle = closestAisle(start.x)
  const targetAisle = closestAisle(target.x)
  const mainAisleY = 52

  return [
    `M ${start.x} ${start.y}`,
    `L ${startAisle} ${start.y}`,
    `L ${startAisle} ${mainAisleY}`,
    `L ${targetAisle} ${mainAisleY}`,
    `L ${targetAisle} ${target.y}`,
    `L ${target.x} ${target.y}`,
  ].join(' ')
}

function getFixturePositions(fixtures: WarehouseFixture[], fixture: WarehouseFixture, positionsList: StockPosition[]) {
  const zoneFixtures = fixtures.filter((item) => item.zoneId === fixture.zoneId && item.kind === fixture.kind)
  const fixtureIndex = Math.max(0, zoneFixtures.findIndex((item) => item.id === fixture.id))
  const zonePositions = positionsList.filter((position) => position.zoneId === fixture.zoneId)

  return zonePositions
    .filter((_, index) => zoneFixtures.length <= 1 || index % zoneFixtures.length === fixtureIndex)
    .slice(0, Math.max(1, fixture.bays))
}

function PositionBadge({ position, onSelect }: { position: StockPosition; onSelect: (position: StockPosition) => void }) {
  const meta = statusMeta[position.status]
  const occupancy = getOccupancy(position)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => onSelect(position)}
          className={cn(
            'group min-h-[86px] rounded-xl border p-2 text-left transition-colors hover:bg-background/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            meta.color,
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold">{position.address}</span>
            <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', meta.dot)} />
          </div>
          <div className="mt-2 line-clamp-2 min-h-[30px] text-[11px] leading-[15px] text-foreground">
            {position.product}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{position.quantity} un</span>
            <span>{occupancy}%</span>
          </div>
          <Progress value={occupancy} className="mt-1 h-1 bg-background/50" indicatorClassName={position.status === 'falta' ? 'bg-red-400' : position.status === 'baixo' ? 'bg-amber-400' : 'bg-primary'} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-72">
        <div className="space-y-1">
          <div className="font-medium">{position.product}</div>
          <div className="text-xs text-muted-foreground">
            {meta.label} • {position.quantity} un • {position.address}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

function EmptyZoneSlot() {
  return (
    <div className="min-h-[86px] rounded-xl border border-dashed border-border/40 bg-background/20 p-2">
      <div className="h-2 w-16 rounded bg-muted/40" />
      <div className="mt-3 h-2 w-full rounded bg-muted/20" />
      <div className="mt-2 h-2 w-2/3 rounded bg-muted/20" />
    </div>
  )
}

function FixtureBlock({
  fixture,
  fixtures,
  positionsList,
  selected,
  highlighted,
  editMode,
  onSelectFixture,
  onSelectPosition,
  onStartDrag,
}: {
  fixture: WarehouseFixture
  fixtures: WarehouseFixture[]
  positionsList: StockPosition[]
  selected: boolean
  highlighted: boolean
  editMode: boolean
  onSelectFixture: (fixtureId: string) => void
  onSelectPosition: (position: StockPosition) => void
  onStartDrag: (fixtureId: string, event: React.PointerEvent<HTMLDivElement>) => void
}) {
  const fixturePositions = getFixturePositions(fixtures, fixture, positionsList)
  const filled = fixturePositions.length
  const occupancy = Math.round((filled / Math.max(1, fixture.bays)) * 100)
  const fixtureZone = zones.find((zone) => zone.id === fixture.zoneId)
  const isRack = fixture.kind === 'rack'

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectFixture(fixture.id)}
      onPointerDown={(event) => {
        if (editMode && event.button === 0) onStartDrag(fixture.id, event)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelectFixture(fixture.id)
        }
      }}
      className={cn(
        'absolute z-20 overflow-hidden rounded-lg border text-left shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isRack ? 'border-border/60 bg-card/90 shadow-black/10 hover:bg-card' : 'border-primary/30 bg-primary/10 shadow-primary/10 hover:bg-primary/15',
        selected && 'ring-2 ring-primary',
        highlighted && 'ring-2 ring-emerald-400 shadow-emerald-500/20',
        editMode && 'cursor-move',
      )}
      style={{
        left: `${fixture.x}%`,
        top: `${fixture.y}%`,
        width: `${fixture.w}%`,
        height: `${fixture.h}%`,
      }}
    >
      <div className="flex h-full flex-col p-2">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold">{fixture.label}</span>
          <Badge variant="secondary" className="h-5 rounded px-1.5 text-[10px]">
            {fixture.levels}N
          </Badge>
        </div>
        <div className="mt-1 truncate text-[10px] text-muted-foreground">{fixtureZone?.name}</div>

        <div
          className={cn(
            'mt-2 grid flex-1 gap-1',
            fixture.orientation === 'vertical' ? 'grid-cols-1' : 'grid-cols-4',
          )}
        >
          {Array.from({ length: Math.min(12, Math.max(1, fixture.bays)) }).map((_, index) => {
            const position = fixturePositions[index]
            const meta = position ? statusMeta[position.status] : undefined

            return (
              <button
                key={`${fixture.id}-${index}`}
                type="button"
                draggable={false}
                onClick={(event) => {
                  event.stopPropagation()
                  if (position) onSelectPosition(position)
                }}
                onPointerDown={(event) => event.stopPropagation()}
                onKeyDown={(event) => {
                  if ((event.key === 'Enter' || event.key === ' ') && position) {
                    event.preventDefault()
                    onSelectPosition(position)
                  }
                }}
                className={cn(
                  'min-h-2 rounded-sm border border-border/30 shadow-inner',
                  meta ? meta.dot : 'bg-background/60',
                  position && 'cursor-pointer',
                )}
                title={position ? `${position.address} - ${position.product}` : 'Vazio'}
              />
            )
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
          <span>{filled}/{fixture.bays} end.</span>
          <span>{occupancy}%</span>
        </div>
      </div>
    </div>
  )
}

function FixtureEditor({
  fixture,
  onChange,
}: {
  fixture: WarehouseFixture | undefined
  onChange: (fixture: WarehouseFixture) => void
}) {
  if (!fixture) {
    return (
      <Card className="border-border/40 bg-card/80">
        <CardContent className="p-4 text-sm text-muted-foreground">
          Selecione uma prateleira, doca ou área da planta para ajustar a estrutura física.
        </CardContent>
      </Card>
    )
  }

  const update = (patch: Partial<WarehouseFixture>) => onChange({ ...fixture, ...patch })

  return (
    <Card className="border-border/40 bg-card/80">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Edit3 className="h-4 w-4" />
          Editar estrutura
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs text-muted-foreground">Nome físico</span>
          <Input value={fixture.label} onChange={(event) => update({ label: event.target.value })} className="h-9 bg-background/70" />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">X</span>
            <Input value={fixture.x} type="number" onChange={(event) => update({ x: clamp(Number(event.target.value) || 0, 0, 96) })} className="h-9 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Y</span>
            <Input value={fixture.y} type="number" onChange={(event) => update({ y: clamp(Number(event.target.value) || 0, 0, 96) })} className="h-9 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Largura</span>
            <Input value={fixture.w} type="number" onChange={(event) => update({ w: clamp(Number(event.target.value) || 1, 3, 60) })} className="h-9 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Altura</span>
            <Input value={fixture.h} type="number" onChange={(event) => update({ h: clamp(Number(event.target.value) || 1, 3, 60) })} className="h-9 bg-background/70" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Níveis</span>
            <Input value={fixture.levels} type="number" onChange={(event) => update({ levels: clamp(Number(event.target.value) || 1, 1, 9) })} className="h-9 bg-background/70" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Colunas</span>
            <Input value={fixture.bays} type="number" onChange={(event) => update({ bays: clamp(Number(event.target.value) || 1, 1, 24) })} className="h-9 bg-background/70" />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2 rounded-lg"
            onClick={() => update({ orientation: fixture.orientation === 'horizontal' ? 'vertical' : 'horizontal' })}
          >
            <RotateCw className="h-4 w-4" />
            Girar
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2 rounded-lg"
            onClick={() => update({ w: fixture.h, h: fixture.w, orientation: fixture.orientation === 'horizontal' ? 'vertical' : 'horizontal' })}
          >
            <Maximize2 className="h-4 w-4" />
            Inverter
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function Estoque() {
  useHead({ title: 'Estoque - Frontend Grupo Empresarial' })

  const [selectedUnit, setSelectedUnit] = useState('imperatriz')
  const [selectedStatus, setSelectedStatus] = useState<StockStatus | 'todos'>('todos')
  const [query, setQuery] = useState('')
  const [selectedPosition, setSelectedPosition] = useState<StockPosition | null>(null)
  const [fixtures, setFixtures] = useState<WarehouseFixture[]>(initialFixtures)
  const [selectedFixtureId, setSelectedFixtureId] = useState(initialFixtures[0]?.id || '')
  const [editMode, setEditMode] = useState(true)
  const [draggingFixtureId, setDraggingFixtureId] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<UserMapLocation>({ x: 12, y: 51, label: 'Você está aqui' })
  const [draggingUser, setDraggingUser] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)

  const filteredPositions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return positions.filter((position) => {
      const matchesUnit = selectedUnit === 'grupo' || position.unitId === selectedUnit
      const matchesStatus = selectedStatus === 'todos' || position.status === selectedStatus
      const matchesQuery = !normalizedQuery || [
        position.product,
        position.sku,
        position.address,
        position.category,
        position.lot,
      ].some((value) => value.toLowerCase().includes(normalizedQuery))

      return matchesUnit && matchesStatus && matchesQuery
    })
  }, [query, selectedStatus, selectedUnit])

  const selectedUnitName = selectedUnit === 'grupo'
    ? 'Grupo Premium Lub'
    : units.find((unit) => unit.id === selectedUnit)?.name || selectedUnit

  const totals = useMemo(() => {
    const totalQuantity = filteredPositions.reduce((sum, position) => sum + position.quantity, 0)
    const totalCapacity = filteredPositions.reduce((sum, position) => sum + position.capacity, 0)
    const occupancy = totalCapacity ? Math.round((totalQuantity / totalCapacity) * 100) : 0

    return {
      positions: filteredPositions.length,
      quantity: totalQuantity,
      occupancy,
      low: metricValue(filteredPositions, 'baixo'),
      missing: metricValue(filteredPositions, 'falta'),
      blocked: metricValue(filteredPositions, 'bloqueado'),
      outside: filteredPositions.filter((position) => {
        const zone = zones.find((item) => item.id === position.zoneId)
        return zone?.kind === 'outside'
      }).length,
    }
  }, [filteredPositions])

  const criticalPositions = filteredPositions.filter((position) => ['baixo', 'falta', 'bloqueado'].includes(position.status))
  const selectedFixture = fixtures.find((fixture) => fixture.id === selectedFixtureId)
  const selectedFixtureZone = selectedFixture ? zones.find((zone) => zone.id === selectedFixture.zoneId) : undefined
  const selectedFixturePositions = selectedFixture ? getFixturePositions(fixtures, selectedFixture, filteredPositions) : []
  const selectedPositionFixtureId = selectedPosition
    ? fixtures.find((fixture) => getFixturePositions(fixtures, fixture, filteredPositions).some((position) => position.id === selectedPosition.id))?.id
    : undefined
  const selectedPositionFixture = selectedPositionFixtureId ? fixtures.find((fixture) => fixture.id === selectedPositionFixtureId) : undefined
  const warehouseRoutePath = selectedPositionFixture ? buildWarehouseRoute(userLocation, selectedPositionFixture) : undefined
  const warehouseRouteTarget = selectedPositionFixture ? getFixtureCenter(selectedPositionFixture) : undefined

  const updateFixture = (fixture: WarehouseFixture) => {
    setFixtures((current) => current.map((item) => item.id === fixture.id ? fixture : item))
  }

  const moveLocationFromPointer = (
    event: React.PointerEvent<HTMLDivElement>,
    updater: (x: number, y: number) => void,
    offsetX = 0,
    offsetY = 0,
  ) => {
    if (!mapRef.current) return
    const rect = mapRef.current.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100 - offsetX
    const y = ((event.clientY - rect.top) / rect.height) * 100 - offsetY
    updater(x, y)
  }

  const moveDraggedFixture = (event: React.PointerEvent<HTMLDivElement>) => {
    if (draggingUser) {
      moveLocationFromPointer(event, (x, y) => setUserLocation((current) => ({
        ...current,
        x: clamp(x, 1, 99),
        y: clamp(y, 1, 99),
      })))
      return
    }

    if (!draggingFixtureId) return
    const fixture = fixtures.find((item) => item.id === draggingFixtureId)
    if (!fixture) return

    moveLocationFromPointer(event, (x, y) => {
      setFixtures((current) => current.map((item) => item.id === draggingFixtureId
        ? {
          ...item,
          x: clamp(x, 0, 100 - item.w),
          y: clamp(y, 0, 100 - item.h),
        }
        : item))
    }, fixture.w / 2, fixture.h / 2)
  }

  const stopDragging = () => {
    setDraggingFixtureId(null)
    setDraggingUser(false)
  }

  const addRack = () => {
    const newRack: WarehouseFixture = {
      id: `rack-${fixtures.length + 1}`,
      label: `Novo rack ${fixtures.length + 1}`,
      zoneId: 'pulmao',
      kind: 'rack',
      x: 18,
      y: 12,
      w: 18,
      h: 6,
      orientation: 'horizontal',
      levels: 4,
      bays: 8,
    }

    setFixtures((current) => [...current, newRack])
    setSelectedFixtureId(newRack.id)
    setEditMode(true)
  }

  return (
    <Layout>
      <TooltipProvider>
        <div className="w-full min-w-0 space-y-5 animate-in fade-in duration-500">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <Warehouse className="h-4 w-4" />
                Warehouse Map
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Estoque</h1>
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                Localize mercadorias por unidade, zona, corredor, posição, lote e status operacional.
              </p>
            </div>

            <div className="grid gap-2 md:grid-cols-[220px_190px_minmax(260px,1fr)] xl:min-w-[680px]">
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger className="h-10 bg-background/70">
                  <SelectValue placeholder="Unidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grupo">Grupo Premium Lub</SelectItem>
                  {units.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value as StockStatus | 'todos')}>
                <SelectTrigger className="h-10 bg-background/70">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar SKU, produto, lote..."
                  className="h-10 bg-background/70 pl-9"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
            {[
              { label: 'Endereços filtrados', value: totals.positions, icon: MapPin, tone: 'text-primary' },
              { label: 'Quantidade total', value: totals.quantity.toLocaleString('pt-BR'), icon: Boxes, tone: 'text-cyan-300' },
              { label: 'Ocupação', value: `${totals.occupancy}%`, icon: Layers3, tone: 'text-emerald-300' },
              { label: 'Baixo estoque', value: totals.low, icon: AlertTriangle, tone: 'text-amber-300' },
              { label: 'Em falta', value: totals.missing, icon: XCircle, tone: 'text-red-300' },
              { label: 'Bloqueados', value: totals.blocked, icon: ShieldAlert, tone: 'text-rose-300' },
              { label: 'Fora do estoque', value: totals.outside, icon: ArrowRightLeft, tone: 'text-violet-300' },
            ].map(({ label, value, icon: Icon, tone }) => (
              <Card key={label} className="h-full border-border/40 bg-card/80">
                <CardContent className="h-full p-4">
                  <Icon className={cn('h-5 w-5', tone)} />
                  <div className="mt-3 truncate text-lg font-semibold">{value}</div>
                  <div className="text-xs text-muted-foreground">{label}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Tabs defaultValue="planta" className="space-y-4">
            <TabsList className="flex h-auto w-full max-w-full justify-start gap-1 overflow-x-auto rounded-lg bg-card/70 p-1 md:mx-auto md:w-fit md:justify-center">
              <TabsTrigger value="planta" className="gap-2 rounded-md px-3 text-xs">
                <Warehouse className="h-3.5 w-3.5" />
                Planta física
              </TabsTrigger>
              <TabsTrigger value="mapa" className="gap-2 rounded-md px-3 text-xs">
                <Layers3 className="h-3.5 w-3.5" />
                Zonas
              </TabsTrigger>
              <TabsTrigger value="enderecos" className="gap-2 rounded-md px-3 text-xs">
                <PackageCheck className="h-3.5 w-3.5" />
                Endereços
              </TabsTrigger>
              <TabsTrigger value="alertas" className="gap-2 rounded-md px-3 text-xs">
                <AlertTriangle className="h-3.5 w-3.5" />
                Alertas
              </TabsTrigger>
            </TabsList>

            <TabsContent value="planta" className="mt-0">
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
                <Card className="overflow-hidden border-border/40 bg-card/80">
                  <CardHeader className="border-b border-border/40 pb-3">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div>
                        <CardTitle className="text-base">Planta física - {selectedUnitName}</CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Organize racks, docas e áreas como a estrutura real do setor. As alterações são mockadas no estado da tela.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant={editMode ? 'default' : 'outline'}
                          className="h-10 gap-2 rounded-lg"
                          onClick={() => setEditMode((current) => !current)}
                        >
                          <Edit3 className="h-4 w-4" />
                          {editMode ? 'Editando' : 'Editar planta'}
                        </Button>
                        <Button type="button" variant="outline" className="h-10 gap-2 rounded-lg" onClick={addRack}>
                          <Plus className="h-4 w-4" />
                          Novo rack
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="w-full">
                      <div className="min-w-[1080px] p-4">
                        <div
                          ref={mapRef}
                          onPointerMove={moveDraggedFixture}
                          onPointerUp={stopDragging}
                          onPointerLeave={stopDragging}
                          className="relative isolate h-[680px] overflow-hidden rounded-xl border border-border/40 bg-background/35"
                          style={{
                            backgroundImage:
                              'linear-gradient(hsl(var(--border) / 0.35) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border) / 0.35) 1px, transparent 1px)',
                            backgroundSize: '28px 28px',
                          }}
                        >
                          <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_20%_10%,hsl(var(--primary)/0.10),transparent_28%),radial-gradient(circle_at_85%_82%,hsl(var(--primary)/0.08),transparent_30%)]" />
                          <div className="pointer-events-none absolute inset-y-0 left-[16%] z-0 w-[2.8%] -translate-x-1/2 rounded-full bg-primary/10 ring-1 ring-primary/15" />
                          <div className="pointer-events-none absolute inset-y-0 left-[47%] z-0 w-[2.8%] -translate-x-1/2 rounded-full bg-primary/10 ring-1 ring-primary/15" />
                          <div className="pointer-events-none absolute inset-y-0 left-[78%] z-0 w-[2.8%] -translate-x-1/2 rounded-full bg-primary/10 ring-1 ring-primary/15" />
                          <div className="pointer-events-none absolute left-0 top-[52%] z-0 h-[4%] w-full -translate-y-1/2 rounded-full bg-primary/10 ring-1 ring-primary/15" />

                          <div className="pointer-events-none absolute left-[16%] top-3 z-10 -translate-x-1/2 rounded-md border border-primary/20 bg-card/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-primary">
                            Rua A
                          </div>
                          <div className="pointer-events-none absolute left-[47%] top-3 z-10 -translate-x-1/2 rounded-md border border-primary/20 bg-card/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-primary">
                            Rua B
                          </div>
                          <div className="pointer-events-none absolute left-[78%] top-3 z-10 -translate-x-1/2 rounded-md border border-primary/20 bg-card/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-primary">
                            Rua C
                          </div>
                          <div className="pointer-events-none absolute right-4 top-[52%] z-10 -translate-y-1/2 rounded-md border border-primary/20 bg-card/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-primary">
                            Corredor principal
                          </div>

                          <div className="absolute left-4 top-4 z-20 rounded-md border border-border/40 bg-card/90 px-3 py-2 text-xs text-muted-foreground shadow-sm backdrop-blur">
                            Entrada / recebimento
                          </div>
                          <div className="absolute bottom-4 right-4 z-20 rounded-md border border-border/40 bg-card/90 px-3 py-2 text-xs text-muted-foreground shadow-sm backdrop-blur">
                            Saída / expedição
                          </div>

                          {warehouseRoutePath && warehouseRouteTarget && (
                            <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                              <path
                                d={warehouseRoutePath}
                                fill="none"
                                stroke="hsl(var(--primary))"
                                strokeDasharray="1.8 1.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="0.75"
                                vectorEffect="non-scaling-stroke"
                              />
                              <circle cx={userLocation.x} cy={userLocation.y} r="0.9" fill="hsl(var(--primary))" />
                              <circle cx={warehouseRouteTarget.x} cy={warehouseRouteTarget.y} r="1.1" fill="rgb(52 211 153)" />
                            </svg>
                          )}

                          <button
                            type="button"
                            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/60 bg-sky-400/20 p-1.5 shadow-lg shadow-sky-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                            style={{ left: `${userLocation.x}%`, top: `${userLocation.y}%` }}
                            onPointerDown={(event) => {
                              event.stopPropagation()
                              setDraggingUser(true)
                            }}
                            title={userLocation.label}
                          >
                            <span className="relative flex h-5 w-5">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-40" />
                              <span className="relative inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-300 text-[10px] font-bold text-sky-950">
                                EU
                              </span>
                            </span>
                          </button>

                          {selectedPositionFixtureId && (
                            <div className="pointer-events-none absolute inset-0 z-20">
                              {fixtures.filter((fixture) => fixture.id === selectedPositionFixtureId).map((fixture) => (
                                <div
                                  key={`target-${fixture.id}`}
                                  className="absolute rounded-lg border-2 border-emerald-300/80 bg-emerald-300/10"
                                  style={{
                                    left: `${fixture.x}%`,
                                    top: `${fixture.y}%`,
                                    width: `${fixture.w}%`,
                                    height: `${fixture.h}%`,
                                  }}
                                />
                              ))}
                            </div>
                          )}

                          {fixtures.map((fixture) => (
                            <FixtureBlock
                              key={fixture.id}
                              fixture={fixture}
                              fixtures={fixtures}
                              positionsList={filteredPositions}
                              selected={fixture.id === selectedFixtureId}
                              highlighted={fixture.id === selectedPositionFixtureId}
                              editMode={editMode}
                              onSelectFixture={setSelectedFixtureId}
                              onSelectPosition={setSelectedPosition}
                              onStartDrag={(fixtureId, event) => {
                                event.currentTarget.setPointerCapture(event.pointerId)
                                setSelectedFixtureId(fixtureId)
                                setDraggingFixtureId(fixtureId)
                              }}
                            />
                          ))}

                          <div className="absolute bottom-4 left-4 z-30 flex flex-wrap gap-2 rounded-xl border border-border/40 bg-card/90 p-2 text-[11px] text-muted-foreground shadow-sm backdrop-blur">
                            <span className="flex items-center gap-1.5"><span className="h-2 w-4 rounded-full bg-primary/20 ring-1 ring-primary/20" /> Rua/corredor</span>
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Destino</span>
                            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-300" /> Usuário</span>
                          </div>
                        </div>
                      </div>
                      <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                  </CardContent>
                </Card>

                <div className="space-y-4 xl:sticky xl:top-4 xl:self-start">
                  <FixtureEditor fixture={selectedFixture} onChange={updateFixture} />

                  <Card className="border-border/40 bg-card/80">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <MapPin className="h-4 w-4" />
                        Estrutura selecionada
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {selectedFixture ? (
                        <>
                          <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                            <div className="text-xs text-muted-foreground">Setor</div>
                            <div className="mt-1 text-sm font-semibold">{selectedFixtureZone?.name || selectedFixture.zoneId}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                              <div className="text-xs text-muted-foreground">Tipo</div>
                              <div className="mt-1 text-sm font-semibold">{selectedFixture.kind}</div>
                            </div>
                            <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                              <div className="text-xs text-muted-foreground">Orientação</div>
                              <div className="mt-1 text-sm font-semibold">{selectedFixture.orientation}</div>
                            </div>
                          </div>
                          <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                            <div className="mb-2 flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Endereços ocupados</span>
                              <span className="font-semibold">
                                {getFixturePositions(fixtures, selectedFixture, filteredPositions).length}/{selectedFixture.bays}
                              </span>
                            </div>
                            <Progress
                              value={Math.round((getFixturePositions(fixtures, selectedFixture, filteredPositions).length / Math.max(1, selectedFixture.bays)) * 100)}
                              className="h-2 bg-secondary"
                              indicatorClassName="bg-primary"
                            />
                          </div>
                        </>
                      ) : (
                        <div className="text-sm text-muted-foreground">Nenhuma estrutura selecionada.</div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-border/40 bg-card/80">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <PackageSearch className="h-4 w-4" />
                        Mercadorias no rack
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {selectedFixturePositions.length > 0 ? selectedFixturePositions.map((position) => {
                        const meta = statusMeta[position.status]

                        return (
                          <button
                            type="button"
                            key={position.id}
                            onClick={() => setSelectedPosition(position)}
                            className={cn(
                              'w-full rounded-xl border p-3 text-left transition-colors hover:bg-background',
                              selectedPosition?.id === position.id ? 'border-primary bg-primary/10' : 'border-border/40 bg-background/55',
                            )}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="truncate text-sm font-medium">{position.product}</div>
                                <div className="mt-1 text-xs text-muted-foreground">{position.address} • {position.sku}</div>
                              </div>
                              <Badge variant="outline" className={cn('shrink-0 rounded-md border', meta.color)}>
                                {meta.label}
                              </Badge>
                            </div>
                            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                              <span>{position.quantity} un</span>
                              <span>{position.reserved} reservadas</span>
                            </div>
                          </button>
                        )
                      }) : (
                        <div className="rounded-xl border border-dashed border-border/50 bg-background/30 p-4 text-sm text-muted-foreground">
                          Este rack não possui mercadorias no filtro atual.
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="border-border/40 bg-card/80">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Save className="h-4 w-4" />
                        Persistência
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm text-muted-foreground">
                      <p>
                        Nesta fase, a planta é editável apenas no frontend. Com backend, essa estrutura deve virar cadastro de layout físico por unidade.
                      </p>
                      <div className="rounded-xl border border-border/40 bg-background/55 p-3">
                        Unidade → Setor → Rack/Área → Nível → Coluna → Posição
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="mapa" className="mt-0">
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
                <Card className="overflow-hidden border-border/40 bg-card/80">
                  <CardHeader className="border-b border-border/40 pb-3">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <CardTitle className="text-base">Mapa operacional - {selectedUnitName}</CardTitle>
                        <p className="mt-1 text-sm text-muted-foreground">Clique em qualquer posição para abrir produto, quantidade, reserva, lote e movimentação.</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(statusMeta).map(([status, meta]) => (
                          <Badge key={status} variant="outline" className={cn('rounded-md border', meta.color)}>
                            <span className={cn('mr-1.5 h-2 w-2 rounded-full', meta.dot)} />
                            {meta.label}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="w-full">
                      <div className="min-w-[1080px] p-4">
                        <div className="grid h-[700px] grid-cols-11 grid-rows-7 gap-3 rounded-xl border border-border/40 bg-background/35 p-3">
                          {zones.map((zone) => {
                            const zonePositions = filteredPositions.filter((position) => position.zoneId === zone.id)

                            return (
                              <section
                                key={zone.id}
                                className={cn(
                                  'min-h-0 rounded-xl border p-3',
                                  zone.kind === 'inside'
                                    ? 'border-border/50 bg-card/70'
                                    : 'border-primary/30 bg-primary/5',
                                )}
                                style={{ gridColumn: zone.column, gridRow: zone.row }}
                              >
                                <div className="mb-3 flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="truncate text-sm font-semibold">{zone.name}</div>
                                    <div className="truncate text-xs text-muted-foreground">{zone.description}</div>
                                  </div>
                                  <Badge variant="secondary" className="rounded-md">{zonePositions.length}</Badge>
                                </div>

                                <div className="grid h-[calc(100%-52px)] auto-rows-fr grid-cols-2 gap-2 overflow-hidden">
                                  {zonePositions.slice(0, 6).map((position) => (
                                    <PositionBadge key={position.id} position={position} onSelect={setSelectedPosition} />
                                  ))}
                                  {Array.from({ length: Math.max(0, Math.min(6, 6 - zonePositions.length)) }).map((_, index) => (
                                    <EmptyZoneSlot key={`${zone.id}-empty-${index}`} />
                                  ))}
                                </div>
                              </section>
                            )
                          })}
                        </div>
                      </div>
                      <ScrollBar orientation="horizontal" />
                    </ScrollArea>
                  </CardContent>
                </Card>

                <div className="space-y-4 xl:sticky xl:top-4 xl:self-start">
                  <Card className="border-border/40 bg-card/80">
                    <CardHeader>
                      <CardTitle className="text-base">Resumo do mapa</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="rounded-xl border border-border/40 bg-background/55 p-4">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Ocupação filtrada</span>
                          <span className="text-sm font-semibold">{totals.occupancy}%</span>
                        </div>
                        <Progress value={totals.occupancy} className="h-2 bg-secondary" indicatorClassName="bg-primary" />
                      </div>
                      <div className="grid gap-2">
                        {criticalPositions.slice(0, 5).map((position) => {
                          const meta = statusMeta[position.status]
                          const StatusIcon = meta.icon

                          return (
                            <button
                              type="button"
                              key={position.id}
                              onClick={() => setSelectedPosition(position)}
                              className="rounded-xl border border-border/40 bg-background/55 p-3 text-left transition-colors hover:bg-background"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="truncate text-sm font-medium">{position.product}</div>
                                  <div className="mt-1 text-xs text-muted-foreground">{position.address} • {position.sku}</div>
                                </div>
                                <StatusIcon className={cn('h-4 w-4 shrink-0', meta.color.includes('amber') ? 'text-amber-300' : meta.color.includes('red') ? 'text-red-300' : 'text-rose-300')} />
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-border/40 bg-card/80">
                    <CardHeader>
                      <CardTitle className="text-base">Zonas fora do estoque</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {zones.filter((zone) => zone.kind === 'outside').map((zone) => (
                        <div key={zone.id} className="flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2.5">
                          <div>
                            <div className="text-sm font-medium">{zone.name}</div>
                            <div className="text-xs text-muted-foreground">{zone.description}</div>
                          </div>
                          <Badge variant="outline" className="rounded-md border-primary/30">
                            {filteredPositions.filter((position) => position.zoneId === zone.id).length}
                          </Badge>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="enderecos" className="mt-0">
              <Card className="border-border/40 bg-card/80">
                <CardHeader>
                  <CardTitle className="text-base">Endereços encontrados</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                  {filteredPositions.map((position) => {
                    const meta = statusMeta[position.status]

                    return (
                      <button
                        type="button"
                        key={position.id}
                        onClick={() => setSelectedPosition(position)}
                        className="rounded-xl border border-border/40 bg-background/55 p-4 text-left transition-colors hover:bg-background"
                      >
                        <div className="mb-3 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{position.product}</div>
                            <div className="mt-1 text-xs text-muted-foreground">{position.sku} • {position.address}</div>
                          </div>
                          <Badge variant="outline" className={cn('rounded-md border', meta.color)}>{meta.label}</Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="rounded-lg bg-card/80 p-2">
                            <div className="text-muted-foreground">Qtd.</div>
                            <div className="mt-1 font-semibold">{position.quantity}</div>
                          </div>
                          <div className="rounded-lg bg-card/80 p-2">
                            <div className="text-muted-foreground">Mín.</div>
                            <div className="mt-1 font-semibold">{position.minStock}</div>
                          </div>
                          <div className="rounded-lg bg-card/80 p-2">
                            <div className="text-muted-foreground">Reserva</div>
                            <div className="mt-1 font-semibold">{position.reserved}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="alertas" className="mt-0">
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {criticalPositions.map((position) => {
                  const meta = statusMeta[position.status]
                  const StatusIcon = meta.icon

                  return (
                    <Card key={position.id} className="h-full border-border/40 bg-card/80">
                      <CardContent className="flex h-full flex-col p-5">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <StatusIcon className={cn('h-5 w-5', meta.iconColor)} />
                          <Badge variant="outline" className={cn('rounded-md border', meta.color)}>{meta.label}</Badge>
                        </div>
                        <div className="text-base font-semibold">{position.product}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{position.address} • {position.sku}</div>
                        <Separator className="my-4" />
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <div className="text-xs text-muted-foreground">Atual</div>
                            <div className="font-semibold">{position.quantity} un</div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Mínimo</div>
                            <div className="font-semibold">{position.minStock} un</div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Lote</div>
                            <div className="font-semibold">{position.lot}</div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Responsável</div>
                            <div className="font-semibold">{position.owner}</div>
                          </div>
                        </div>
                        <Button variant="outline" className="mt-auto w-full rounded-lg" onClick={() => setSelectedPosition(position)}>
                          Abrir endereço
                        </Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </TabsContent>
          </Tabs>

          <Sheet open={Boolean(selectedPosition)} onOpenChange={(open) => !open && setSelectedPosition(null)}>
            <SheetContent className="w-full overflow-y-auto border-border bg-background p-0 sm:max-w-2xl">
              {selectedPosition && (
                <>
                  <div className="border-b border-border/40 p-5">
                    <SheetHeader>
                      <SheetTitle>{selectedPosition.product}</SheetTitle>
                      <SheetDescription>
                        {selectedPosition.address} • {selectedPosition.sku} • {selectedUnitName}
                      </SheetDescription>
                    </SheetHeader>
                  </div>

                  <div className="space-y-5 p-5">
                    <div className="rounded-xl border border-border/40 bg-card/80 p-4">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-muted-foreground">Status operacional</div>
                          <Badge variant="outline" className={cn('mt-1 rounded-md border', statusMeta[selectedPosition.status].color)}>
                            {statusMeta[selectedPosition.status].label}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-muted-foreground">Última movimentação</div>
                          <div className="mt-1 flex items-center gap-1 text-sm font-semibold">
                            <Clock3 className="h-4 w-4 text-muted-foreground" />
                            {selectedPosition.lastMove}
                          </div>
                        </div>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl bg-background/55 p-3">
                          <div className="text-xs text-muted-foreground">Quantidade</div>
                          <div className="mt-1 text-xl font-semibold">{selectedPosition.quantity}</div>
                        </div>
                        <div className="rounded-xl bg-background/55 p-3">
                          <div className="text-xs text-muted-foreground">Mínimo</div>
                          <div className="mt-1 text-xl font-semibold">{selectedPosition.minStock}</div>
                        </div>
                        <div className="rounded-xl bg-background/55 p-3">
                          <div className="text-xs text-muted-foreground">Reservado</div>
                          <div className="mt-1 text-xl font-semibold">{selectedPosition.reserved}</div>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Ocupação da posição</span>
                          <span className="font-semibold">{getOccupancy(selectedPosition)}%</span>
                        </div>
                        <Progress value={getOccupancy(selectedPosition)} className="h-2 bg-secondary" indicatorClassName="bg-primary" />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        ['Categoria', selectedPosition.category],
                        ['Endereço', selectedPosition.address],
                        ['Lote', selectedPosition.lot],
                        ['Validade', selectedPosition.expiresAt],
                        ['Capacidade', `${selectedPosition.capacity} un`],
                        ['Responsável', selectedPosition.owner],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-xl border border-border/40 bg-card/70 p-3">
                          <div className="text-xs text-muted-foreground">{label}</div>
                          <div className="mt-1 text-sm font-semibold">{value}</div>
                        </div>
                      ))}
                    </div>

                    <Card className="border-border/40 bg-card/80">
                      <CardHeader>
                        <CardTitle className="text-base">Trilha operacional</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {[
                          ['Entrada/conferência', selectedPosition.status === 'bloqueado' ? 'Pendente' : 'Concluído'],
                          ['Endereçamento', selectedPosition.zoneId],
                          ['Reserva', selectedPosition.reserved > 0 ? `${selectedPosition.reserved} un reservadas` : 'Sem reserva'],
                          ['Disponível para venda', selectedPosition.quantity - selectedPosition.reserved > 0 ? `${selectedPosition.quantity - selectedPosition.reserved} un` : 'Indisponível'],
                        ].map(([label, value], index) => (
                          <div key={label} className="flex gap-3">
                            <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {index + 1}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-medium">{label}</div>
                              <div className="text-xs text-muted-foreground">{value}</div>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </TooltipProvider>
    </Layout>
  )
}

export default Estoque
