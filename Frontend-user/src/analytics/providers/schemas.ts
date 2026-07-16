import { z } from 'zod'

const valueFormatSchema = z.enum(['currency', 'number', 'percent'])

const pointSchema = z.object({
  label: z.string(),
  value: z.number(),
  secondaryValue: z.number().optional(),
  group: z.string().optional(),
}).catchall(z.union([z.string(), z.number(), z.undefined()]))

const seriesSchema = z.object({
  key: z.string(),
  name: z.string(),
  format: valueFormatSchema.optional(),
  color: z.string().optional(),
})

const columnSchema = z.object({
  key: z.string(),
  label: z.string(),
  format: valueFormatSchema.optional(),
  align: z.enum(['left', 'right', 'center']).optional(),
})

const metricSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  format: valueFormatSchema,
  defaultWidget: z.enum(['kpi', 'line', 'bar', 'pie', 'table', 'gauge', 'heatmap']).optional(),
  value: z.number().optional(),
  target: z.number().optional(),
  trend: z.number().optional(),
  comparison: z.string().optional(),
  insight: z.string().optional(),
  recommendation: z.string().optional(),
  forecast: z.string().optional(),
  anomaly: z.string().optional(),
  correlation: z.string().optional(),
  seasonality: z.string().optional(),
  confidence: z.number().optional(),
  data: z.array(pointSchema).optional(),
  series: z.array(seriesSchema).optional(),
  columns: z.array(columnSchema).optional(),
  rows: z.array(z.record(z.string(), z.union([z.string(), z.number()]))).optional(),
})

const widgetLayoutSchema = z.object({
  i: z.string(),
  x: z.number(),
  y: z.number(),
  w: z.number(),
  h: z.number(),
  minW: z.number().optional(),
  minH: z.number().optional(),
})

const widgetSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['kpi', 'line', 'bar', 'pie', 'table', 'gauge', 'heatmap']),
  metricId: z.string(),
  description: z.string().optional(),
  layout: widgetLayoutSchema,
  config: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
})

export const dashboardPayloadSchema = z.object({
  dashboard: z.object({
    id: z.string(),
    title: z.string(),
    subtitle: z.string(),
    period: z.string(),
    lastUpdated: z.string(),
    widgets: z.array(widgetSchema),
  }),
  metrics: z.array(metricSchema),
})
