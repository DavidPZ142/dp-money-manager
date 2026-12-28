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

      <q-btn
        v-if="canExpandMonthMenu"
        flat
        no-caps
        dense
        class="month-switcher__label"
      >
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
        <q-menu anchor="bottom left" self="top left" class="month-menu">
          <q-list padding class="month-menu__list">
            <q-item
              v-for="month in availableMonths"
              :key="month"
              clickable
              v-close-popup
              :active="month === selectedMonth"
              active-class="month-menu__item--active"
              class="month-menu__item"
              @click="selectMonth(month)"
            >
              <q-item-section>
                <q-item-label>{{ formatMonthLabel(month) }}</q-item-label>
              </q-item-section>
              <q-item-section v-if="month === currentMonth" side>
                <span class="month-menu__badge">
                  {{ t('overview.currentMonthBadge') }}
                </span>
              </q-item-section>
            </q-item>
          </q-list>
        </q-menu>
      </q-btn>

      <div v-else class="month-switcher__label month-switcher__label--static">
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
      </div>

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
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useSelectedMonth } from '@/composables/useSelectedMonth'
import { formatCompactMonthLabel, formatMonthLabel } from '@/utils/format'

const { t } = useI18n()
const { transactionMonths, availableMonths } = useMoneyManager()
const { currentMonth, selectedMonth, selectMonth, shiftSelectedMonth } =
  useSelectedMonth()

const selectedMonthLabel = computed(() => formatMonthLabel(selectedMonth.value))
const selectedMonthCompactLabel = computed(() =>
  formatCompactMonthLabel(selectedMonth.value)
)
const canExpandMonthMenu = computed(() => transactionMonths.value.length > 1)
</script>

<style scoped lang="scss" src="../css/components/month-switcher.scss"></style>
