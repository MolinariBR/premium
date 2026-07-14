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
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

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
  // Identidade — uso seletivo: toolbar, chat, badge de marca
  brand: '#D6B75A',

  // Semáforo operacional — imutável
  success: '#34D399',
  warning: '#FBBF24',
  danger:  '#F87171',

  // Dados financeiros
  inflow:  '#2DD4BF',
  outflow: '#475569', // Slate-600 — baseline de predição legível contra fundo escuro

  // IA / Informação
  info: '#60A5FA',

  // Módulos — 7 famílias cromáticas distintas
  commercial: '#D6B75A', // Âmbar   — financeiro/vendas   (= brand, semântico)
  inventory:  '#38BDF8', // Azul-ceu — estoque            (distinto do teal)
  product:    '#A78BFA', // Violeta  — produto/marketing
  service:    '#22D3EE', // Ciano    — serviços            (distinto do teal e azul)
  customer:   '#34D399', // Esmeralda — clientes           (= success, semântico)
  finance:    '#2DD4BF', // Teal     — finanças/caixa
  people:     '#F472B6', // Rosa     — RH/Pessoas
  geography:  '#84CC16', // Lime     — geográfico
  operations: '#94A3B8', // Slate    — logística/operações

  // Módulos com cor própria — antes colidiams com `warning`
  purchases:  '#FB923C', // Laranja  — compras (urgência operacional ≠ warning)
  regulatory: '#E879F9', // Fúcsia   — fiscal/legal (urgência legal ≠ warning)
}

const CHART_METRIC_COLORS: Record<string, string> = {
  receita: ANALYTICS_COLORS.commercial,
  lucro:   ANALYTICS_COLORS.success,
  compras: ANALYTICS_COLORS.purchases,
  estoque: ANALYTICS_COLORS.inventory,
  pedidos: ANALYTICS_COLORS.info,
}

const MODULE_CHART_COLORS: Partial<Record<DashboardCardId, string>> = {
  commercial:   ANALYTICS_COLORS.commercial,
  stock:        ANALYTICS_COLORS.inventory,
  products:     ANALYTICS_COLORS.product,
  services:     ANALYTICS_COLORS.service,
  fleet:        ANALYTICS_COLORS.info,
  finance:      ANALYTICS_COLORS.finance,
  purchases:    ANALYTICS_COLORS.purchases,   // laranja — antes: warning
  employees:    ANALYTICS_COLORS.people,
  logistics:    ANALYTICS_COLORS.operations,
  geographic:   ANALYTICS_COLORS.geography,
  marketing:    ANALYTICS_COLORS.product,
  predictive:   ANALYTICS_COLORS.danger,
  regulatory:   ANALYTICS_COLORS.regulatory,  // fúcsia  — antes: warning
  strategic:    ANALYTICS_COLORS.brand,
}

type FocusedPanelTab = 'panel' | 'chat'

type FocusedScenario = {
  id: string
  moduleId: DashboardCardId
  prompt: string
  summary: string
  action: string
  confidence: string
  mode: 'transfer' | 'cash' | 'stock' | 'margin' | 'forecast'
  lift: number
  metrics: Array<{ label: string; value: string; tone?: AnalyticsTone }>
  chartData?: Array<Record<string, number | string>>
}

type FocusedAiMessage = {
  id: string
  role: 'assistant' | 'user'
  text: string
}

const TONE_TEXT_CLASS = {
  default:    'text-slate-200',
  brand:      'text-[#D6B75A]',
  info:       'text-[#60A5FA]',
  success:    'text-[#34D399]',
  warning:    'text-[#FBBF24]',
  danger:     'text-[#F87171]',
  inflow:     'text-[#2DD4BF]',
  outflow:    'text-[#94A3B8]',  // mais escuro que antes para constraste
  purchases:  'text-[#FB923C]',  // laranja — compras
  regulatory: 'text-[#E879F9]',  // fúcsia  — fiscal/legal
} satisfies Record<AnalyticsTone, string>

const TONE_SURFACE_CLASS = {
  default:    'border-border/45 bg-background/70 text-muted-foreground',
  brand:      'border-[#D6B75A]/25 bg-[#D6B75A]/10 text-foreground',
  info:       'border-[#60A5FA]/25 bg-[#60A5FA]/10 text-foreground',
  success:    'border-[#34D399]/25 bg-[#34D399]/10 text-foreground',
  warning:    'border-[#FBBF24]/30 bg-[#FBBF24]/10 text-foreground',
  danger:     'border-[#F87171]/35 bg-[#F87171]/10 text-foreground',
  inflow:     'border-[#2DD4BF]/25 bg-[#2DD4BF]/10 text-foreground',
  outflow:    'border-[#475569]/20 bg-[#475569]/10 text-foreground',
  purchases:  'border-[#FB923C]/25 bg-[#FB923C]/10 text-foreground',   // laranja
  regulatory: 'border-[#E879F9]/25 bg-[#E879F9]/10 text-foreground',   // fúcsia
} satisfies Record<AnalyticsTone, string>

