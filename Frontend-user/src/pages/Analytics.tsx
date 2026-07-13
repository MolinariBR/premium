import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type MouseEvent } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Banknote,
  Wallet,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  HeartPulse,
  BarChart3,
  Activity,
  Building2,
  LayoutGrid,
  Trophy,
  Clock,
  Sparkles,
  Truck,
  Landmark,
  FileText,
  Headphones,
  CheckCircle,
  ArrowRightLeft,
  CreditCard,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  RotateCcw,
  GripVertical,
  ArrowUp,
  ArrowDown,
  SendHorizontal,
  X,
  Rows3,
  Columns3,
  BrainCircuit,
  MapPin
} from 'lucide-react'
import Layout from '@/components/Layout'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { useSidebar } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import {
  ANALYTICS_CHAT_KEY,
  ANALYTICS_PREF_KEY,
  CHAT_MAX_WIDTH,
  CHAT_MIN_WIDTH,
  CHAT_PROMPT_SUGGESTIONS,
  CHART_METRICS,
  DASHBOARD_CARD_IDS,
  DEFAULT_ANALYTICS_PREFS,
  DEFAULT_DASHBOARD_CARDS,
  INITIAL_CHAT_MESSAGES,
  INTELLIGENCE_MODULES,
  MOCK_ANALYTICS_USER,
  PERIODS,
  RANKING_TABS,
  canCustomizeDashboard,
  getCompanyData,
  type AnalyticsTone,
  type AnalyticsPreferences,
  type AnalyticsViewMode,
  type ChatMessage,
  type DashboardCardConfig,
  type DashboardCardId,
  type DashboardCardSize,
  type IntelligenceModule,
} from '@/data/analytics'
import { cn } from '@/lib/utils'
import { sendAnalyticsChatMessage } from '@/services/analytics-ai-service'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const VIEW_MODE_OPTIONS: Array<{
  id: AnalyticsViewMode
  label: string
  icon: typeof LayoutGrid
}> = [
  { id: 'default', label: 'Padrão', icon: LayoutGrid },
  { id: 'minimized', label: 'Minimizar', icon: Minimize2 },
  { id: 'maximized', label: 'Maximizar', icon: Maximize2 },
]

const ANALYTICS_COLORS = {
  brand: '#D6B75A',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  info: '#60A5FA',
  inflow: '#2DD4BF',
  outflow: '#CBD5E1',
  commercial: '#D6B75A',
  inventory: '#38BDF8',
  product: '#A78BFA',
  service: '#22D3EE',
  customer: '#34D399',
  finance: '#2DD4BF',
  people: '#F472B6',
  geography: '#84CC16',
  operations: '#94A3B8',
}

const CHART_METRIC_COLORS: Record<string, string> = {
  receita: ANALYTICS_COLORS.commercial,
  lucro: ANALYTICS_COLORS.success,
  compras: ANALYTICS_COLORS.warning,
  estoque: ANALYTICS_COLORS.inventory,
  pedidos: ANALYTICS_COLORS.info,
}

const MODULE_CHART_COLORS: Partial<Record<DashboardCardId, string>> = {
  commercial: ANALYTICS_COLORS.commercial,
  stock: ANALYTICS_COLORS.inventory,
  products: ANALYTICS_COLORS.product,
  services: ANALYTICS_COLORS.service,
  fleet: ANALYTICS_COLORS.info,
  finance: ANALYTICS_COLORS.finance,
  purchases: ANALYTICS_COLORS.warning,
  employees: ANALYTICS_COLORS.people,
  logistics: ANALYTICS_COLORS.operations,
  geographic: ANALYTICS_COLORS.geography,
  marketing: ANALYTICS_COLORS.product,
  predictive: ANALYTICS_COLORS.danger,
  regulatory: ANALYTICS_COLORS.warning,
  strategic: ANALYTICS_COLORS.brand,
}

const TONE_TEXT_CLASS = {
  default: 'text-slate-200',
  brand: 'text-[#D6B75A]',
  info: 'text-[#60A5FA]',
  success: 'text-[#34D399]',
  warning: 'text-[#FBBF24]',
  danger: 'text-[#F87171]',
  inflow: 'text-[#2DD4BF]',
  outflow: 'text-[#CBD5E1]',
} satisfies Record<AnalyticsTone, string>

const TONE_SURFACE_CLASS = {
  default: 'border-border/45 bg-background/70 text-muted-foreground',
  brand: 'border-[#D6B75A]/25 bg-[#D6B75A]/10 text-foreground',
  info: 'border-[#60A5FA]/25 bg-[#60A5FA]/10 text-foreground',
  success: 'border-[#34D399]/25 bg-[#34D399]/10 text-foreground',
  warning: 'border-[#FBBF24]/30 bg-[#FBBF24]/10 text-foreground',
  danger: 'border-[#F87171]/35 bg-[#F87171]/10 text-foreground',
  inflow: 'border-[#2DD4BF]/25 bg-[#2DD4BF]/10 text-foreground',
  outflow: 'border-[#CBD5E1]/20 bg-[#CBD5E1]/10 text-foreground',
} satisfies Record<AnalyticsTone, string>

