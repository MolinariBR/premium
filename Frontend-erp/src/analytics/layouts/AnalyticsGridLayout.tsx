import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Responsive, type Layout } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'

import type { AnalyticsWidgetDefinition, AnalyticsWidgetLayout } from '@/analytics/types'
import { cn } from '@/lib/utils'

interface AnalyticsGridLayoutProps {
  widgets: AnalyticsWidgetDefinition[]
  layouts: AnalyticsWidgetLayout[]
  isEditing: boolean
  onLayoutChange: (layout: AnalyticsWidgetLayout[]) => void
  children: (widget: AnalyticsWidgetDefinition) => ReactNode
}

const breakpoints = { lg: 1200, md: 900, sm: 640, xs: 0 }
const cols = { lg: 12, md: 8, sm: 4, xs: 1 }

function toGridLayout(layout: AnalyticsWidgetLayout[]): Layout[] {
  return layout.map((item) => ({ ...item }))
}

function fromGridLayout(layout: Layout[]): AnalyticsWidgetLayout[] {
  return layout.map((item) => ({
    i: item.i,
    x: item.x,
    y: item.y,
    w: item.w,
    h: item.h,
    minW: item.minW,
    minH: item.minH,
  }))
}

function AnalyticsGridLayout({ widgets, layouts, isEditing, onLayoutChange, children }: AnalyticsGridLayoutProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!containerRef.current) return

    const resizeObserver = new ResizeObserver(([entry]) => {
      setWidth(entry.contentRect.width)
    })

    resizeObserver.observe(containerRef.current)

    return () => resizeObserver.disconnect()
  }, [])

  const gridLayouts = useMemo(() => {
    const layout = toGridLayout(layouts.length ? layouts : widgets.map((widget) => widget.layout))

    return {
      lg: layout,
      md: layout.map((item) => ({ ...item, w: Math.min(item.w, 4), x: item.x % 8 })),
      sm: layout.map((item) => ({ ...item, w: 4, x: 0 })),
      xs: layout.map((item) => ({ ...item, w: 1, x: 0 })),
    }
  }, [layouts, widgets])

  return (
    <div ref={containerRef} className={cn('analytics-grid -mx-2 min-h-[400px]', isEditing && 'is-editing')}>
      {width > 0 ? (
        <Responsive
          width={width}
          layouts={gridLayouts}
          breakpoints={breakpoints}
          cols={cols}
          rowHeight={86}
          margin={[16, 16]}
          containerPadding={[8, 8]}
          dragConfig={{ enabled: isEditing, bounded: true, threshold: 4 }}
          resizeConfig={{ enabled: isEditing, handles: ['se'] }}
          onLayoutChange={(layout) => onLayoutChange(fromGridLayout(layout))}
        >
          {widgets.map((widget) => (
            <div key={widget.id} className="min-h-0">
              {children(widget)}
            </div>
          ))}
        </Responsive>
      ) : null}
    </div>
  )
}

export default AnalyticsGridLayout
