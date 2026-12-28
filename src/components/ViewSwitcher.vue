<template>
  <q-page-sticky
    position="bottom"
    :offset="[0, 0]"
    class="view-switcher-sticky"
  >
    <div class="view-switcher" role="group" :aria-label="t('views.groupAria')">
      <q-btn
        v-for="view in viewOptions"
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
import { computed } from 'vue'
import { useActiveView } from '@/composables/useActiveView'
import { useI18n } from '@/composables/useI18n'
import type { DashboardView } from '@/types/charts'

interface ViewOption {
  id: DashboardView
  label: string
  icon: string
}

const { t } = useI18n()
const { activeView, setActiveView } = useActiveView()

const viewOptions = computed<ViewOption[]>(() => [
  { id: 'activity', label: t('views.activity'), icon: 'receipt_long' },
  { id: 'categories', label: t('views.categories'), icon: 'pie_chart' },
  { id: 'daily', label: t('views.daily'), icon: 'show_chart' },
  { id: 'trend', label: t('views.trend'), icon: 'bar_chart' }
])
</script>

<style scoped lang="scss" src="../css/components/view-switcher.scss"></style>
