<template>
  <section class="panel panel--chart">
    <div class="panel__head">
      <div>
        <p class="eyebrow">Trend</p>
        <h2 class="panel__title">6-month comparison</h2>
        <p class="panel__subtitle">Last 6 months · {{ periodLabel }}</p>
      </div>

      <div class="trend-legend" aria-hidden="true">
        <span class="trend-legend__item">
          <span class="trend-legend__dot is-income" />
          Income
        </span>
        <span class="trend-legend__item">
          <span class="trend-legend__dot is-expense" />
          Expenses
        </span>
      </div>
    </div>

    <div
      v-if="hasData"
      class="trend-chart"
      role="group"
      :aria-label="`Income and expenses from ${periodLabel}`"
      :style="{
        gridTemplateColumns: `repeat(${points.length}, minmax(0, 1fr))`
      }"
    >
      <div
        v-for="(point, index) in points"
        :key="point.monthKey"
        class="trend-group"
        :class="{ 'is-selected': index === points.length - 1 }"
      >
        <div class="trend-group__bars">
          <div
            v-if="point.income > 0"
            class="trend-bar trend-bar--income"
            :style="{ height: `${barHeight(point.income)}%` }"
            tabindex="0"
            role="img"
            :aria-label="`Income ${formatCurrency(point.income)} in ${formatMonthLabel(point.monthKey)}`"
          >
            <q-tooltip
              anchor="top middle"
              self="bottom middle"
              :offset="[0, 8]"
            >
              Income · {{ formatCurrency(point.income) }}
            </q-tooltip>
          </div>

          <div
            v-if="point.expense > 0"
            class="trend-bar trend-bar--expense"
            :style="{ height: `${barHeight(point.expense)}%` }"
            tabindex="0"
            role="img"
            :aria-label="`Expenses ${formatCurrency(point.expense)} in ${formatMonthLabel(point.monthKey)}`"
          >
            <q-tooltip
              anchor="top middle"
              self="bottom middle"
              :offset="[0, 8]"
            >
              Expenses · {{ formatCurrency(point.expense) }}
            </q-tooltip>
          </div>
        </div>

        <span class="trend-group__label">
          {{ formatShortMonthLabel(point.monthKey) }}
        </span>
      </div>
    </div>

    <div v-else class="empty-state">
      <q-icon name="bar_chart" size="28px" />
      <p class="empty-state__title">No activity in these months</p>
      <p class="empty-state__text">
        Add transactions to compare income and expenses.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import {
  formatCurrency,
  formatMonthLabel,
  formatShortMonthLabel
} from '@/utils/format'

const TREND_MONTHS = 6

const props = defineProps<{
  monthKey: string
}>()

const { getMonthlyTrend } = useMoneyManager()

const points = computed(() => getMonthlyTrend(props.monthKey, TREND_MONTHS))

const maxValue = computed(() => {
  return points.value.reduce((max, point) => {
    return Math.max(max, point.income, point.expense)
  }, 0)
})

const hasData = computed(() => maxValue.value > 0)

const periodLabel = computed(() => {
  const first = points.value[0]
  const last = points.value[points.value.length - 1]

  if (!first || !last) return ''

  const firstYear = first.monthKey.slice(0, 4)
  const lastYear = last.monthKey.slice(0, 4)
  const firstLabel = formatShortMonthLabel(first.monthKey)
  const lastLabel = formatShortMonthLabel(last.monthKey)

  return firstYear === lastYear
    ? `${firstLabel} – ${lastLabel} ${lastYear}`
    : `${firstLabel} ${firstYear} – ${lastLabel} ${lastYear}`
})

function barHeight(value: number) {
  if (value <= 0 || maxValue.value <= 0) return 0

  return Math.max((value / maxValue.value) * 100, 2)
}
</script>

<style scoped lang="scss" src="../css/components/monthly-trend.scss"></style>
