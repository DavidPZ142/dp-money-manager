<template>
  <section class="panel panel--chart">
    <div class="panel__head">
      <div>
        <p class="eyebrow">Categories</p>
        <h2 class="panel__title">Spending by category</h2>
        <p class="panel__subtitle">
          {{ monthLabel }} ·
          {{ segments.length }}
          {{ segments.length === 1 ? 'category' : 'categories' }}
        </p>
      </div>
      <span class="count-badge">{{ segments.length }}</span>
    </div>

    <div v-if="segments.length > 0" class="spending">
      <div class="donut">
        <svg
          class="donut__svg"
          viewBox="0 0 200 200"
          role="img"
          :aria-label="donutLabel"
        >
          <circle class="donut__track" cx="100" cy="100" :r="DONUT_RADIUS" />

          <circle
            v-for="segment in segments"
            :key="segment.categoryId"
            class="donut__segment"
            :class="{
              'is-dimmed':
                hoveredId !== null && hoveredId !== segment.categoryId
            }"
            cx="100"
            cy="100"
            :r="DONUT_RADIUS"
            :stroke="segment.color"
            :stroke-dasharray="`${segment.dash} ${DONUT_CIRCUMFERENCE - segment.dash}`"
            :stroke-dashoffset="-segment.offset"
            transform="rotate(-90 100 100)"
            @pointerenter="hoveredId = segment.categoryId"
            @pointerleave="hoveredId = null"
          >
            <title>
              {{ segment.name }}: {{ formatCurrency(segment.amount) }} ({{
                formatPercent(segment.share)
              }})
            </title>
          </circle>
        </svg>

        <div class="donut__center">
          <span class="donut__total">{{ formatCurrency(centerAmount) }}</span>
          <span class="donut__caption">{{ centerLabel }}</span>
        </div>
      </div>

      <ul class="spending-legend">
        <li
          v-for="segment in segments"
          :key="segment.categoryId"
          class="spending-legend__item"
          @pointerenter="hoveredId = segment.categoryId"
          @pointerleave="hoveredId = null"
        >
          <span
            class="spending-legend__swatch"
            :style="{ background: segment.color }"
            aria-hidden="true"
          />
          <span
            class="spending-legend__icon"
            :style="{ color: segment.color }"
            aria-hidden="true"
            v-html="getCategoryIcon(segment.icon).svg"
          />
          <span class="spending-legend__body">
            <span class="spending-legend__name">{{ segment.name }}</span>
            <span class="spending-legend__meta">
              {{ formatPercent(segment.share) }} of spending
            </span>
          </span>
          <span class="spending-legend__amount">
            {{ formatCurrency(segment.amount) }}
          </span>
        </li>
      </ul>
    </div>

    <div v-else class="empty-state">
      <q-icon name="pie_chart" size="28px" />
      <p class="empty-state__title">No expenses in {{ monthLabel }}</p>
      <p class="empty-state__text">
        Add an expense to see the category breakdown.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getCategoryColor } from '@/constants/categoryColors'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { formatCurrency, formatMonthLabel, formatPercent } from '@/utils/format'

const DONUT_RADIUS = 78
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

const props = defineProps<{
  monthKey: string
}>()

const { expenseCategories, getExpenseBreakdown } = useMoneyManager()

const monthLabel = computed(() => formatMonthLabel(props.monthKey))

const breakdown = computed(() => getExpenseBreakdown(props.monthKey))

const total = computed(() => {
  const sum = breakdown.value.reduce((value, item) => value + item.amount, 0)

  return Math.round(sum * 100) / 100
})

const colorById = computed(() => {
  const map = new Map<number, string>()

  expenseCategories.value.forEach((category, index) => {
    map.set(category.id, getCategoryColor(index))
  })

  return map
})

const segments = computed(() => {
  const items = breakdown.value
  const gap = items.length > 1 ? 3 : 0
  let cumulative = 0

  return items.map((item, index) => {
    const length = Math.max(item.share * DONUT_CIRCUMFERENCE - gap, 1)
    const segment = {
      ...item,
      color: colorById.value.get(item.categoryId) ?? getCategoryColor(index),
      dash: length,
      offset: cumulative
    }

    cumulative += item.share * DONUT_CIRCUMFERENCE

    return segment
  })
})

const hoveredId = ref<number | null>(null)

const hoveredSegment = computed(() => {
  return (
    segments.value.find(segment => segment.categoryId === hoveredId.value) ??
    null
  )
})

const centerAmount = computed(() => hoveredSegment.value?.amount ?? total.value)
const centerLabel = computed(() => hoveredSegment.value?.name ?? 'Spent')

const donutLabel = computed(() => {
  return `Spending by category in ${monthLabel.value}: ${formatCurrency(total.value)}`
})
</script>

<style
  scoped
  lang="scss"
  src="../css/components/spending-breakdown.scss"
></style>