const TONE_ACCENT_CLASS = {
  default:    'border-l-muted-foreground bg-background/70',
  brand:      'border-l-[#D6B75A] bg-[#D6B75A]/10',
  info:       'border-l-[#60A5FA] bg-[#60A5FA]/10',
  success:    'border-l-[#34D399] bg-[#34D399]/10',
  warning:    'border-l-[#FBBF24] bg-[#FBBF24]/10',
  danger:     'border-l-[#F87171] bg-[#F87171]/10',
  inflow:     'border-l-[#2DD4BF] bg-[#2DD4BF]/10',
  outflow:    'border-l-[#475569] bg-[#475569]/10',
  purchases:  'border-l-[#FB923C] bg-[#FB923C]/10',   // laranja
  regulatory: 'border-l-[#E879F9] bg-[#E879F9]/10',   // fúcsia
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
  const [focusedCardId, setFocusedCardId] = useState<DashboardCardId | null>(null)
  const [focusedPanelTab, setFocusedPanelTab] = useState<FocusedPanelTab>('panel')
  const [focusedAiDraft, setFocusedAiDraft] = useState('')
  const [focusedAiMessages, setFocusedAiMessages] = useState<Partial<Record<DashboardCardId, FocusedAiMessage[]>>>({})
  const [focusedAiThinking, setFocusedAiThinking] = useState<Partial<Record<DashboardCardId, boolean>>>({})
  const [focusedScenarios, setFocusedScenarios] = useState<Partial<Record<DashboardCardId, FocusedScenario>>>({})
  const [chatDraft, setChatDraft] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => safeReadChatMessages())
  const [isChatThinking, setIsChatThinking] = useState(false)
  const focusedAiTimers = useRef<number[]>([])

  const viewMode = preferences.viewMode
  const chatOpen = preferences.chatOpen
  const chatWidth = preferences.chatWidth
  const dashboardCards = preferences.cards
  const focusedCard = focusedCardId ? dashboardCards.find((card) => card.id === focusedCardId) ?? null : null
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

  useEffect(() => () => {
    focusedAiTimers.current.forEach((timer) => window.clearTimeout(timer))
    focusedAiTimers.current = []
  }, [])

  useEffect(() => {
    if (!focusedCardId && viewMode !== 'maximized') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (focusedCardId) {
          setFocusedCardId(null)
          return
        }

        updatePreferences({ viewMode: 'default' })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [focusedCardId, updatePreferences, viewMode])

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
    card.height === 'normal' && card.size !== 'wide' && 'lg:min-h-[350px]',
    card.height === 'tall' && 'lg:min-h-[430px]'
  )

  const getDashboardCardTitleConfig = (cardId: DashboardCardId) => {
    const module = INTELLIGENCE_MODULES.find((item) => item.id === cardId)
    const titles: Partial<Record<DashboardCardId, { title: string; icon: typeof Activity }>> = {
      kpis: { title: 'Indicadores executivos', icon: TrendingUp },
      decision: { title: 'Motor de decisão', icon: BrainCircuit },
      operations: { title: 'Centro operacional', icon: Activity },
      corporate: { title: isGrupo ? 'Visão corporativa e ranking' : `Departamentos e ranking — ${companyShort}`, icon: Building2 },
      timeline: { title: 'Eventos e recomendações', icon: Clock },
    }

    return module
      ? { title: module.title, icon: getIconComponent(module.icon), module }
      : { ...(titles[cardId] || { title: cardId, icon: Activity }), module: undefined }
  }

  const renderDashboardCardContent = (card: DashboardCardConfig, isFocused = false) => {
    const module = INTELLIGENCE_MODULES.find((item) => item.id === card.id)
    const scenario = focusedScenarios[card.id]

    return (
      <div className={cn(isFocused && 'space-y-5')}>
        {card.id === 'kpis' && renderKpis(scenario)}
        {card.id === 'decision' && renderDecisionEngine(scenario)}
        {module && renderIntelligenceModule(module, isFocused, scenario)}
        {card.id === 'operations' && renderOperations()}
        {card.id === 'corporate' && renderCorporateAndRanking()}
        {card.id === 'timeline' && renderTimelineAndInsights()}
      </div>
    )
  }

  const getFocusedSignals = (cardId: DashboardCardId, module?: IntelligenceModule) => {
    if (module) return module.metrics.slice(0, 4)

    const findKpi = (label: string) => data.kpis.find((item: any) => item.label === label)
    const kpiSignal = (label: string, tone: AnalyticsTone = 'default') => {
      const kpi = findKpi(label)
      return {
        label,
        value: kpi?.prefix === 'R$ ' ? fmtCompact(kpi.value) : fmtNumber(kpi?.value ?? 0),
        tone,
      }
    }

    const delayedPurchases = data.operations.compras?.items.find((item: any) => item.name === 'Atrasadas')?.value ?? 0
    const lowStock = data.operations.estoque?.items.find((item: any) => item.name === 'Abaixo do mínimo')?.value ?? 0
    const fiscalPending = data.operations.fiscal?.items.find((item: any) => item.name === 'NF-e pendentes')?.value ?? 0

    const signals: Record<string, Array<{ label: string; value: string; tone?: AnalyticsTone }>> = {
      kpis: [
        kpiSignal('Receita', 'brand'),
        kpiSignal('Lucro Líquido', 'success'),
        kpiSignal('Pedidos', 'info'),
        kpiSignal('Alertas', 'warning'),
      ],
      decision: [
        { label: 'Saúde consolidada', value: `${overallHealth}%`, tone: overallHealth >= 80 ? 'success' : overallHealth >= 70 ? 'warning' : 'danger' },
        { label: 'Área crítica', value: data.health.reduce((lowest: any, item: any) => item.value < lowest.value ? item : lowest, data.health[0])?.name ?? 'Operação', tone: 'warning' },
        { label: 'Ruptura prevista', value: '3 dias', tone: 'danger' },
        { label: 'Resposta', value: 'Reposição assistida', tone: 'info' },
      ],
      operations: [
        { label: 'Abaixo do mínimo', value: fmtNumber(lowStock as number), tone: 'danger' },
        { label: 'Compras atrasadas', value: fmtNumber(delayedPurchases as number), tone: 'warning' },
        { label: 'NF-e pendentes', value: fmtNumber(fiscalPending as number), tone: 'warning' },
        { label: 'Saldo previsto', value: data.operations.financeiro?.items[2]?.value as string, tone: 'success' },
      ],
      corporate: [
        { label: 'Receita grupo', value: kpiSignal('Receita').value, tone: 'brand' },
        { label: 'Unidades', value: fmtNumber(data.corporate.length), tone: 'info' },
        { label: 'Melhor margem', value: `${Math.max(...data.corporate.map((item: any) => item.margem)).toFixed(1).replace('.', ',')}%`, tone: 'success' },
        { label: 'Menor saúde', value: `${Math.min(...data.corporate.map((item: any) => item.health))}%`, tone: 'warning' },
      ],
      timeline: [
        { label: 'Eventos recentes', value: fmtNumber(data.timeline.length), tone: 'info' },
        { label: 'Recomendações', value: fmtNumber(data.ai.length), tone: 'brand' },
        { label: 'Risco alto', value: fmtNumber(data.ai.filter((item: any) => item.urgency === 'high').length), tone: 'danger' },
        { label: 'Próxima ação', value: data.ai[0]?.action ?? 'Analisar', tone: 'warning' },
      ],
    }

    return signals[cardId] ?? [
      { label: 'Índice', value: `${overallHealth}%`, tone: 'success' },
      { label: 'Período', value: PERIODS.find((period) => period.id === periodId)?.name ?? periodId, tone: 'default' },
      { label: 'Unidade', value: companyShort, tone: 'brand' },
      { label: 'Ação', value: 'Acompanhar', tone: 'info' },
    ]
  }

  const getFocusedDecisionLevels = (cardId: DashboardCardId, module?: IntelligenceModule): Array<[string, string]> => {
    if (module) return module.decisionLevels

    const levels: Record<string, Array<[string, string]>> = {
      kpis: [
        ['Índice', `Receita de ${kpiValue('Receita')} e lucro líquido de ${kpiValue('Lucro Líquido')} no período.`],
        ['Predição', 'Se a curva atual continuar, pedidos e caixa devem exigir atenção conjunta nos próximos dias.'],
        ['Decisão', 'Usar o painel para priorizar alertas de estoque, contas a receber e metas de unidade.'],
      ],
      decision: [
        ['Índice', `Saúde operacional consolidada em ${overallHealth}%, com leitura cruzada entre financeiro, estoque, compras e fiscal.`],
        ['Predição', 'Ruptura e atrasos de fornecedor tendem a pressionar margem caso não haja reposição e negociação ativa.'],
        ['Decisão', 'Ativar plano de reposição dos SKUs críticos e revisar recebíveis de maior impacto.'],
      ],
      operations: [
        ['Índice', 'Operação compara estoque, compras, financeiro, fiscal, logística e atendimento no mesmo quadro.'],
        ['Predição', 'Atrasos em compras e pendências fiscais podem criar gargalo na expedição e no faturamento.'],
        ['Decisão', 'Tratar primeiro itens abaixo do mínimo, compras atrasadas e notas fiscais pendentes.'],
      ],
      corporate: [
        ['Índice', 'Ranking mostra dispersão entre unidades, margem e saúde por operação.'],
        ['Predição', 'Unidades com margem menor e saúde abaixo da média tendem a perder eficiência no ciclo seguinte.'],
        ['Decisão', 'Comparar top performers com unidades críticas e replicar mix, metas e política de estoque.'],
      ],
      timeline: [
        ['Índice', 'Eventos recentes e recomendações formam a fila temporal de atenção do gestor.'],
        ['Predição', 'Eventos de alto risco devem virar ação antes de aparecerem como perda operacional nos KPIs.'],
        ['Decisão', 'Converter recomendações críticas em tarefas por responsável e acompanhar retorno.'],
      ],
    }

    return levels[cardId] ?? levels.decision
  }

  const kpiValue = (label: string) => {
    const item = data.kpis.find((kpi: any) => kpi.label === label)
    if (!item) return '0'
    return item.prefix === 'R$ ' ? fmtCompact(item.value) : fmtNumber(item.value)
  }

  const formatScenarioMetricValue = (label: string, value: string, scenario: FocusedScenario) => {
    const normalized = value.replace(/\./g, '').replace(',', '.')
    const numeric = Number.parseFloat(normalized.replace(/[^\d.-]/g, ''))
    if (!Number.isFinite(numeric)) return value

    const lowerValue = `${label} ${value}`.toLowerCase()
    const isCurrency = value.includes('R$')
    const isPercent = value.includes('%')
    const isDays = lowerValue.includes('dia')
    const shouldReduce = isDays || /risco|ruptura|atras|churn|inadimpl|retrabalho|pend|multa|juros/i.test(lowerValue)
    const multiplier = shouldReduce ? Math.max(0.62, 2 - scenario.lift) : scenario.lift
    const nextValue = numeric * multiplier

    if (isCurrency) return fmtCompact(Math.round(nextValue))
    if (isPercent) return `${nextValue.toFixed(1).replace('.', ',')}%`
    if (isDays) return `${Math.max(1, Math.round(nextValue))} dias`
    if (Number.isInteger(numeric)) return fmtNumber(Math.max(0, Math.round(nextValue)))
    return nextValue.toFixed(1).replace('.', ',')
  }

  const scenarioToneForMetric = (tone: AnalyticsTone | undefined, scenario: FocusedScenario): AnalyticsTone | undefined => {
    if (scenario.mode === 'stock' || scenario.mode === 'transfer') return tone === 'danger' ? 'warning' : tone === 'warning' ? 'success' : tone
    if (scenario.mode === 'cash') return tone === 'danger' ? 'warning' : tone
    return tone
  }

  const parseMetricNumber = (value: string) => {
    const normalized = value
      .replace(/R\$\s?/g, '')
      .replace(/M/gi, '000000')
      .replace(/K/gi, '000')
      .replace(/x/gi, '')
      .replace(/\./g, '')
      .replace(',', '.')
      .replace(/[^\d.-]/g, '')
    const parsed = Number.parseFloat(normalized)
    return Number.isFinite(parsed) ? parsed : 0
  }

  const projectChartPoints = (points: Array<Record<string, number | string>>, lift: number) =>
    points.map((point, index) => {
      const value = typeof point.value === 'number' ? point.value : Number(point.value) || 0
      const progress = points.length > 1 ? (index + 1) / points.length : 1
      const projected = Math.round(value * (1 + ((lift - 1) * progress)))

      return {
        ...point,
        baseline: value,
        value: projected,
      }
    })

  const getModuleMetricChartData = (module: IntelligenceModule) =>
    module.metrics.map((metric) => ({
      name: metric.label.length > 11 ? `${metric.label.slice(0, 10)}.` : metric.label,
      value: Math.max(1, Math.round(parseMetricNumber(metric.value))),
    }))

  const getScenarioChartSource = (card: DashboardCardConfig, module?: IntelligenceModule) => {
    if (module?.chartData?.length) return module.chartData
    if (card.id === 'decision') return chartSeries
    if (card.id === 'kpis') {
      return data.kpis.slice(0, 7).map((kpi: any) => ({
        name: kpi.label.replace('Contas a ', '').replace('Lucro Líquido', 'Lucro'),
        value: kpi.prefix === 'R$ ' ? Math.round(kpi.value / 1000) : kpi.value,
      }))
    }
    if (module?.metrics?.length) {
      return getModuleMetricChartData(module)
    }

    return chartSeries
  }

  const getFocusedContextLines = (card: DashboardCardConfig, module?: IntelligenceModule) => {
    if (module) {
      return [
        `Módulo: ${module.title}`,
        `Métricas: ${module.metrics.map((metric) => `${metric.label} ${metric.value}`).join(' · ')}`,
        module.chart === 'none' ? 'Gráfico: sem série temporal' : `Gráfico: ${module.chartData.length} pontos mockados`,
      ]
    }

    const contexts: Record<string, string[]> = {
      kpis: [`Receita: ${kpiValue('Receita')}`, `Lucro líquido: ${kpiValue('Lucro Líquido')}`, `Pedidos: ${kpiValue('Pedidos')}`],
      decision: [`Saúde consolidada: ${overallHealth}%`, `Área mais sensível: ${data.health.reduce((lowest: any, item: any) => item.value < lowest.value ? item : lowest, data.health[0])?.name ?? 'Operação'}`],
      operations: ['Estoque, compras, financeiro, fiscal, logística e atendimento cruzados no mesmo quadro.'],
      corporate: [`Unidades analisadas: ${data.corporate.length}`, `Receita consolidada: ${kpiValue('Receita')}`],
      timeline: [`Eventos recentes: ${data.timeline.length}`, `Recomendações ativas: ${data.ai.length}`],
    }

    return contexts[card.id] ?? [`Card: ${getDashboardCardTitleConfig(card.id).title}`, `Período: ${PERIODS.find((period) => period.id === periodId)?.name ?? periodId}`]
  }

  const getFocusedChatSuggestions = (card: DashboardCardConfig, module?: IntelligenceModule) => {
    const moduleSuggestions: Partial<Record<DashboardCardId, string[]>> = {
      commercial: [
        'Se eu transferir o produto de menor giro para a cidade com melhor venda, qual o impacto na receita?',
        'Qual vendedor ou unidade está puxando a conversão para baixo?',
        'Projete a venda se aumentarmos disponibilidade dos SKUs líderes.',
      ],
      stock: [
        'Qual SKU entra em ruptura primeiro e como a transferência muda a cobertura?',
        'Simule mover estoque parado para a unidade com maior giro.',
        'Quais produtos vencem antes de girar no ritmo atual?',
      ],
      products: [
        'Qual produto deve receber reposicionamento de preço?',
        'Simule reduzir desconto em itens com margem baixa.',
        'Quais SKUs têm venda baixa mas margem boa?',
      ],
      services: [
        'Qual serviço está gerando retrabalho e reduzindo produtividade?',
        'Projete o impacto de reduzir o tempo médio de execução.',
        'Qual mecânico/equipe deve receber prioridade operacional?',
      ],
      customer: [
        'Quais clientes têm maior risco de churn?',
        'Simule recuperar clientes inativos com oferta de recompra.',
        'Qual segmento deve receber ação VIP primeiro?',
      ],
      fleet: [
        'Quais veículos devem retornar por quilometragem nos próximos dias?',
        'Simule antecipar manutenção de veículos em risco.',
        'Qual frota tem maior potencial de recompra?',
      ],
      finance: [
        'O que acontece se anteciparmos recebíveis desta semana?',
        'Como o caixa muda se compras atrasarem 5 dias?',
        'Qual conta pesa mais na margem do período?',
      ],
      purchases: [
        'Qual fornecedor aumenta mais o risco de ruptura?',
        'Simule trocar compra atrasada por fornecedor mais rápido.',
        'Qual pedido deve ser aprovado primeiro pelo impacto no estoque?',
      ],
      employees: [
        'Qual função está com maior gargalo de produtividade?',
        'Projete a meta se redistribuirmos equipe entre unidades.',
        'Quem precisa de acompanhamento por absenteísmo ou performance?',
      ],
      logistics: [
        'Qual rota tem maior atraso e custo por entrega?',
        'Simule priorizar expedição das unidades com maior venda.',
        'Onde o recebimento está travando a operação?',
      ],
      geographic: [
        'Qual cidade tem demanda reprimida para este mix?',
        'Simule mover estoque de uma cidade fraca para uma cidade forte.',
        'Onde abrir campanha local primeiro?',
      ],
      marketing: [
        'Qual campanha tem melhor ROAS e recompra?',
        'Simule deslocar verba para a origem com maior conversão.',
        'Qual público deve receber campanha de retenção?',
      ],
      predictive: [
        'Qual previsão cruzada exige ação hoje?',
        'Simule reduzir ruptura e mostre impacto em recompra.',
        'Qual variável mais explica churn ou atraso?',
      ],
      prescriptive: [
        'Qual ação tem maior impacto com menor esforço?',
        'Monte uma ordem de execução para a operação de hoje.',
        'Simule executar a recomendação principal agora.',
      ],
      regulatory: [
        'Qual risco fiscal precisa ser tratado primeiro?',
        'Simule regularizar pendências e mostre impacto no score.',
        'O que muda se uma nota crítica atrasar baixa?',
      ],
      strategic: [
        'Qual decisão estratégica muda mais o EBITDA?',
        'Simule redistribuir estoque e equipe entre unidades.',
        'Quais unidades merecem investimento prioritário?',
      ],
    }

    if (module && moduleSuggestions[module.id]) return moduleSuggestions[module.id] ?? []

    if (card.id === 'kpis') {
      return [
        'Qual indicador está puxando o resultado para baixo?',
        'Simule antecipar recebíveis e reduzir ruptura no mesmo período.',
        'Projete receita e margem no cenário mais provável.',
      ]
    }

    return [
      'Analise este card e mostre o principal risco.',
      'Crie uma projeção para os próximos pontos do gráfico.',
      'Qual ação teria maior impacto operacional agora?',
    ]
  }

  const getModuleScenarioResponse = (
    cardId: DashboardCardId,
    prompt: string,
    mode: FocusedScenario['mode'],
    title: string,
  ) => {
    const promptContext = prompt.length > 120 ? `${prompt.slice(0, 117)}...` : prompt
    const lowerPrompt = prompt.toLowerCase()
    const asksTransfer = /mover|transfer|cidade|unidade|remanejar|realocar/.test(lowerPrompt)
    const asksCause = /por que|porque|explica|causa|puxando|variável|variavel/.test(lowerPrompt)
    const asksPriority = /primeiro|prioridade|maior impacto|qual ação|qual acao|ordem/.test(lowerPrompt)
    const transferText = 'A curva projetada melhora porque o estoque sai de uma praça com baixo giro e passa para uma unidade com maior velocidade de venda.'
    const moduleResponses: Partial<Record<DashboardCardId, { summary: string; action: string }>> = {
      commercial: {
        summary: asksTransfer
          ? `${transferText} No comercial, isso aparece como ganho de receita sem mexer no desconto, porque a venda melhora por disponibilidade e praça correta.`
          : asksCause
            ? 'O que mais pesa aqui é conversão com disponibilidade. Se o produto existe na loja errada, o vendedor perde a venda mesmo com demanda ativa em outra unidade.'
            : 'Projetei a venda considerando melhor disponibilidade dos SKUs de giro. A barra sobe mais no fim da série porque o efeito comercial aparece depois que o estoque chega ao ponto de venda.',
        action: asksPriority ? 'Eu começaria pela unidade com maior conversão e menor cobertura do SKU líder.' : 'Validar disponibilidade por unidade, preservar margem e direcionar o vendedor para os SKUs de maior giro.',
      },
      stock: {
        summary: asksTransfer
          ? `${transferText} No estoque, a cobertura da unidade destino melhora e o saldo parado perde peso sem precisar comprar mais.`
          : /validade|vence|venc/.test(lowerPrompt)
            ? 'O risco principal não é só quantidade: é validade contra giro. A simulação reduz o estoque parado e melhora a chance de vender antes do lote envelhecer.'
            : 'O gargalo está na cobertura dos itens críticos. A projeção sobe quando a IA reduz a ruptura antes do próximo pico de demanda.',
        action: 'Executar transferência por lote, validade e custo logístico, depois revisar ponto mínimo do SKU.',
      },
      products: {
        summary: /preço|preco|margem|desconto/.test(lowerPrompt)
          ? 'A simulação mexe no preço com cuidado: se o produto já tem giro, desconto só corrói margem. Se tem baixo giro, a IA aceita desconto menor e remanejamento antes de baixar preço.'
          : asksTransfer
            ? 'Para produto, a transferência faz sentido quando o SKU tem baixa saída na origem e venda recorrente no destino. O gráfico sobe porque o estoque vira venda, não promoção.'
            : 'O mix está carregando produto de baixo giro junto com itens bons. A leitura sugere proteger margem dos SKUs fortes e destravar os parados por praça.',
        action: 'Comparar preço de compra, preço de venda, margem e giro antes de aplicar promoção ou remanejamento.',
      },
      services: {
        summary: /retrabalho|tempo|produtividade|mecânico|mecanico/.test(lowerPrompt)
          ? 'Aqui o ganho vem de reduzir retrabalho e tempo médio. A curva melhora porque a agenda absorve mais serviços sem aumentar equipe.'
          : 'A IA leu o serviço como gargalo operacional: se organizar agenda e checklist, o efeito aparece em produtividade antes de aparecer em faturamento.',
        action: 'Priorizar equipe/serviço com maior retrabalho e redistribuir agenda nos horários de pico.',
      },
      customer: {
        summary: /churn|risco|inativo|perdido|recompra|vip/.test(lowerPrompt)
          ? 'A resposta está na frequência de compra. Cliente que reduziu intervalo e ticket deve entrar em ação antes de virar perdido; VIP não precisa de desconto genérico, precisa de oferta compatível com histórico.'
          : 'A simulação melhora quando a carteira em risco recebe ação de recompra segmentada por LTV, em vez de campanha ampla.',
        action: 'Acionar clientes em risco com oferta compatível ao histórico e preservar atendimento VIP.',
      },
      fleet: {
        summary: /km|quilometragem|veículo|veiculo|troca|manutenção|manutencao/.test(lowerPrompt)
          ? 'A IA está antecipando demanda por quilometragem e dias desde a última troca. A curva sobe porque a venda é puxada antes do cliente atrasar manutenção.'
          : 'Para frota, o melhor sinal é ciclo de manutenção. Quando ele é antecipado, a recompra fica previsível e o estoque pode ser reservado.',
        action: 'Abrir fila de contato para veículos próximos do ciclo de manutenção e reservar SKU compatível.',
      },
      finance: {
        summary: mode === 'cash'
          ? 'O caixa melhora no curto prazo, mas não é “dinheiro grátis”: depende de baixa real dos títulos, custo de antecipação e vencimentos próximos.'
          : /inadimpl|juros|multa|desconto|vencimento/.test(lowerPrompt)
            ? 'A IA está olhando o líquido, não só o valor bruto. Juros, multa e desconto mudam a ordem de prioridade das transações.'
            : `A simulação financeira de ${title} desloca pressão de caixa e mostra ganho moderado no fim da série.`,
        action: 'Separar títulos por vencimento, valor líquido, juros e desconto antes de aprovar antecipação.',
      },
      purchases: {
        summary: /fornecedor|atras|lead|pedido|compra/.test(lowerPrompt)
          ? 'O fornecedor mais barato não é necessariamente o melhor aqui. A IA está pesando atraso, lead time e risco de ruptura na venda futura.'
          : 'A compra muda o gráfico quando resolve SKU crítico. Aprovar pedido sem olhar impacto no estoque só melhora o financeiro no papel.',
        action: 'Priorizar pedido pelo SKU crítico, lead time e score do fornecedor, não apenas pelo valor da compra.',
      },
      employees: {
        summary: /equipe|funcion|absente|meta|produtividade|escala/.test(lowerPrompt)
          ? 'A simulação melhora quando a equipe sai de uma distribuição uniforme e passa a acompanhar gargalo real: meta, fila, absenteísmo e função.'
          : 'O módulo de pessoas lê capacidade operacional. A curva muda quando redistribuição reduz o gargalo que trava venda, estoque ou atendimento.',
        action: 'Cruzar produtividade, absenteísmo e meta por função antes de mover escala.',
      },
      logistics: {
        summary: /rota|entrega|expedi|receb|atras|custo/.test(lowerPrompt)
          ? 'A IA não está escolhendo rota por distância apenas. Ela cruza SLA, valor embarcado, custo por entrega e impacto no estoque da unidade destino.'
          : 'A curva logística melhora quando recebimento e expedição seguem a venda esperada, não só a ordem de chegada.',
        action: 'Reordenar rotas por SLA, valor embarcado e impacto de estoque no destino.',
      },
      geographic: {
        summary: asksTransfer
          ? `${transferText} O mapa favorece a cidade destino porque ela combina demanda maior com melhor potencial local.`
          : 'A leitura geográfica mostra onde existe demanda reprimida. O gráfico muda quando a IA cruza cidade, mix, potencial e cobertura.',
        action: 'Validar potencial por região, estoque disponível e custo de transferência antes de executar.',
      },
      marketing: {
        summary: /campanha|roas|cac|roi|verba|lead|retenção|retencao/.test(lowerPrompt)
          ? 'A IA desloca verba para a origem com maior conversão incremental. ROAS alto sozinho não basta se o público não recompra.'
          : 'A projeção de marketing melhora quando campanha deixa de mirar volume e passa a mirar recompra, margem e origem de cliente.',
        action: 'Redistribuir verba por origem, CAC, ROAS e ticket esperado, com controle diário de conversão.',
      },
      predictive: {
        summary: /ruptura|recompra|atras|churn|variável|variavel/.test(lowerPrompt)
          ? 'Neste cenário, a variável mais sensível é a que aparece antes no efeito cascata. Se ruptura sobe, recompra cai; se compra atrasa, ruptura antecipa; se cliente não recompra, churn cresce.'
          : 'A IA projetou o indicador mais provável a partir das relações entre estoque, venda, cliente e compra. O gráfico muda porque a variável dominante foi ajustada.',
        action: asksPriority ? 'Atacar primeiro a variável que dispara o efeito cascata, não a que aparece por último no painel.' : 'Tratar a causa mais sensível antes de abrir novas ações paralelas.',
      },
      prescriptive: {
        summary: asksPriority
          ? 'A melhor ação é a que combina impacto alto, execução rápida e baixa dependência externa. A IA evita recomendar algo grande que não pode ser executado hoje.'
          : 'A prescrição recalcula o gráfico como se a ação escolhida fosse executada, priorizando impacto real em vez de apenas previsão.',
        action: 'Transformar a recomendação em tarefa operacional com responsável, prazo e métrica de retorno.',
      },
      regulatory: {
        summary: /fiscal|nota|nfe|nf-e|tribut|compliance|rejei|baixa/.test(lowerPrompt)
          ? 'A IA prioriza a pendência que bloqueia faturamento ou aumenta risco fiscal. Nem toda rejeição tem o mesmo impacto operacional.'
          : 'A inteligência regulatória reduz risco quando pendências críticas saem da fila antes de virarem atraso de faturamento.',
        action: 'Priorizar eventos por impacto fiscal, prazo legal e dependência de nota ou baixa.',
      },
      strategic: {
        summary: /ebitda|expans|capital|invest|estratég|estrateg/.test(lowerPrompt)
          ? 'A decisão estratégica só melhora o gráfico quando preserva caixa, margem e capacidade operacional ao mesmo tempo. Crescer sem cobertura de estoque vira pressão, não expansão.'
          : 'A visão estratégica mostra o efeito combinado da decisão em EBITDA, estoque, pessoas e caixa.',
        action: 'Comparar cenário com capacidade operacional e aprovar apenas se margem e caixa permanecerem saudáveis.',
      },
    }

    return moduleResponses[cardId] ?? {
      summary: `Analisei "${promptContext}" usando o contexto de ${title}. A simulação altera a trajetória principal sem inserir blocos extras no card.`,
      action: 'Comparar o novo comportamento do gráfico com os indicadores laterais antes de executar.',
    }
  }

  const buildFocusedScenario = (card: DashboardCardConfig, prompt: string): FocusedScenario => {
    const titleConfig = getDashboardCardTitleConfig(card.id)
    const module = titleConfig.module
    const lowerPrompt = prompt.toLowerCase()
    const isTransferScenario = /mover|transfer|cidade|unidade|remanejar|realocar/.test(lowerPrompt)
    const isCashScenario = /caixa|receb[ií]vel|pagar|receber|financeiro/.test(lowerPrompt)
    const isStockScenario = /estoque|ruptura|sku|produto|repor|validade/.test(lowerPrompt)
    const isMarginScenario = /margem|pre[cç]o|desconto|lucro/.test(lowerPrompt)
    const mode: FocusedScenario['mode'] = isTransferScenario
      ? 'transfer'
      : isStockScenario
        ? 'stock'
        : isCashScenario
          ? 'cash'
          : isMarginScenario
            ? 'margin'
            : 'forecast'
    const lift = isTransferScenario
      ? 1.16
      : isStockScenario
        ? 1.11
        : isCashScenario
          ? 1.08
          : isMarginScenario
            ? 1.06
            : 1.09
    const impactLabel = isTransferScenario
      ? 'Ganho por remanejamento'
      : isStockScenario
        ? 'Risco reduzido'
        : isCashScenario
          ? 'Caixa projetado'
          : isMarginScenario
            ? 'Margem estimada'
            : 'Variação prevista'
    const projectedChartData = projectChartPoints(getScenarioChartSource(card, module), lift)
    const moduleAnswer = getModuleScenarioResponse(card.id, prompt, mode, titleConfig.title)

    return {
      id: `${card.id}-${Date.now()}`,
      moduleId: card.id,
      prompt,
      summary: moduleAnswer.summary,
      action: moduleAnswer.action,
      confidence: isTransferScenario ? 'Alta para simulação operacional' : 'Média em mock local',
      mode,
      lift,
      metrics: [
        { label: impactLabel, value: `+${((lift - 1) * 100).toFixed(1).replace('.', ',')}%`, tone: isTransferScenario || isStockScenario ? 'success' : 'info' },
        { label: 'Horizonte', value: 'Próximos pontos', tone: 'brand' },
        { label: 'Contexto usado', value: module ? module.shortTitle : titleConfig.title, tone: 'default' },
        { label: 'Confiança', value: isTransferScenario ? 'Alta' : 'Média', tone: isTransferScenario ? 'success' : 'warning' },
      ],
      chartData: projectedChartData,
    }
  }

  const buildFocusedAssistantReply = (scenario: FocusedScenario) => {
    const chartHint = scenario.chartData?.length
      ? 'Recalculei o gráfico do card com esse cenário. A linha tracejada fica como referência do comportamento anterior.'
      : 'Recalculei os indicadores do card com esse cenário.'

    if (scenario.mode === 'transfer') {
      return `${scenario.summary}\n\nEu não faria essa transferência automaticamente. Primeiro eu conferiria saldo por lote, validade, custo logístico e se a unidade destino realmente mantém giro acima da origem.\n\n${chartHint}`
    }

    if (scenario.mode === 'cash') {
      return `${scenario.summary}\n\nO próximo passo seria separar os títulos por vencimento e valor líquido. Se a antecipação consumir margem demais, o ganho de caixa pode mascarar perda financeira.\n\n${chartHint}`
    }

    if (scenario.mode === 'stock') {
      return `${scenario.summary}\n\nEu atacaria primeiro os SKUs que combinam classe A, baixa cobertura e venda recorrente. Produto parado ou perto do vencimento entra em outra fila, porque o objetivo ali é recuperar valor antes de perder margem.\n\n${chartHint}`
    }

    if (scenario.mode === 'margin') {
      return `${scenario.summary}\n\nAntes de mexer em preço, eu compararia preço de compra, preço de venda, margem mínima e giro. Se o giro já está bom, desconto pode piorar o resultado mesmo aumentando volume.\n\n${chartHint}`
    }

    return `${scenario.summary}\n\nEu começaria por essa ação: ${scenario.action}\n\n${chartHint}`
  }

  const runFocusedAiPrompt = (card: DashboardCardConfig, prompt: string) => {
    const nextPrompt = prompt.trim()
    if (!nextPrompt || focusedAiThinking[card.id]) return

    const userMessage: FocusedAiMessage = { id: `focused-user-${Date.now()}`, role: 'user', text: nextPrompt }

    setFocusedAiMessages((current) => ({
      ...current,
      [card.id]: [...(current[card.id] ?? []), userMessage],
    }))
    setFocusedAiDraft('')
    setFocusedPanelTab('chat')
    setFocusedAiThinking((current) => ({ ...current, [card.id]: true }))

    const timer = window.setTimeout(() => {
      const scenario = buildFocusedScenario(card, nextPrompt)
      const assistantMessage: FocusedAiMessage = {
        id: `focused-ai-${Date.now()}`,
        role: 'assistant',
        text: buildFocusedAssistantReply(scenario),
      }

      setFocusedScenarios((current) => ({ ...current, [card.id]: scenario }))
      setFocusedAiMessages((current) => ({
        ...current,
        [card.id]: [...(current[card.id] ?? []), assistantMessage],
      }))
      setFocusedAiThinking((current) => ({ ...current, [card.id]: false }))
    }, 850)

    focusedAiTimers.current.push(timer)
  }

  const renderFocusedAiChat = (card: DashboardCardConfig, module?: IntelligenceModule) => {
    const messages = focusedAiMessages[card.id] ?? []
    const suggestions = getFocusedChatSuggestions(card, module)
    const contextLines = getFocusedContextLines(card, module)
    const isFocusedThinking = Boolean(focusedAiThinking[card.id])

    return (
      <div className="flex min-h-[520px] flex-col gap-4">
        <div className="rounded-xl border border-border/35 bg-background/55 p-3">
          <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Contexto enviado para a IA</div>
          <div className="space-y-1">
            {contextLines.map((line) => (
              <p key={line} className="text-xs leading-relaxed text-muted-foreground">{line}</p>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              type="button"
              variant="outline"
              size="sm"
              className="h-auto justify-start rounded-lg px-3 py-2 text-left text-xs leading-relaxed"
              onClick={() => runFocusedAiPrompt(card, suggestion)}
              disabled={isFocusedThinking}
            >
              {suggestion}
            </Button>
          ))}
        </div>

        <ScrollArea className="min-h-[180px] flex-1 rounded-xl border border-border/25 bg-background/25 p-3">
          <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-[#D6B75A]/20 bg-[#D6B75A]/5 p-4 text-sm leading-relaxed text-muted-foreground">
              Pergunte sobre causa, previsão ou cenário. Quando a pergunta gerar uma simulação, o gráfico do card focado recebe uma linha de predição.
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'rounded-xl border p-3 text-sm leading-relaxed',
                  message.role === 'user'
                    ? 'ml-8 border-[#D6B75A]/25 bg-[#D6B75A]/10 text-foreground'
                    : 'mr-8 whitespace-pre-line border-border/35 bg-background/60 text-muted-foreground'
                )}
              >
                {message.text}
              </div>
            ))
          )}
          {isFocusedThinking && (
            <div className="mr-8 rounded-xl border border-border/35 bg-background/60 p-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4 text-[#D6B75A]" />
                <span>Lub AI analisando contexto, gráfico e dados relacionados</span>
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D6B75A] [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D6B75A] [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D6B75A]" />
                </span>
              </div>
            </div>
          )}
          </div>
        </ScrollArea>

        <div className="relative shrink-0">
          <Textarea
            value={focusedAiDraft}
            onChange={(event) => setFocusedAiDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                runFocusedAiPrompt(card, focusedAiDraft)
              }
            }}
            rows={1}
            className="!h-10 !min-h-10 max-h-10 resize-none overflow-hidden bg-background/80 py-2 pl-3 pr-11 text-sm leading-5"
            aria-label="Perguntar para IA sobre o card em foco"
            disabled={isFocusedThinking}
          />
          <Button
            type="button"
            size="icon"
            className="absolute bottom-1.5 right-1.5 h-8 w-8"
            onClick={() => runFocusedAiPrompt(card, focusedAiDraft)}
            disabled={isFocusedThinking || !focusedAiDraft.trim()}
            aria-label="Enviar pergunta contextual"
          >
            <SendHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  const renderFocusedIntelligencePanel = (card: DashboardCardConfig) => {
    const titleConfig = getDashboardCardTitleConfig(card.id)
    const signals = getFocusedSignals(card.id, titleConfig.module)
    const levels = getFocusedDecisionLevels(card.id, titleConfig.module)
    const periodName = PERIODS.find((period) => period.id === periodId)?.name ?? periodId
    const scenario = focusedScenarios[card.id]

    return (
      <Card className="h-full min-h-[360px] overflow-hidden border-border/40 bg-card/85 shadow-sm">
        <ScrollArea className="h-full">
          <div className="space-y-5 p-5">
            <Tabs value={focusedPanelTab} onValueChange={(value) => setFocusedPanelTab(value as FocusedPanelTab)} className="w-full">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Badge variant="outline" className="border-[#D6B75A]/25 bg-[#D6B75A]/10 text-[#D6B75A]">
                    Leitura ampliada
                  </Badge>
                  <div>
                    <h3 className="text-lg font-semibold">Leitura do card</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {companyShort} · {periodName}
                    </p>
                  </div>
                </div>

                <TabsList className="grid h-10 w-full grid-cols-2 rounded-lg bg-background/70 p-1">
                  <TabsTrigger value="panel" className="rounded-md">Painel</TabsTrigger>
                  <TabsTrigger value="chat" className="rounded-md">Chat</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="panel" className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-3 2xl:grid-cols-2">
                  {signals.map((signal) => (
                    <div key={`${card.id}-${signal.label}`} className={cn('rounded-lg border p-3', toneSurfaceClass(signal.tone))}>
                      <div className="text-[11px] font-semibold uppercase text-muted-foreground">{signal.label}</div>
                      <div className={cn('mt-1 text-lg font-semibold', toneTextClass(signal.tone))}>{signal.value}</div>
                    </div>
                  ))}
                </div>

                <Separator />

                <div>
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#D6B75A]">
                    <BrainCircuit className="h-4 w-4" />
                    Índice, predição e decisão
                  </div>
                  {renderDecisionLevels(levels, false, true)}
                </div>

                <div className="rounded-xl border border-[#60A5FA]/20 bg-[#60A5FA]/5 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#60A5FA]">
                    <Sparkles className="h-4 w-4" />
                    Ação recomendada
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {scenario?.action ?? 'Abra este foco durante uma reunião operacional para tomar decisão sobre o módulo sem perder o contexto do ERP completo.'}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="chat" className="mt-5">
                {renderFocusedAiChat(card, titleConfig.module)}
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </Card>
    )
  }

  const renderFocusedCard = () => {
    if (!focusedCard) return null

    const titleConfig = getDashboardCardTitleConfig(focusedCard.id)
    const TitleIcon = titleConfig.icon

    return (
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_minmax(360px,42vh)] gap-4 xl:grid-cols-[minmax(0,1fr)_390px] xl:grid-rows-1 2xl:grid-cols-[minmax(0,1fr)_420px]">
        <ScrollArea className="h-full min-w-0 rounded-xl pr-1">
          <Card className="min-h-full overflow-hidden border-border/40 bg-card/85 shadow-sm">
            <div className="flex flex-col gap-3 border-b border-border/40 p-4 md:flex-row md:items-center md:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D6B75A]/10 text-[#D6B75A]">
                  <TitleIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold uppercase text-muted-foreground">Modo foco</div>
                  <h2 className="truncate text-lg font-semibold">{titleConfig.title}</h2>
                </div>
              </div>

              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-9 w-9"
                      onClick={() => setFocusedCardId(null)}
                      aria-label="Voltar ao dashboard"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Voltar ao dashboard</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>

            <div className="p-4 md:p-5">
              {renderDashboardCardContent(focusedCard, true)}
            </div>
          </Card>
        </ScrollArea>

        <aside className="min-h-0">{renderFocusedIntelligencePanel(focusedCard)}</aside>
      </div>
    )
  }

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
                        className="h-9 w-9"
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
    const titleConfig = getDashboardCardTitleConfig(card.id)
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
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted/60 text-muted-foreground">
                <TitleIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">{titleConfig.title}</h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <TooltipProvider delayDuration={150}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        setFocusedCardId(card.id)
                        setFocusedPanelTab('panel')
                      }}
                      aria-label={`Destacar ${titleConfig.title}`}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Destacar</TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {canEditDashboard && isEditingLayout && (
                <>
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
                </>
              )}
            </div>
          </div>

          <div className="p-4 md:p-5">
            {renderDashboardCardContent(card)}
          </div>
        </Card>
      </section>
    )
  }

  const renderKpis = (scenario?: FocusedScenario) => (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {data.kpis.map((k: any, i: number) => {
        const isAlert = k.label === 'Alertas' || k.label === 'Contas a Pagar'
        const isPositiveTrend = k.trend > 0
        const trendColor = isAlert
          ? (isPositiveTrend ? toneTextClass('danger') : k.trend < 0 ? toneTextClass('success') : 'text-muted-foreground')
          : (isPositiveTrend ? toneTextClass('success') : k.trend < 0 ? toneTextClass('danger') : 'text-muted-foreground')
        const projectedValue = scenario
          ? Math.round(k.value * ((isAlert || k.label === 'Contas a Pagar') ? Math.max(0.72, 2 - scenario.lift) : scenario.lift))
          : k.value
        const displayVal = k.prefix === 'R$ ' ? fmtCompact(projectedValue) : fmtNumber(projectedValue)
        const trendStr = isPositiveTrend ? '+' + fmtPercent(k.trend) : fmtPercent(k.trend)

        return (
          <div key={`${k.label}-${i}`} className={cn('min-h-[92px] rounded-lg border border-border/35 bg-background/55 p-3.5 transition-colors', scenario && 'border-[#60A5FA]/20 bg-[#60A5FA]/5')}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-muted-foreground">{k.label}</span>
              <div className={cn('flex shrink-0 items-center gap-1 text-xs font-semibold', trendColor)}>
                {getIcon(k.icon)}
                {trendStr}
              </div>
            </div>
            <div className="truncate text-xl font-bold tracking-tight">{displayVal}</div>
          </div>
        )
      })}
    </div>
  )

  const renderDecisionEngine = (scenario?: FocusedScenario) => {
    const decisionChartConfig = scenario
      ? ({
          ...chartConfig,
          baseline: {
            label: 'Antes',
            color: ANALYTICS_COLORS.outflow,
          },
        } satisfies ChartConfig)
      : chartConfig
    const decisionChartSeries = scenario?.chartData ?? chartSeries

    return (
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
                className="h-8 text-xs"
              >
                {metric.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="h-[280px] w-full">
          <ChartContainer config={decisionChartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              {scenario ? (
                <ComposedChart data={decisionChartSeries} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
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
                  <Line type="monotone" dataKey="baseline" stroke={ANALYTICS_COLORS.outflow} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
                </ComposedChart>
              ) : (
                <BarChart data={decisionChartSeries} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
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
              )}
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
  }

  const renderDecisionLevels = (levels: Array<[string, string]>, isFocused = false, compact = false) => (
    <div className={cn('grid grid-cols-1 gap-2', isFocused ? 'lg:grid-cols-3' : !compact && 'sm:grid-cols-2')}>
      {levels.map(([label, text]) => (
        <div key={label} className={cn('rounded-lg border border-border/35 bg-background/55 p-3', isFocused && 'p-4')}>
          <div className="text-[11px] font-semibold uppercase text-muted-foreground">{label}</div>
          <p className={cn('mt-1 leading-relaxed', isFocused ? 'text-sm' : 'text-xs')}>{text}</p>
        </div>
      ))}
    </div>
  )

  const renderModuleChart = (module: IntelligenceModule, isFocused = false, scenario?: FocusedScenario) => {
    const hasProjection = Boolean(scenario?.chartData?.length)
    const hasNativeChart = module.chart !== 'none' && module.chartData.length > 0
    const fallbackChartData = getModuleMetricChartData(module)

    const commonAxis = {
      tickLine: false,
      axisLine: false,
      tick: { fill: 'hsl(var(--muted-foreground))', fontSize: 11 },
    }
    const moduleColor = MODULE_CHART_COLORS[module.id] ?? ANALYTICS_COLORS.info
    const moduleChartConfig = {
      ...chartConfigFor(moduleColor),
      baseline: {
        label: 'Antes',
        color: ANALYTICS_COLORS.outflow,
      },
    } satisfies ChartConfig
    const chartData = hasProjection ? scenario?.chartData ?? fallbackChartData : hasNativeChart ? module.chartData : fallbackChartData
    const chartType = hasNativeChart ? module.chart : 'bar'

    return (
      <div className={cn(isFocused ? 'h-[320px]' : 'h-[150px]')}>
        <ChartContainer config={moduleChartConfig} className="h-full w-full">
          <ResponsiveContainer width="100%" height="100%">
            {hasProjection && chartType === 'bar' ? (
              <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill={moduleColor} radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="baseline" stroke={ANALYTICS_COLORS.outflow} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />
              </ComposedChart>
            ) : chartType === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : chartType === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                {hasProjection && <Line type="monotone" dataKey="baseline" stroke={ANALYTICS_COLORS.outflow} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />}
              </AreaChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.35} />
                <XAxis dataKey="name" {...commonAxis} />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="value" stroke={moduleColor} strokeWidth={2} dot={false} />
                {hasProjection && <Line type="monotone" dataKey="baseline" stroke={ANALYTICS_COLORS.outflow} strokeWidth={1.5} strokeDasharray="4 4" dot={false} />}
              </LineChart>
            )}
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    )
  }

  const renderIntelligenceModule = (module: IntelligenceModule, isFocused = false, scenario?: FocusedScenario) => (
    <div className="space-y-4">
      <div className={cn('grid gap-3', isFocused ? 'grid-cols-2 xl:grid-cols-4' : 'grid-cols-2')}>
        {module.metrics.map((metric) => {
          const metricTone = scenario ? scenarioToneForMetric(metric.tone, scenario) : metric.tone
          const metricValue = scenario ? formatScenarioMetricValue(metric.label, metric.value, scenario) : metric.value

          return (
          <div key={`${module.id}-${metric.label}`} className={cn('min-h-[76px] rounded-lg border border-border/35 bg-background/55 p-3 transition-colors', isFocused && 'min-h-[96px] p-4', scenario && 'border-[#60A5FA]/20 bg-[#60A5FA]/5')}>
            <div className="truncate text-xs text-muted-foreground">{metric.label}</div>
            <div
              className={cn(
                'mt-1 font-semibold',
                isFocused ? 'text-2xl' : 'text-lg',
                toneTextClass(metricTone)
              )}
            >
              <span className="block truncate">{metricValue}</span>
            </div>
          </div>
          )
        })}
      </div>
      {renderModuleChart(module, isFocused, scenario)}
      {renderDecisionLevels(module.decisionLevels, isFocused)}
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
                className="absolute bottom-1.5 right-1.5 h-8 w-8"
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

      {isEditingLayout && !focusedCard && (
        <div className="shrink-0 rounded-lg border border-[#D6B75A]/25 bg-[#D6B75A]/5 p-3 text-sm text-[#D6B75A]">
          Arraste cards para reorganizar, ajuste P/M/G e alterne altura normal/dupla. O layout fica salvo por usuário nesta fase via localStorage.
        </div>
      )}

      {focusedCard ? (
        renderFocusedCard()
      ) : (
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
      )}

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
