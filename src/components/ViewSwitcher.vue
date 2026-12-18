<template>
  <q-page-sticky
    position="bottom"
    :offset="[0, 20]"
    class="view-switcher-sticky"
  >
    <div class="view-switcher" role="group" aria-label="Dashboard view">
      <q-btn
        v-for="view in VIEW_OPTIONS"
        :key="view.id"
        flat
        round
        dense
        :icon="view.icon"
        :aria-label="view.label"
        :aria-pressed="activeView === view.id"
        class="view-switcher__button"
        :class="{ 'is-active': activeView === view.id }"
        @click="setActiveView(view.id)"
      >
        <q-tooltip anchor="top middle" self="bottom middle" :offset="[0, 10]">
          {{ view.label }}
        </q-tooltip>
      </q-btn>
    </div>
  </q-page-sticky>
</template>

<script setup lang="ts">
import { useActiveView } from '@/composables/useActiveView'
import type { DashboardView } from '@/types/charts'

interface ViewOption {
  id: DashboardView
  label: string
  icon: string
}

const VIEW_OPTIONS: ViewOption[] = [
  { id: 'activity', label: 'Activity', icon: 'receipt_long' },
  { id: 'categories', label: 'By category', icon: 'pie_chart' },
  { id: 'daily', label: 'Daily spending', icon: 'show_chart' },
  { id: 'trend', label: '6-month trend', icon: 'bar_chart' }
]

const { activeView, setActiveView } = useActiveView()
</script>

<style scoped lang="scss" src="../css/components/view-switcher.scss"></style>
