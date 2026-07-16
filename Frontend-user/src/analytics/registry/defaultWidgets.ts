import BarChartWidget from '@/analytics/widgets/BarChartWidget'
import GaugeWidget from '@/analytics/widgets/GaugeWidget'
import HeatmapWidget from '@/analytics/widgets/HeatmapWidget'
import KpiWidget from '@/analytics/widgets/KpiWidget'
import LineChartWidget from '@/analytics/widgets/LineChartWidget'
import PieChartWidget from '@/analytics/widgets/PieChartWidget'
import TableWidget from '@/analytics/widgets/TableWidget'
import { registerWidget } from '@/analytics/registry/widgetRegistry'

let registered = false

export function registerDefaultWidgets() {
  if (registered) return

  registerWidget('kpi', KpiWidget)
  registerWidget('line', LineChartWidget)
  registerWidget('bar', BarChartWidget)
  registerWidget('pie', PieChartWidget)
  registerWidget('table', TableWidget)
  registerWidget('gauge', GaugeWidget)
  registerWidget('heatmap', HeatmapWidget)

  registered = true
}
