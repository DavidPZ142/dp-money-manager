import { ref, watch } from 'vue'
import type { DashboardView } from '@/types/charts'

const VIEW_STORAGE_KEY = 'mm.view.v1'
const DEFAULT_VIEW: DashboardView = 'activity'
const VIEWS: DashboardView[] = ['activity', 'categories', 'daily', 'trend']

function isDashboardView(value: unknown): value is DashboardView {
  return typeof value === 'string' && (VIEWS as string[]).includes(value)
}

function canUseStorage() {
  return (
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  )
}

function loadStoredView(): DashboardView {
  if (!canUseStorage()) return DEFAULT_VIEW

  try {
    const raw = window.localStorage.getItem(VIEW_STORAGE_KEY)
    if (!raw) return DEFAULT_VIEW

    const parsed = JSON.parse(raw) as unknown
    return isDashboardView(parsed) ? parsed : DEFAULT_VIEW
  } catch {
    return DEFAULT_VIEW
  }
}

function saveStoredView(view: DashboardView) {
  if (!canUseStorage()) return

  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, JSON.stringify(view))
  } catch {
    // Storage failures keep the selected view in memory.
  }
}

const activeView = ref<DashboardView>(loadStoredView())

watch(activeView, value => {
  saveStoredView(value)
})

export function useActiveView() {
  function setActiveView(view: DashboardView) {
    if (!isDashboardView(view)) return
    activeView.value = view
  }

  return {
    activeView,
    setActiveView
  }
}