const TONE_ACCENT_CLASS = {
  default: 'border-l-muted-foreground bg-background/70',
  brand: 'border-l-[#D6B75A] bg-[#D6B75A]/10',
  info: 'border-l-[#60A5FA] bg-[#60A5FA]/10',
  success: 'border-l-[#34D399] bg-[#34D399]/10',
  warning: 'border-l-[#FBBF24] bg-[#FBBF24]/10',
  danger: 'border-l-[#F87171] bg-[#F87171]/10',
  inflow: 'border-l-[#2DD4BF] bg-[#2DD4BF]/10',
  outflow: 'border-l-[#CBD5E1] bg-[#CBD5E1]/10',
} satisfies Record<AnalyticsTone, string>

function toneTextClass(tone: AnalyticsTone = 'default') {
  return TONE_TEXT_CLASS[tone]
}

function toneSurfaceClass(tone: AnalyticsTone = 'default') {
  return TONE_SURFACE_CLASS[tone]
}

function toneAccentClass(tone: AnalyticsTone = 'default') {
  return TONE_ACCENT_CLASS[tone]
}

function chartConfigFor(color: string) {
  return {
    value: {
      label: 'Valor',
      color,
    },
  } satisfies ChartConfig
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function safeReadAnalyticsPreferences(): AnalyticsPreferences {
  if (typeof window === 'undefined') return DEFAULT_ANALYTICS_PREFS

  try {
    const raw = window.localStorage.getItem(ANALYTICS_PREF_KEY)
    if (!raw) return DEFAULT_ANALYTICS_PREFS

    const parsed = JSON.parse(raw) as Partial<AnalyticsPreferences>
    const persistedCards = Array.isArray(parsed.cards) && parsed.cards.length
      ? parsed.cards.filter((card): card is DashboardCardConfig =>
          Boolean(card?.id) &&
          DASHBOARD_CARD_IDS.includes(card.id) &&
          ['compact', 'standard', 'wide'].includes(card.size) &&
          ['normal', 'tall'].includes(card.height)
        ).map((card) => card.id === 'strategic' && card.size === 'wide' ? { ...card, size: 'standard' as const } : card)
      : DEFAULT_DASHBOARD_CARDS

    const missingCards = DEFAULT_DASHBOARD_CARDS.filter(
      (defaultCard) => !persistedCards.some((card) => card.id === defaultCard.id)
    )

    return {
      viewMode: parsed.viewMode && ['default', 'minimized', 'maximized'].includes(parsed.viewMode)
        ? parsed.viewMode
        : DEFAULT_ANALYTICS_PREFS.viewMode,
      chatOpen: typeof parsed.chatOpen === 'boolean' ? parsed.chatOpen : DEFAULT_ANALYTICS_PREFS.chatOpen,
      chatWidth: typeof parsed.chatWidth === 'number'
        ? clampNumber(parsed.chatWidth, CHAT_MIN_WIDTH, CHAT_MAX_WIDTH)
        : DEFAULT_ANALYTICS_PREFS.chatWidth,
      cards: [...persistedCards, ...missingCards],
    }
  } catch {
    return DEFAULT_ANALYTICS_PREFS
  }
}

function AnalyticsSidebarSync({ mode }: { mode: AnalyticsViewMode }) {
  const { setOpen, isMobile } = useSidebar()
  const lastAppliedMode = useRef<AnalyticsViewMode | null>(null)

  useEffect(() => {
    if (isMobile || mode === 'maximized') return
    if (lastAppliedMode.current === mode) return

    if (mode === 'minimized') {
      setOpen(false)
    }

    if (mode === 'default' && lastAppliedMode.current === 'minimized') {
      setOpen(true)
    }

    lastAppliedMode.current = mode
  }, [isMobile, mode, setOpen])

  return null
}

function fmtCurrency(v: number | string) {
  if (typeof v === 'string') return v
  return 'R$ ' + Math.round(v).toLocaleString('pt-BR')
}
function fmtNumber(v: number | string) {
  if (typeof v === 'string') return v
  return Math.round(v).toLocaleString('pt-BR')
}
function fmtPercent(v: number) {
  return v.toFixed(1).replace('.', ',') + '%'
}
function fmtCompact(v: number) {
  if (v >= 1000000) return 'R$ ' + (v / 1000000).toFixed(1).replace('.', ',') + 'M'
  if (v >= 1000) return 'R$ ' + (v / 1000).toFixed(0) + 'K'
  return 'R$ ' + v
}

function healthColor(v: number) {
  if (v >= 80) return 'bg-[#34D399]'
  if (v >= 70) return 'bg-[#FBBF24]'
  return 'bg-[#F87171]'
}
function healthTextColor(v: number) {
  if (v >= 80) return toneTextClass('success')
  if (v >= 70) return toneTextClass('warning')
  return toneTextClass('danger')
}

function getIcon(name: string) {
  const icons: any = {
    'trending-up': TrendingUp,
    'trending-down': TrendingDown,
    'minus': Minus,
    'banknote': Banknote,
    'wallet': Wallet,
    'receipt': Receipt,
    'arrow-down-left': ArrowDownLeft,
    'arrow-up-right': ArrowUpRight,
    'package': Package,
    'shopping-cart': ShoppingCart,
    'users': Users,
    'alert-triangle': AlertTriangle,
    'truck': Truck,
    'landmark': Landmark,
    'file-text': FileText,
    'headphones': Headphones,
    'check-circle': CheckCircle,
    'arrow-right-left': ArrowRightLeft,
    'credit-card': CreditCard,
    'map-pin': MapPin,
    'sparkles': Sparkles,
    'brain-circuit': BrainCircuit,
  }
  const Icon = icons[name] || Activity
  return <Icon className="h-4 w-4" />
}

function getIconComponent(name: string) {
  const icons: Record<string, typeof Activity> = {
    'trending-up': TrendingUp,
    'banknote': Banknote,
    'wallet': Wallet,
    'receipt': Receipt,
    'package': Package,
    'shopping-cart': ShoppingCart,
    'users': Users,
    'alert-triangle': AlertTriangle,
    'truck': Truck,
    'landmark': Landmark,
    'file-text': FileText,
    'headphones': Headphones,
    'check-circle': CheckCircle,
    'map-pin': MapPin,
    'sparkles': Sparkles,
    'brain-circuit': BrainCircuit,
  }
  return icons[name] || Activity
}

function safeReadChatMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return INITIAL_CHAT_MESSAGES

  try {
    const raw = window.sessionStorage.getItem(ANALYTICS_CHAT_KEY)
    if (!raw) return INITIAL_CHAT_MESSAGES
    const parsed = JSON.parse(raw) as ChatMessage[]
    return Array.isArray(parsed) && parsed.length ? parsed : INITIAL_CHAT_MESSAGES
  } catch {
    return INITIAL_CHAT_MESSAGES
  }
}

