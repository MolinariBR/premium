import { create } from 'zustand'

import type { AnalyticsWidgetLayout } from '@/analytics/types'

interface AnalyticsStore {
  isEditing: boolean
  layouts: AnalyticsWidgetLayout[]
  selectedWidgetId: string | null
  setEditing: (value: boolean) => void
  setLayouts: (layouts: AnalyticsWidgetLayout[]) => void
  setSelectedWidgetId: (id: string | null) => void
}

export const useAnalyticsStore = create<AnalyticsStore>((set) => ({
  isEditing: false,
  layouts: [],
  selectedWidgetId: null,
  setEditing: (value) => set({ isEditing: value }),
  setLayouts: (layouts) => set({ layouts }),
  setSelectedWidgetId: (id) => set({ selectedWidgetId: id }),
}))
