import mockDashboard from '@/analytics/data/mock/dashboard.json'
import type { AnalyticsDashboardPayload, AnalyticsProvider } from '@/analytics/types'
import { dashboardPayloadSchema } from '@/analytics/providers/schemas'

export class MockProvider implements AnalyticsProvider {
  async getDashboard(): Promise<AnalyticsDashboardPayload> {
    return dashboardPayloadSchema.parse(mockDashboard)
  }
}

export const mockProvider = new MockProvider()