export default function Analytics() {
  const companyId = 'grupo'
  const [periodId, setPeriodId] = useState('30dias')
  const [chartMetric, setChartMetric] = useState('receita')
  const [rankingTab, setRankingTab] = useState('Produtos')
  const [preferences, setPreferences] = useState<AnalyticsPreferences>(() => safeReadAnalyticsPreferences())
  const [isEditingLayout, setIsEditingLayout] = useState(false)
  const [draggingCardId, setDraggingCardId] = useState<DashboardCardId | null>(null)
  const [dragOverCardId, setDragOverCardId] = useState<DashboardCardId | null>(null)
  const [chatDraft, setChatDraft] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => safeReadChatMessages())
  const [isChatThinking, setIsChatThinking] = useState(false)

  const viewMode = preferences.viewMode
  const chatOpen = preferences.chatOpen
  const chatWidth = preferences.chatWidth
  const dashboardCards = preferences.cards
  const canEditDashboard = canCustomizeDashboard(MOCK_ANALYTICS_USER)

  const updatePreferences = useCallback((patch: Partial<AnalyticsPreferences>) => {
    setPreferences((current) => ({ ...current, ...patch }))
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(ANALYTICS_PREF_KEY, JSON.stringify(preferences))
  }, [preferences])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.sessionStorage.setItem(ANALYTICS_CHAT_KEY, JSON.stringify(chatMessages))
  }, [chatMessages])

  useEffect(() => {
    if (viewMode !== 'maximized') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        updatePreferences({ viewMode: 'default' })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [updatePreferences, viewMode])

  const data = useMemo(() => getCompanyData(companyId, periodId), [companyId, periodId])
  const isGrupo = companyId === 'grupo'
  const companyShort = 'Grupo Premium Lub'
  const overallHealth = Math.round(data.health.reduce((sum: number, item: any) => sum + item.value, 0) / data.health.length)

  const chartConfig = chartConfigFor(CHART_METRIC_COLORS[chartMetric] ?? ANALYTICS_COLORS.brand)

  let currentLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out']
  let pointsCount = 10

  if (periodId === 'hoje') {
    currentLabels = ['08h', '10h', '12h', '14h', '16h', '18h', '20h', '22h', '00h', '02h']
  } else if (periodId === '7dias') {
    currentLabels = ['D-6', 'D-5', 'D-4', 'D-3', 'D-2', 'Ontem', 'Hoje']
    pointsCount = 7
  } else if (periodId === '30dias' || periodId === 'mes') {
    currentLabels = ['Dia 1', 'Dia 4', 'Dia 7', 'Dia 10', 'Dia 13', 'Dia 16', 'Dia 19', 'Dia 22', 'Dia 25', 'Dia 28']
  }

  const rawSeries = data.chartData[chartMetric as keyof typeof data.chartData].slice(-pointsCount)
  const chartSeries = rawSeries.map((val: number, i: number) => ({
    name: currentLabels[i] || '',
    value: val,
  }))

  const isCurrency = ['receita', 'lucro', 'compras', 'estoque'].includes(chartMetric)

  const setViewMode = (mode: AnalyticsViewMode) => {
    updatePreferences({ viewMode: mode })
  }

  const setChatOpen = (nextOpen: boolean) => {
    updatePreferences({ chatOpen: nextOpen })
  }

  const resetDashboardLayout = () => {
    updatePreferences({ cards: DEFAULT_DASHBOARD_CARDS })
    setIsEditingLayout(false)
  }

  const moveCard = (cardId: DashboardCardId, direction: 'up' | 'down') => {
    const currentIndex = dashboardCards.findIndex((card) => card.id === cardId)
    const nextIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= dashboardCards.length) return

    const nextCards = [...dashboardCards]
    const [card] = nextCards.splice(currentIndex, 1)
    nextCards.splice(nextIndex, 0, card)
    updatePreferences({ cards: nextCards })
  }

  const resizeCard = (cardId: DashboardCardId, patch: Partial<Pick<DashboardCardConfig, 'size' | 'height'>>) => {
    updatePreferences({
      cards: dashboardCards.map((card) => card.id === cardId ? { ...card, ...patch } : card),
    })
  }

  const handleCardDrop = (targetId: DashboardCardId) => {
    if (!draggingCardId || draggingCardId === targetId) {
      setDraggingCardId(null)
      setDragOverCardId(null)
      return
    }

    const nextCards = [...dashboardCards]
    const fromIndex = nextCards.findIndex((card) => card.id === draggingCardId)
    const toIndex = nextCards.findIndex((card) => card.id === targetId)
    if (fromIndex >= 0 && toIndex >= 0) {
      const [movedCard] = nextCards.splice(fromIndex, 1)
      nextCards.splice(toIndex, 0, movedCard)
      updatePreferences({ cards: nextCards })
    }

    setDraggingCardId(null)
    setDragOverCardId(null)
  }

  const handleChatResizeStart = useCallback((event: MouseEvent<HTMLDivElement>) => {
    event.preventDefault()
    const startX = event.clientX
    const startWidth = chatWidth

    const handleMouseMove = (moveEvent: globalThis.MouseEvent) => {
      const maxWidth = typeof window === 'undefined'
        ? CHAT_MAX_WIDTH
        : Math.min(CHAT_MAX_WIDTH, Math.round(window.innerWidth * 0.5))
      updatePreferences({
        chatWidth: clampNumber(startWidth - (moveEvent.clientX - startX), CHAT_MIN_WIDTH, maxWidth),
      })
    }

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }, [chatWidth, updatePreferences])

  const sendChatMessage = async () => {
    const nextDraft = chatDraft.trim()
    if (!nextDraft || isChatThinking) return

    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', text: nextDraft }
    const nextHistory = [...chatMessages, userMessage]

    setChatMessages(nextHistory)
    setChatDraft('')
    setIsChatThinking(true)

    try {
      const response = await sendAnalyticsChatMessage(
        nextDraft,
        nextHistory.map((message) => ({ role: message.role, text: message.text })),
        {
          screen: 'analytics',
          companyId,
          companyName: companyShort,
          periodId,
          periodName: PERIODS.find((p) => p.id === periodId)?.name ?? periodId,
          chartMetric,
          modules: INTELLIGENCE_MODULES.map((module) => ({ id: module.id, title: module.title })),
        },
      )

      setChatMessages((current) => [
        ...current,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          text: response.text,
          tone: response.tone,
          facts: response.facts,
          actions: response.actions,
          usedTools: response.usedTools,
          source: response.source,
        },
      ])
    } catch (error) {
      setChatMessages((current) => [
        ...current,
        {
          id: `ai-error-${Date.now()}`,
          role: 'assistant',
          text: error instanceof Error ? error.message : 'Não consegui consultar a inteligência do Analytics agora.',
          tone: 'warning',
          source: 'error',
        },
      ])
    } finally {
      setIsChatThinking(false)
    }
  }

  const cardClassName = (card: DashboardCardConfig) => cn(
    'min-w-0 transition-all duration-200 ease-in-out',
    card.size === 'compact' && 'lg:col-span-4',
    card.size === 'standard' && 'lg:col-span-6',
    card.size === 'wide' && 'lg:col-span-12',
    card.height === 'tall' && 'lg:min-h-[410px]'
  )

  const renderAnalyticsToolbar = () => (
    <Card className="border-border/40 bg-card/85 p-4 shadow-sm backdrop-blur-xl">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D6B75A]/10 text-[#D6B75A]">
            <Activity className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight">Analytics</h1>
              <Badge variant="secondary" className="gap-1 border-[#34D399]/20 bg-[#34D399]/10 text-[#34D399]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34D399]" />
                AO VIVO
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TooltipProvider delayDuration={150}>
            <div className="flex rounded-lg border border-border/50 bg-background/70 p-1">
              {VIEW_MODE_OPTIONS.map((option) => {
                const Icon = option.icon
                return (
                  <Tooltip key={option.id}>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant={viewMode === option.id ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode(option.id)}
                        className="h-8 w-8"
                        aria-label={option.label}
                      >
                        <Icon className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">{option.label}</TooltipContent>
                  </Tooltip>
                )
              })}
            </div>
          </TooltipProvider>

          {canEditDashboard && (
            <>
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant={isEditingLayout ? 'default' : 'outline'}
                      size="icon"
                      onClick={() => setIsEditingLayout((current) => !current)}
                      className="h-9 w-9"
                      aria-label={isEditingLayout ? 'Concluir edição' : 'Editar layout'}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    {isEditingLayout ? 'Concluir edição' : 'Editar layout'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button type="button" variant="outline" size="icon" className="h-9 w-9" onClick={resetDashboardLayout} aria-label="Restaurar layout padrão">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </>
          )}

          <Button type="button" variant="outline" size="sm" onClick={() => setChatOpen(!chatOpen)} className="h-9 gap-2">
            {chatOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
            IA lateral
          </Button>

          <Select value={periodId} onValueChange={setPeriodId}>
            <SelectTrigger className="h-9 w-[132px] bg-background/80">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((period) => (
                <SelectItem key={period.id} value={period.id}>{period.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Badge variant="outline" className="h-9 gap-2 rounded-md border-border/50 bg-background/80 px-3 text-sm font-medium text-foreground">
            <Building2 className="h-4 w-4 text-[#D6B75A]" />
            Grupo Premium Lub
          </Badge>
        </div>
      </div>
    </Card>
  )

  const renderDashboardCard = (card: DashboardCardConfig) => {
    const module = INTELLIGENCE_MODULES.find((item) => item.id === card.id)
    const titles: Partial<Record<DashboardCardId, { title: string; icon: typeof Activity }>> = {
      kpis: { title: 'Indicadores executivos', icon: TrendingUp },
      decision: { title: 'Motor de decisão', icon: BrainCircuit },
      operations: { title: 'Centro operacional', icon: Activity },
      corporate: { title: isGrupo ? 'Visão corporativa e ranking' : `Departamentos e ranking — ${companyShort}`, icon: Building2 },
      timeline: { title: 'Eventos e recomendações', icon: Clock },
    }
    const titleConfig = module
      ? { title: module.title, icon: getIconComponent(module.icon) }
      : titles[card.id] || { title: card.id, icon: Activity }
    const TitleIcon = titleConfig.icon

    return (
      <section
        key={card.id}
        draggable={canEditDashboard && isEditingLayout}
        onDragStart={() => setDraggingCardId(card.id)}
        onDragEnd={() => {
          setDraggingCardId(null)
          setDragOverCardId(null)
        }}
        onDragOver={(event: DragEvent<HTMLElement>) => {
          if (!isEditingLayout) return
          event.preventDefault()
          setDragOverCardId(card.id)
        }}
        onDrop={() => handleCardDrop(card.id)}
        className={cardClassName(card)}
      >
        <Card
          className={cn(
            'h-full overflow-hidden border-border/40 bg-card/80 shadow-sm transition-all duration-200',
            isEditingLayout && 'border-[#D6B75A]/30 ring-1 ring-[#D6B75A]/10',
            draggingCardId === card.id && 'scale-[0.99] opacity-60',
            dragOverCardId === card.id && draggingCardId !== card.id && 'ring-2 ring-[#D6B75A]/35'
          )}
        >
          <div className="flex flex-col gap-3 border-b border-border/40 p-4 md:flex-row md:items-center md:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              {isEditingLayout && (
                <div className="flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-md border border-border/50 bg-background/70 text-muted-foreground active:cursor-grabbing">
                  <GripVertical className="h-4 w-4" />
                </div>
              )}
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#D6B75A]/10 text-[#D6B75A]">
                <TitleIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">{titleConfig.title}</h2>
              </div>
            </div>

            {canEditDashboard && isEditingLayout && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-md border border-border/50 bg-background/70 p-1">
                  {(['compact', 'standard', 'wide'] as DashboardCardSize[]).map((size) => (
                    <Button
                      key={size}
                      type="button"
                      variant={card.size === size ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={() => resizeCard(card.id, { size })}
                      className="h-7 px-2 text-[11px]"
                    >
                      {size === 'compact' ? 'P' : size === 'standard' ? 'M' : 'G'}
                    </Button>
                  ))}
                </div>
                <Button
                  type="button"
                  variant={card.height === 'tall' ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => resizeCard(card.id, { height: card.height === 'tall' ? 'normal' : 'tall' })}
                  className="h-8 gap-1.5 text-xs"
                >
                  {card.height === 'tall' ? <Rows3 className="h-4 w-4" /> : <Columns3 className="h-4 w-4" />}
                  {card.height === 'tall' ? 'Altura normal' : 'Altura dupla'}
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => moveCard(card.id, 'up')} aria-label="Mover card para cima">
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => moveCard(card.id, 'down')} aria-label="Mover card para baixo">
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          <div className="p-4 md:p-5">
            {card.id === 'kpis' && renderKpis()}
            {card.id === 'decision' && renderDecisionEngine()}
            {module && renderIntelligenceModule(module)}
            {card.id === 'operations' && renderOperations()}
            {card.id === 'corporate' && renderCorporateAndRanking()}
            {card.id === 'timeline' && renderTimelineAndInsights()}
          </div>
        </Card>
      </section>
    )
  }

  const renderKpis = () => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {data.kpis.map((k: any, i: number) => {
        const isAlert = k.label === 'Alertas' || k.label === 'Contas a Pagar'
        const isPositiveTrend = k.trend > 0
        const trendColor = isAlert
          ? (isPositiveTrend ? toneTextClass('danger') : k.trend < 0 ? toneTextClass('success') : 'text-muted-foreground')
          : (isPositiveTrend ? toneTextClass('success') : k.trend < 0 ? toneTextClass('danger') : 'text-muted-foreground')
        const displayVal = k.prefix === 'R$ ' ? fmtCompact(k.value) : fmtNumber(k.value)
        const trendStr = isPositiveTrend ? '+' + fmtPercent(k.trend) : fmtPercent(k.trend)

        return (
          <div key={`${k.label}-${i}`} className="rounded-lg border border-border/35 bg-background/55 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-muted-foreground">{k.label}</span>
              <div className={cn('flex shrink-0 items-center gap-1 text-xs font-semibold', trendColor)}>
                {getIcon(k.icon)}
                {trendStr}
              </div>
            </div>
            <div className="text-xl font-bold tracking-tight">{displayVal}</div>
          </div>
        )
      })}
    </div>
  )

  const renderDecisionEngine = () => (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="xl:col-span-3">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <HeartPulse className="h-4 w-4" />
            {isGrupo ? 'Saúde do Grupo' : `Saúde — ${companyShort}`}
          </div>
          <span className={cn('text-3xl font-bold', healthTextColor(overallHealth))}>{overallHealth}%</span>
        </div>

        <div className="space-y-4">
          {data.health.map((h: any, i: number) => (
            <div key={`${h.name}-${i}`}>
              <div className="mb-1.5 flex justify-between">
                <span className="text-xs text-muted-foreground">{h.name}</span>
                <span className={cn('text-xs font-semibold', healthTextColor(h.value))}>{h.value}%</span>
              </div>
              <Progress value={h.value} className="h-1.5 bg-background" indicatorClassName={healthColor(h.value)} />
            </div>
          ))}
        </div>
      </div>

      <div className="xl:col-span-6">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <BarChart3 className="h-4 w-4" />
            {CHART_METRICS.find(m => m.id === chartMetric)?.name} — {isGrupo ? 'Grupo' : companyShort}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CHART_METRICS.map((metric) => (
              <Button
                key={metric.id}
                type="button"
                variant={chartMetric === metric.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setChartMetric(metric.id)}
                className="h-7 text-xs"
              >
                {metric.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSeries} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <ChartTooltip
                  content={<ChartTooltipContent formatter={(value) => isCurrency ? fmtCurrency(value as number) : fmtNumber(value as number)} />}
                  cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                />
                <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </div>

      <div className="xl:col-span-3">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#D6B75A]">
          <Sparkles className="h-4 w-4" />
          Leitura 4 níveis
        </div>
        <div className="space-y-3">
          {[
            ['O que aconteceu?', `${companyShort} registrou ${fmtCompact(data.kpis[0]?.value ?? 0)} em receita no período.`],
            ['Por que aconteceu?', 'Os maiores impactos vieram de estoque, compras e contas a receber.'],
            ['O que pode acontecer?', 'A projeção aponta pressão em margem se ruptura e atraso de fornecedor continuarem.'],
            ['O que fazer?', 'Priorizar reposição dos SKUs críticos e revisar recebíveis das unidades líderes.'],
          ].map(([label, text]) => (
            <div key={label} className="rounded-lg border border-[#D6B75A]/20 bg-[#D6B75A]/5 p-3">
              <div className="text-xs font-semibold text-[#D6B75A]">{label}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderDecisionLevels = (levels: Array<[string, string]>) => (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {levels.map(([label, text]) => (
        <div key={label} className="rounded-lg border border-border/35 bg-background/55 p-3">
          <div className="text-[11px] font-semibold uppercase text-muted-foreground">{label}</div>
          <p className="mt-1 text-xs leading-relaxed">{text}</p>
        </div>
      ))}
    </div>
  )

  const renderModuleChart = (module: IntelligenceModule) => {
    if (module.chart === 'none') return null

    const commonAxis = {
      tickLine: false,
      axisLine: false,
      tick: { fill: 'hsl(var(--muted-foreground))', fontSize: 11 },
    }
    const moduleColor = MODULE_CHART_COLORS[module.id] ?? ANALYTICS_COLORS.info
    const moduleChartConfig = chartConfigFor(moduleColor)

    return (
      <div className="h-[150px]">
        <ChartContainer config={moduleChartConfig} className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            {module.chart === 'bar' ? (
              <BarChart data={module.chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : module.chart === 'area' ? (
              <AreaChart data={module.chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`module-${module.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={moduleColor} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={moduleColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="value" stroke={moduleColor} fill={`url(#module-${module.id})`} strokeWidth={2} />
              </AreaChart>
            ) : (
              <LineChart data={module.chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="value" stroke={moduleColor} strokeWidth={2} dot={false} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    )
  }

  const renderIntelligenceModule = (module: IntelligenceModule) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {module.metrics.map((metric) => (
          <div key={`${module.id}-${metric.label}`} className="rounded-lg border border-border/35 bg-background/55 p-3">
            <div className="text-xs text-muted-foreground">{metric.label}</div>
            <div
              className={cn(
                'mt-1 text-lg font-semibold',
                toneTextClass(metric.tone)
              )}
            >
              {metric.value}
            </div>
          </div>
        ))}
      </div>
      {renderModuleChart(module)}
      {renderDecisionLevels(module.decisionLevels)}
    </div>
  )

  const renderOperations = () => (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
      {Object.values(data.operations).map((op: any, i: number) => (
        <div key={`${op.label}-${i}`} className="rounded-lg border border-border/35 bg-background/55 p-4">
          <div className="mb-3 flex items-center gap-2 text-foreground">
            {getIcon(op.icon)}
            <span className="text-sm font-semibold">{op.label}</span>
          </div>
          <div className="space-y-2">
            {op.items.map((item: any, j: number) => (
              <div key={`${item.name}-${j}`} className="flex items-center justify-between gap-3 border-t border-border/40 pt-2 first:border-0 first:pt-0">
                <span className="text-xs text-muted-foreground">{item.name}</span>
                <span className={cn('text-xs font-semibold', toneTextClass(item.tone))}>
                  {typeof item.value === 'number' ? fmtNumber(item.value) : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  const renderCorporateAndRanking = () => (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="xl:col-span-7">
        {isGrupo ? (
          <>
            <div className="mb-4 grid grid-cols-6 gap-2 px-2 text-[10px] font-semibold uppercase text-muted-foreground">
              <span className="col-span-2">Empresa</span>
              <span>Receita</span>
              <span>Lucro</span>
              <span>Margem</span>
              <span>Cresc.</span>
            </div>
            <div className="space-y-1">
              {data.corporate.map((company: any, i: number) => (
                <div
                  key={`${company.id}-${i}`}
                  className="grid w-full grid-cols-6 items-center gap-2 rounded-lg p-2 text-left text-sm"
                >
                  <span className="col-span-2 flex min-w-0 items-center gap-2 font-medium">
                    <span className={cn('h-2 w-2 shrink-0 rounded-full', healthColor(company.health))} />
                    <span className="truncate">{company.name}</span>
                  </span>
                  <span className="text-muted-foreground">{fmtCompact(company.receita)}</span>
                  <span className="text-muted-foreground">{fmtCompact(company.lucro)}</span>
                  <span className={company.margem >= 14 ? toneTextClass('success') : company.margem >= 11 ? toneTextClass('warning') : toneTextClass('danger')}>
                    {fmtPercent(company.margem)}
                  </span>
                  <span className={company.crescimento >= 0 ? toneTextClass('success') : toneTextClass('danger')}>
                    {company.crescimento > 0 ? '+' : ''}{fmtPercent(company.crescimento)}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {data.departments.map((department: any, i: number) => {
              const entries = Object.entries(department).filter(([key]) => key !== 'name')
              return (
                <div key={`${department.name}-${i}`} className="rounded-lg border border-border/35 bg-background/55 p-3.5">
                  <div className="mb-2 text-sm font-semibold">{department.name}</div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    {entries.map(([key, value], j) => (
                      <div key={`${key}-${j}`}>
                        <span className="text-xs capitalize text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span className="ml-1.5 text-xs font-semibold">
                          {typeof value === 'number' && value > 1000 ? fmtCompact(value) : typeof value === 'number' ? fmtNumber(value) : value as string}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Separator orientation="vertical" className="hidden h-full xl:block" />

      <div className="xl:col-span-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <Trophy className="h-4 w-4" />
          Ranking
        </div>
        <Tabs value={rankingTab} onValueChange={setRankingTab} className="w-full">
          <TabsList className="mb-4 flex h-auto flex-wrap justify-start gap-1 bg-transparent p-0">
            {RANKING_TABS.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="rounded-md border border-transparent data-[state=active]:border-border/40 data-[state=active]:bg-background"
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          {RANKING_TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-0 space-y-1">
              {data.ranking[tab as keyof typeof data.ranking].map((item: any, i: number) => {
                const rankColors = [toneTextClass('brand'), 'text-slate-300', 'text-[#B08D57]', 'text-muted-foreground/50', 'text-muted-foreground/50']
                return (
                  <div key={`${item.name}-${i}`} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-background/70">
                    <span className={cn('w-5 text-center font-bold', rankColors[i] || 'text-muted-foreground/50')}>{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>
                    <span className="text-sm font-semibold text-muted-foreground">{fmtCompact(item.value)}</span>
                  </div>
                )
              })}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )

  const renderTimelineAndInsights = () => (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <div className="xl:col-span-7">
        <div className="space-y-3">
          {data.timeline.map((item: any, i: number) => (
            <div key={`${item.time}-${i}`} className="flex gap-3 border-t border-border/40 pt-3 first:border-0 first:pt-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background">
                {getIcon(item.type)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm">{item.event}</p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="secondary" className="text-[10px] font-bold uppercase">{item.company}</Badge>
                  <span className="text-xs text-muted-foreground">{item.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-[#60A5FA]/20 bg-[#60A5FA]/5 p-4 xl:col-span-5">
        <div className="absolute -right-20 -top-20 h-40 w-40 animate-pulse rounded-full bg-[#60A5FA]/15 blur-3xl" />
        <div className="relative z-10 mb-4 flex items-center gap-2 text-sm font-semibold text-[#60A5FA]">
          <Sparkles className="h-4 w-4" />
          Recomendações
        </div>
        <div className="relative z-10 space-y-3">
          {data.ai.map((insight: any, i: number) => {
            const urgencyTone: AnalyticsTone =
              insight.urgency === 'high' ? 'danger' :
              insight.urgency === 'medium' ? 'warning' :
              'info'

            return (
              <div key={`${insight.action}-${i}`} className={cn('rounded-r-lg border-l-4 p-3.5 transition-colors', toneAccentClass(urgencyTone))}>
                <p className="text-sm leading-relaxed">{insight.text}</p>
                <Button variant="outline" size="sm" className="mt-3 h-7 border-[#D6B75A]/20 bg-[#D6B75A]/5 text-xs text-[#D6B75A] hover:bg-[#D6B75A]/20">
                  {insight.action}
                </Button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )

  const renderAiChat = (isFullscreen = false) => {
    if (!chatOpen) {
      return (
        <Button
          type="button"
          variant="default"
          size="icon"
          onClick={() => setChatOpen(true)}
          className="fixed right-4 top-1/2 z-30 h-10 w-10 -translate-y-1/2 shadow-lg"
          aria-label="Abrir chat lateral de IA"
        >
          <PanelRightOpen className="h-4 w-4" />
        </Button>
      )
    }

    return (
      <aside
        className={cn(
          'relative self-start overflow-hidden rounded-xl border border-border/40 bg-card/90 shadow-sm backdrop-blur-xl',
          isFullscreen ? 'h-full min-h-0' : 'h-full min-h-0'
        )}
        style={{ width: chatWidth, maxWidth: '100%' }}
      >
        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={handleChatResizeStart}
          className="absolute left-0 top-0 z-20 h-full w-1.5 cursor-col-resize bg-transparent transition-colors hover:bg-[#D6B75A]/40"
        />
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex items-center justify-between border-b border-border/40 p-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-[#D6B75A]" />
                <h2 className="text-sm font-semibold">Lub AI</h2>
              </div>
            </div>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => setChatOpen(false)} aria-label="Recolher chat lateral">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="min-h-0 flex-1 p-4">
            <div className="space-y-3 pr-3">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    'rounded-lg border p-3 text-sm leading-relaxed',
                    message.role === 'user'
                      ? 'ml-8 border-[#D6B75A]/25 bg-[#D6B75A]/10 text-foreground'
                      : cn('mr-6', toneSurfaceClass(message.tone)),
                    message.tone === 'brand' && 'text-foreground'
                  )}
                >
                  <div>{message.text}</div>
                  {message.facts && message.facts.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-2">
                      {message.facts.map((fact) => (
                        <div key={`${message.id}-${fact.label}`} className="rounded-md border border-border/35 bg-background/50 px-2.5 py-2">
                          <div className="text-[10px] font-semibold uppercase text-muted-foreground">{fact.label}</div>
                          <div className="mt-0.5 text-xs font-semibold text-foreground">{fact.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {message.actions && message.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.actions.map((action) => (
                        <Button
                          key={`${message.id}-${action.intent}`}
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 border-[#D6B75A]/20 bg-[#D6B75A]/5 px-2 text-[11px] text-[#D6B75A] hover:bg-[#D6B75A]/15"
                          onClick={() => setChatDraft(action.label)}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}
                  {message.usedTools && message.usedTools.length > 0 && (
                    <div className="mt-3 truncate text-[10px] text-muted-foreground">
                      MCP: {message.usedTools.join(', ')}
                    </div>
                  )}
                </div>
              ))}
              {isChatThinking && (
                <div className="mr-6 rounded-lg border border-[#60A5FA]/25 bg-[#60A5FA]/10 p-3 text-sm text-foreground">
                  Cruzando módulos do ERP...
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="shrink-0 border-t border-border/40 p-4">
            <div className="mb-3 grid grid-cols-2 gap-2">
              {CHAT_PROMPT_SUGGESTIONS.map((prompt) => (
                <Button
                  key={prompt}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 justify-start truncate text-xs"
                  onClick={() => setChatDraft(prompt)}
                >
                  {prompt}
                </Button>
              ))}
            </div>
            <div className="relative">
              <Textarea
                value={chatDraft}
                onChange={(event) => setChatDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    sendChatMessage()
                  }
                }}
                rows={1}
                className="!h-10 !min-h-10 max-h-10 resize-none overflow-hidden bg-background/80 py-2 pl-3 pr-11 text-sm leading-5"
              />
              <Button
                type="button"
                size="icon"
                className="absolute bottom-1.5 right-1.5 h-7 w-7"
                onClick={sendChatMessage}
                disabled={isChatThinking || !chatDraft.trim()}
                aria-label="Enviar pergunta para IA"
              >
                <SendHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>
    )
  }

  const renderAnalyticsSurface = (isFullscreen = false) => (
    <div className={cn('flex w-full min-w-0 flex-col gap-4 overflow-hidden transition-all duration-200 ease-in-out', isFullscreen ? 'h-svh p-4' : 'h-[calc(100svh-8rem)] animate-in fade-in duration-500')}>
      <div className="shrink-0">{renderAnalyticsToolbar()}</div>

      {isEditingLayout && (
        <div className="shrink-0 rounded-lg border border-[#D6B75A]/25 bg-[#D6B75A]/5 p-3 text-sm text-[#D6B75A]">
          Arraste cards para reorganizar, ajuste P/M/G e alterne altura normal/dupla. O layout fica salvo por usuário nesta fase via localStorage.
        </div>
      )}

      <div
        className={cn(
          'grid min-h-0 flex-1 gap-4 transition-all duration-200 ease-in-out',
          chatOpen ? 'xl:grid-cols-[minmax(0,1fr)_auto]' : 'xl:grid-cols-1'
        )}
      >
        <ScrollArea className="h-full min-w-0 rounded-xl pr-1">
          <div className="grid grid-cols-1 gap-4 pb-8 lg:grid-cols-12">
            {dashboardCards.map(renderDashboardCard)}
          </div>
        </ScrollArea>
        {renderAiChat(isFullscreen)}
      </div>

    </div>
  )

  if (viewMode === 'maximized') {
    return (
      <div className="fixed inset-0 z-[100] overflow-hidden bg-background text-foreground">
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#D6B75A]/10 blur-[120px]" />
          <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-[#60A5FA]/10 blur-[120px]" />
        </div>
        <div className="relative h-full">{renderAnalyticsSurface(true)}</div>
      </div>
    )
  }

  return (
    <Layout>
      <AnalyticsSidebarSync mode={viewMode} />
      {renderAnalyticsSurface(false)}
    </Layout>
  )
}
