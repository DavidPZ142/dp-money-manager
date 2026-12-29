<template>
  <section
    class="month-switcher"
    :aria-label="t('overview.monthSelectionAria')"
  >
    <div class="month-switcher__control">
      <q-btn
        flat
        round
        dense
        size="sm"
        icon="chevron_left"
        class="month-switcher__arrow"
        :aria-label="t('overview.previousMonthAria')"
        @click="shiftSelectedMonth(-1)"
      />

      <q-btn flat no-caps dense class="month-switcher__label">
        <q-icon
          name="calendar_month"
          size="15px"
          class="month-switcher__calendar"
        />
        <span class="month-switcher__value month-switcher__value--full">
          {{ selectedMonthLabel }}
        </span>
        <span class="month-switcher__value month-switcher__value--compact">
          {{ selectedMonthCompactLabel }}
        </span>
        <q-icon
          name="expand_more"
          size="15px"
          class="month-switcher__chevron"
        />
        <q-menu
          anchor="bottom left"
          self="top left"
          class="month-menu"
          @before-show="syncPickerYear"
        >
          <div class="month-menu__panel">
            <div class="month-menu__header">
              <q-btn
                flat
                round
                dense
                size="sm"
                icon="chevron_left"
                class="month-menu__year-btn"
                :aria-label="t('overview.previousYearAria')"
                @click="pickerYear -= 1"
              />
              <span class="month-menu__year">{{ pickerYear }}</span>
              <q-btn
                flat
                round
                dense
                size="sm"
                icon="chevron_right"
                class="month-menu__year-btn"
                :aria-label="t('overview.nextYearAria')"
                @click="pickerYear += 1"
              />
            </div>

            <div class="month-menu__grid" role="group">
              <q-btn
                v-for="month in yearMonths"
                :key="month.key"
                flat
                no-caps
                dense
                v-close-popup
                class="month-menu__month"
                :class="{
                  'month-menu__month--selected': month.isSelected,
                  'month-menu__month--current':
                    month.isCurrent && !month.isSelected,
                  'month-menu__month--has-tx': month.hasTransactions
                }"
                :aria-label="monthAriaLabel(month)"
                :aria-pressed="month.isSelected"
                @click="selectMonth(month.key)"
              >
                <span class="month-menu__month-content">
                  <span class="month-menu__month-label">
                    {{ month.shortLabel }}
                  </span>
                  <span
                    class="month-menu__dot"
                    :class="{
                      'month-menu__dot--visible': month.hasTransactions
                    }"
                    aria-hidden="true"
                  />
                </span>
                <q-tooltip v-if="month.hasTransactions" :offset="[0, 6]">
                  {{ monthAriaLabel(month) }}
                </q-tooltip>
              </q-btn>
            </div>

            <div class="month-menu__footer">
              <span class="month-menu__legend">
                <span class="month-menu__legend-dot" aria-hidden="true" />
                {{ t('overview.hasTransactionsLabel') }}
              </span>
              <q-btn
                v-if="showMenuReset"
                flat
                no-caps
                dense
                v-close-popup
                icon="today"
                class="month-menu__today"
                :label="t('overview.thisMonth')"
                @click="selectMonth(currentMonth)"
              />
            </div>
          </div>
        </q-menu>
      </q-btn>

      <q-btn
        flat
        round
        dense
        size="sm"
        icon="chevron_right"
        class="month-switcher__arrow"
        :aria-label="t('overview.nextMonthAria')"
        @click="shiftSelectedMonth(1)"
      />
    </div>

    <q-btn
      v-if="selectedMonth !== currentMonth"
      flat
      no-caps
      dense
      icon="today"
      class="month-switcher__reset"
      :aria-label="t('overview.thisMonth')"
      @click="selectMonth(currentMonth)"
    >
      <span class="month-switcher__reset-label">
        {{ t('overview.thisMonth') }}
      </span>
      <q-tooltip :offset="[0, 8]">
        {{ t('overview.thisMonth') }}
      </q-tooltip>
    </q-btn>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useSelectedMonth } from '@/composables/useSelectedMonth'
import {
  formatCompactMonthLabel,
  formatMonthLabel,
  formatShortMonthLabel
} from '@/utils/format'

interface MonthOption {
  key: string
  shortLabel: string
  label: string
  transactionCount: number
  hasTransactions: boolean
  isSelected: boolean
  isCurrent: boolean
}

const { t } = useI18n()
const { getTransactionsByMonth } = useMoneyManager()
const { currentMonth, selectedMonth, selectMonth, shiftSelectedMonth } =
  useSelectedMonth()

const currentYear = Number(currentMonth.slice(0, 4))
const pickerYear = ref(Number(selectedMonth.value.slice(0, 4)))

const selectedMonthLabel = computed(() => formatMonthLabel(selectedMonth.value))
const selectedMonthCompactLabel = computed(() =>
  formatCompactMonthLabel(selectedMonth.value)
)

const yearMonths = computed<MonthOption[]>(() =>
  Array.from({ length: 12 }, (_, index) => {
    const key = `${pickerYear.value}-${String(index + 1).padStart(2, '0')}`
    const transactionCount = getTransactionsByMonth(key).length

    return {
      key,
      shortLabel: formatShortMonthLabel(key),
      label: formatMonthLabel(key),
      transactionCount,
      hasTransactions: transactionCount > 0,
      isSelected: key === selectedMonth.value,
      isCurrent: key === currentMonth
    }
  })
)

const showMenuReset = computed(
  () => selectedMonth.value !== currentMonth || pickerYear.value !== currentYear
)

function syncPickerYear() {
  pickerYear.value = Number(selectedMonth.value.slice(0, 4))
}

function monthAriaLabel(month: MonthOption) {
  if (!month.hasTransactions) return month.label

  const unit =
    month.transactionCount === 1
      ? t('common.transactionSingular')
      : t('common.transactionPlural')

  return t('overview.monthWithTransactionsAria', {
    month: month.label,
    count: month.transactionCount,
    unit
  })
}
</script>

<style scoped lang="scss" src="../css/components/month-switcher.scss"></style>
