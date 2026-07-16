import { Boxes, Database, Plug, Workflow } from 'lucide-react'

const items = [
  { icon: Workflow, title: 'Dashboard', description: 'Organiza layout e widgets, sem conhecer origem dos dados.' },
  { icon: Boxes, title: 'Widgets', description: 'KPI, linha, barras, pizza e tabela recebem somente props.' },
  { icon: Plug, title: 'Registry', description: 'Tipos de widget são registrados e renderizados sem switch na página.' },
  { icon: Database, title: 'Provider', description: 'MockProvider hoje; API, Supabase ou Sankhya depois.' },
]

function AnalyticsArchitecturePanel() {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      {items.map(({ icon: Icon, title, description }) => (
        <div key={title} className="rounded-2xl border border-border/40 bg-card/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
          <h2 className="mt-3 text-sm font-semibold">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
        </div>
      ))}
    </div>
  )
}

export default AnalyticsArchitecturePanel
