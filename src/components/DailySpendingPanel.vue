<template>
  <section class="panel panel--chart">
    <div class="panel__head">
      <div>
        <p class="eyebrow">{{ t('daily.eyebrow') }}</p>
        <h2 class="panel__title">{{ t('daily.title') }}</h2>
        <p class="panel__subtitle">
          {{
            t('daily.subtitle', {
              month: monthLabel,
              count: spendingDays,
              unit: dayUnit
            })
          }}
        </p>
      </div>

      <div class="daily-legend" aria-hidden="true">
        <span class="daily-legend__item">
          <span class="daily-legend__dot" />
          {{ t('daily.legendExpenses') }}
        </span>
      </div>
    </div>

    <template v-if="hasData">
      <div class="daily-summary" :class="summaryDensityClass">
        <div class="daily-summary__item">
          <span class="daily-summary__label">{{ t('daily.totalSpent') }}</span>
          <span class="daily-summary__value">{{ totalText }}</span>
        </div>

        <div class="daily-summary__item">
          <span class="daily-summary__label">{{
            t('daily.dailyAverage')
          }}</span>
          <span class="daily-summary__value">{{ averageText }}</span>
        </div>

        <div class="daily-summary__item">
          <span class="daily-summary__label">{{ t('daily.peakDay') }}</span>
          <span class="daily-summary__value">{{ peakText }}</span>
          <span v-if="peakPoint" class="daily-summary__meta">
            {{ formatDayLabel(peakPoint.date) }}
          </span>
        </div>
      </div>

      <div class="daily-chart">
        <div class="daily-chart__plot">
          <svg
            ref="svgRef"
            class="daily-chart__svg"
            :viewBox="`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`"
            role="img"
            tabindex="0"
            :aria-label="chartLabel"
            @pointerdown="handlePointer"
            @pointermove="handlePointer"
            @pointerleave="handlePointerLeave"
            @pointercancel="activeDay = null"
            @keydown="handleKeydown"
          >
            <defs>
              <linearGradient
                id="daily-spending-area"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  class="daily-area__stop daily-area__stop--top"
                />
                <stop
                  offset="100%"
                  class="daily-area__stop daily-area__stop--bottom"
                />
              </linearGradient>
            </defs>

            <rect
              class="daily-hitbox"
              x="0"
              y="0"
              :width="VIEW_WIDTH"
              :height="VIEW_HEIGHT"
            />

            <g class="daily-grid-lines">
              <line
                v-for="tick in yTicks"
                :key="tick.value"
                class="daily-grid"
                :class="{ 'is-base': tick.value === 0 }"
                :x1="PLOT_LEFT"
                :x2="VIEW_WIDTH - PLOT_RIGHT"
                :y1="tick.y"
                :y2="tick.y"
              />
            </g>

            <g class="daily-y-labels" aria-hidden="true">
              <text
                v-for="tick in yTicks"
                :key="tick.value"
                class="daily-axis-label"
                :x="PLOT_LEFT - 8"
                :y="tick.y + 3"
                text-anchor="end"
              >
                {{ formatCompactCurrency(tick.value) }}
              </text>
            </g>

            <path
              v-if="areaPath"
              :key="`area-${chartKey}`"
              class="daily-area"
              :d="areaPath"
              fill="url(#daily-spending-area)"
            />

            <path
              v-if="linePath"
              :key="`line-${chartKey}`"
              class="daily-line"
              :d="linePath"
              fill="none"
              pathLength="1"
            />

            <line
              v-if="selectedPoint"
              class="daily-guide"
              :x1="selectedPoint.x"
              :x2="selectedPoint.x"
              :y1="selectedPoint.y"
              :y2="BASELINE_Y"
            />

            <g class="daily-dots">
              <circle
                v-for="point in spendPoints"
                :key="point.day"
                class="daily-dot"
                :cx="point.x"
                :cy="point.y"
                r="2.4"
              />
            </g>

            <g v-if="selectedPoint" class="daily-active">
              <circle
                class="daily-halo"
                :cx="selectedPoint.x"
                :cy="selectedPoint.y"
                r="9"
              />
              <circle
                class="daily-dot-active"
                :cx="selectedPoint.x"
                :cy="selectedPoint.y"
                r="4.4"
              />
            </g>

            <g class="daily-x-labels" aria-hidden="true">
              <text
                v-for="tick in xTicks"
                :key="tick.day"
                class="daily-axis-label"
                :x="tick.x"
                :y="VIEW_HEIGHT - 5"
                :text-anchor="tick.anchor"
              >
                {{ tick.day }}
              </text>
            </g>
          </svg>

          <div
            v-if="selectedPoint"
            class="daily-tip"
            aria-hidden="true"
            :style="tipStyle"
          >
            <span class="daily-tip__date">
              {{ formatDayLabel(selectedPoint.date) }}
            </span>
            <span class="daily-tip__amount">
              {{ formatCurrency(selectedPoint.expense) }}
            </span>
          </div>
        </div>

        <p class="daily-chart__status" aria-live="polite">
          {{ statusLabel }}
        </p>
      </div>
    </template>

    <div v-else class="empty-state">
      <q-icon name="show_chart" size="28px" />
      <p class="empty-state__title">
        {{ t('daily.emptyTitle', { month: monthLabel }) }}
      </p>
      <p class="empty-state__text">
        {{ t('daily.emptyText') }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { DailySpendingPoint } from '@/types/charts'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { isoToEpoch } from '@/utils/date'
import {
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  formatMonthLabel
} from '@/utils/format'

interface ChartPoint extends DailySpendingPoint {
  x: number
  y: number
}

interface YTick {
  value: number
  y: number
}

interface XTick {
  day: number
  x: number
  anchor: 'start' | 'middle' | 'end'
}

const VIEW_WIDTH = 300
const VIEW_HEIGHT = 200
const PLOT_LEFT = 38
const PLOT_RIGHT = 8
const PLOT_TOP = 28
const PLOT_BOTTOM = 24
const PLOT_WIDTH = VIEW_WIDTH - PLOT_LEFT - PLOT_RIGHT
const PLOT_HEIGHT = VIEW_HEIGHT - PLOT_TOP - PLOT_BOTTOM
const BASELINE_Y = PLOT_TOP + PLOT_HEIGHT
const Y_INTERVALS = 3

const props = defineProps<{
  monthKey: string
}>()

const { t } = useI18n()
const { getDailySpending, getMonthTotals } = useMoneyManager()

const svgRef = ref<SVGSVGElement | null>(null)
const activeDay = ref<number | null>(null)

const monthLabel = computed(() => formatMonthLabel(props.monthKey))

const points = computed(() => getDailySpending(props.monthKey))

const total = computed(() => getMonthTotals(props.monthKey).expense)

const dailyAverage = computed(() => {
  if (points.value.length === 0) return 0

  return Math.round((total.value / points.value.length) * 100) / 100
})

const spendingDays = computed(() => {
  return points.value.filter(point => point.expense > 0).length
})

const dayUnit = computed(() =>
  spendingDays.value === 1 ? t('common.daySingular') : t('common.dayPlural')
)

const peakPoint = computed(() => {
  let peak: DailySpendingPoint | null = null

  for (const point of points.value) {
    if (point.expense <= 0) continue
    if (!peak || point.expense > peak.expense) peak = point
  }

  return peak
})

const hasData = computed(() => peakPoint.value !== null)

const totalText = computed(() => formatCurrency(total.value))
const averageText = computed(() => formatCurrency(dailyAverage.value))
const peakText = computed(() =>
  peakPoint.value ? formatCurrency(peakPoint.value.expense) : formatCurrency(0)
)

const summaryDensityClass = computed(() => {
  const maxLength = Math.max(
    totalText.value.length,
    averageText.value.length,
    peakText.value.length
  )

  if (maxLength >= 12) return 'is-stacked'
  if (maxLength >= 11) return 'is-dense'
  if (maxLength >= 9) return 'is-compact'
  return ''
})

/** Rounds a value up to a readable axis step (1, 2, 2.5, 5 or 10 times a power of ten). */
function niceStep(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 1

  const exponent = Math.floor(Math.log10(value))
  const fraction = value / 10 ** exponent
  let niceFraction = 10

  if (fraction <= 1) niceFraction = 1
  else if (fraction <= 2) niceFraction = 2
  else if (fraction <= 2.5) niceFraction = 2.5
  else if (fraction <= 5) niceFraction = 5

  return niceFraction * 10 ** exponent
}

const axisStep = computed(() => {
  const peak = peakPoint.value?.expense ?? 0

  return niceStep(peak / Y_INTERVALS)
})

const axisMax = computed(() => axisStep.value * Y_INTERVALS)

const yTicks = computed<YTick[]>(() => {
  return Array.from({ length: Y_INTERVALS + 1 }, (_, index) => {
    const value = axisStep.value * index
    const ratio = axisMax.value > 0 ? value / axisMax.value : 0

    return {
      value,
      y: BASELINE_Y - ratio * PLOT_HEIGHT
    }
  })
})

const chartPoints = computed<ChartPoint[]>(() => {
  const list = points.value
  const lastIndex = Math.max(list.length - 1, 1)
  const max = axisMax.value || 1

  return list.map(point => ({
    ...point,
    x: PLOT_LEFT + (Math.max(point.day - 1, 0) / lastIndex) * PLOT_WIDTH,
    y: BASELINE_Y - (point.expense / max) * PLOT_HEIGHT
  }))
})

const spendPoints = computed(() => {
  return chartPoints.value.filter(point => point.expense > 0)
})

const xTicks = computed<XTick[]>(() => {
  const count = points.value.length
  if (count === 0) return []

  const lastIndex = Math.max(count - 1, 1)
  const days = new Set<number>([1])

  for (let day = 5; day < count; day += 5) {
    days.add(day)
  }

  days.add(count)

  const sortedDays = Array.from(days).sort((a, b) => a - b)

  return sortedDays.map((day, position) => {
    const index = day - 1
    return {
      day,
      x: PLOT_LEFT + (index / lastIndex) * PLOT_WIDTH,
      anchor:
        position === 0
          ? 'start'
          : position === sortedDays.length - 1
            ? 'end'
            : 'middle'
    }
  })
})

const selectedPoint = computed<ChartPoint | null>(() => {
  const day = activeDay.value
  if (day !== null) {
    const active = chartPoints.value.find(point => point.day === day)
    if (active) return active
  }

  const peak = peakPoint.value
  if (!peak) return null

  return chartPoints.value.find(point => point.day === peak.day) ?? null
})

const chartKey = computed(() => {
  const peak = peakPoint.value
  return `${props.monthKey}:${total.value}:${peak?.day ?? 0}`
})

function round(value: number) {
  return Number(value.toFixed(2))
}

/**
 * Monotone cubic interpolation rendered as cubic Bezier segments. It keeps the
 * line smooth without overshooting below zero or above a local peak.
 */
function buildSmoothPath(list: ChartPoint[]) {
  const count = list.length
  if (count === 0) return ''
  if (count === 1) return `M ${round(list[0].x)} ${round(list[0].y)}`

  const secants: number[] = []
  for (let index = 0; index < count - 1; index += 1) {
    const dx = list[index + 1].x - list[index].x
    secants.push(dx === 0 ? 0 : (list[index + 1].y - list[index].y) / dx)
  }

  const tangents = Array.from({ length: count }, () => 0)
  tangents[0] = secants[0]
  tangents[count - 1] = secants[count - 2]

  for (let index = 1; index < count - 1; index += 1) {
    const previous = secants[index - 1]
    const next = secants[index]
    tangents[index] = previous * next <= 0 ? 0 : (previous + next) / 2
  }

  for (let index = 0; index < count - 1; index += 1) {
    const secant = secants[index]

    if (secant === 0) {
      tangents[index] = 0
      tangents[index + 1] = 0
      continue
    }

    const a = tangents[index] / secant
    const b = tangents[index + 1] / secant
    const magnitude = Math.hypot(a, b)

    if (magnitude > 3) {
      const scale = 3 / magnitude
      tangents[index] = scale * a * secant
      tangents[index + 1] = scale * b * secant
    }
  }

  let path = `M ${round(list[0].x)} ${round(list[0].y)}`

  for (let index = 0; index < count - 1; index += 1) {
    const current = list[index]
    const next = list[index + 1]
    const dx = next.x - current.x
    const c1x = current.x + dx / 3
    const c1y = current.y + (tangents[index] * dx) / 3
    const c2x = next.x - dx / 3
    const c2y = next.y - (tangents[index + 1] * dx) / 3

    path += ` C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${round(next.x)} ${round(next.y)}`
  }

  return path
}

const linePath = computed(() => buildSmoothPath(chartPoints.value))

const areaPath = computed(() => {
  const list = chartPoints.value
  if (list.length < 2 || !linePath.value) return ''

  const first = list[0]
  const last = list[list.length - 1]

  return `${linePath.value} L ${round(last.x)} ${BASELINE_Y} L ${round(first.x)} ${BASELINE_Y} Z`
})

const tipStyle = computed(() => {
  const point = selectedPoint.value
  if (!point) return {}

  const leftRatio = Math.min(1, Math.max(0, (point.x - PLOT_LEFT) / PLOT_WIDTH))
  const left = (point.x / VIEW_WIDTH) * 100
  const top = (point.y / VIEW_HEIGHT) * 100

  return {
    left: `${left}%`,
    top: `${top}%`,
    transform: `translate(${-leftRatio * 100}%, calc(-100% - 10px))`
  }
})

function formatDayLabel(dateISO: string) {
  const epoch = isoToEpoch(dateISO)
  return epoch === null ? dateISO : formatDate(epoch)
}

const statusLabel = computed(() => {
  const point = selectedPoint.value
  if (!point) return ''

  return t('daily.statusLabel', {
    date: formatDayLabel(point.date),
    amount: formatCurrency(point.expense)
  })
})

const chartLabel = computed(() => {
  const peak = peakPoint.value
  const base = t('daily.chartLabelBase', {
    month: monthLabel.value,
    total: formatCurrency(total.value)
  })

  if (!peak) return base

  return `${base} ${t('daily.chartLabelPeak', {
    peak: formatCurrency(peak.expense),
    date: formatDayLabel(peak.date)
  })}`
})

function handlePointer(event: PointerEvent) {
  const svg = svgRef.value
  const count = points.value.length
  if (!svg || count === 0) return

  const rect = svg.getBoundingClientRect()
  if (rect.width <= 0) return

  const viewX = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH
  const ratio = (viewX - PLOT_LEFT) / PLOT_WIDTH
  const index = Math.min(
    count - 1,
    Math.max(0, Math.round(ratio * (count - 1)))
  )

  activeDay.value = index + 1
}

function handlePointerLeave(event: PointerEvent) {
  // Touch taps keep their selection; only mouse/pen hover resets to the peak.
  if (event.pointerType === 'touch') return
  activeDay.value = null
}

function handleKeydown(event: KeyboardEvent) {
  const count = points.value.length
  if (count === 0) return

  const current = selectedPoint.value?.day ?? 1
  let next = current

  if (event.key === 'ArrowLeft') next = Math.max(1, current - 1)
  else if (event.key === 'ArrowRight') next = Math.min(count, current + 1)
  else if (event.key === 'Home') next = 1
  else if (event.key === 'End') next = count
  else return

  event.preventDefault()
  activeDay.value = next
}
</script>

<style scoped lang="scss" src="../css/components/daily-spending.scss"></style>
