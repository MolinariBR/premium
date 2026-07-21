import { useCallback, useEffect, useMemo, useState } from 'react'

import { mockProvider } from '@/analytics/providers/MockProvider'
import type { AnalyticsDashboardPayload, AnalyticsProvider } from '@/analytics/types'

interface UseAnalyticsDashboardState {
  data: AnalyticsDashboardPayload | null
  isLoading: boolean
  error: string | null
}

export function useAnalyticsDashboard(provider: AnalyticsProvider = mockProvider) {
  const [state, setState] = useState<UseAnalyticsDashboardState>({
    data: null,
    isLoading: true,
    error: null,
  })

  const refresh = useCallback(() => {
    let active = true

    setState((current) => ({ ...current, isLoading: true, error: null }))

    provider
      .getDashboard()
      .then((data) => {
        if (active) setState({ data, isLoading: false, error: null })
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Falha ao carregar dashboard'
        if (active) setState({ data: null, isLoading: false, error: message })
      })

    return () => {
      active = false
    }
  }, [provider])

  useEffect(() => refresh(), [refresh])

  const metricsById = useMemo(() => {
    return new Map(state.data?.metrics.map((metric) => [metric.id, metric]) ?? [])
  }, [state.data])

  return {
    ...state,
    metricsById,
    refresh,
  }
}
