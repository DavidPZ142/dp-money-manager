<template>
  <q-dialog v-model="isRecurringDialogOpen">
    <q-card class="recurring-dialog">
      <q-card-section class="recurring-dialog__head">
        <div>
          <p class="eyebrow">
            {{
              isEditing ? t('recurring.eyebrowEdit') : t('recurring.eyebrowNew')
            }}
          </p>
          <h3 class="recurring-dialog__title">
            {{
              isEditing ? t('recurring.editTitle') : t('recurring.createTitle')
            }}
          </h3>
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          v-close-popup
          :aria-label="t('common.close')"
        />
      </q-card-section>

      <q-card-section class="recurring-dialog__body">
        <form class="recurring-form" novalidate @submit.prevent="handleSubmit">
          <div
            class="type-switch"
            role="group"
            :aria-label="t('transactionDialog.typeAria')"
          >
            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': draft.type === 'income',
                'is-active--income': draft.type === 'income'
              }"
              :aria-pressed="draft.type === 'income'"
              @click="setType('income')"
            >
              <q-icon name="south_west" size="18px" />
              {{ t('common.income') }}
            </button>

            <button
              type="button"
              class="type-switch__option"
              :class="{
                'is-active': draft.type === 'expense',
                'is-active--expense': draft.type === 'expense'
              }"
              :aria-pressed="draft.type === 'expense'"
              @click="setType('expense')"
            >
              <q-icon name="north_east" size="18px" />
              {{ t('common.expense') }}
            </button>
          </div>

          <q-input
            v-model="draft.title"
            class="field"
            outlined
            :label="t('transactionDialog.description')"
            :placeholder="t('transactionDialog.descriptionPlaceholder')"
            maxlength="60"
            autocomplete="off"
          />

          <div class="recurring-form__row">
            <q-input
              :model-value="draft.amount"
              class="field"
              outlined
              type="text"
              :label="t('transactionDialog.amount')"
              placeholder="0.00"
              prefix="$"
              inputmode="decimal"
              autocomplete="off"
              @update:model-value="setAmount"
            />

            <q-select
              v-model="draft.accountId"
              class="field"
              outlined
              :options="accounts"
              :label="t('common.account')"
              option-label="name"
              option-value="id"
              emit-value
              map-options
              behavior="menu"
              popup-content-class="field-menu"
            />
          </div>

          <q-select
            v-model="draft.categoryId"
            class="field"
            outlined
            :options="categoryOptions"
            :label="t('transactionDialog.category')"
            option-label="name"
            option-value="id"
            emit-value
            map-options
            behavior="menu"
            popup-content-class="field-menu"
          >
            <template #option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section avatar class="category-option__avatar">
                  <span
                    class="category-icon"
                    :class="
                      draft.type === 'income' ? 'is-income' : 'is-expense'
                    "
                    aria-hidden="true"
                    v-html="getCategoryIcon(scope.opt.icon).svg"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.name }}</q-item-label>
                </q-item-section>
              </q-item>
            </template>

            <template #selected-item>
              <div v-if="selectedCategory" class="category-selected">
                <span
                  class="category-icon category-icon--small"
                  :class="draft.type === 'income' ? 'is-income' : 'is-expense'"
                  aria-hidden="true"
                  v-html="getCategoryIcon(selectedCategory.icon).svg"
                />
                <span>{{ selectedCategory.name }}</span>
              </div>
            </template>
          </q-select>

          <div class="recurring-section">
            <p class="recurring-section__label">
              {{ t('recurring.frequency') }}
            </p>
            <div
              class="frequency-switch"
              role="group"
              :aria-label="t('recurring.frequencyAria')"
            >
              <button
                v-for="option in frequencyOptions"
                :key="option.value"
                type="button"
                class="frequency-switch__option"
                :class="{ 'is-active': draft.frequency === option.value }"
                :aria-pressed="draft.frequency === option.value"
                @click="draft.frequency = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div v-if="draft.frequency === 'weekly'" class="recurring-section">
            <p class="recurring-section__label">
              {{ t('recurring.weekdays') }}
            </p>
            <div
              class="weekday-grid"
              role="group"
              :aria-label="t('recurring.weekdaysAria')"
            >
              <button
                v-for="day in weekdayOptions"
                :key="day.value"
                type="button"
                class="weekday-pill"
                :class="{ 'is-selected': draft.weekdays.includes(day.value) }"
                :aria-pressed="draft.weekdays.includes(day.value)"
                @click="toggleWeekday(day.value)"
              >
                {{ day.label }}
              </button>
            </div>
          </div>

          <div v-if="draft.frequency === 'monthly'" class="recurring-section">
            <p class="recurring-section__label">
              {{ t('recurring.monthDays') }}
            </p>
            <div
              class="monthday-grid"
              role="group"
              :aria-label="t('recurring.monthDaysAria')"
            >
              <button
                v-for="day in monthDaysList"
                :key="day"
                type="button"
                class="monthday-pill"
                :class="{ 'is-selected': draft.monthDays.includes(day) }"
                :aria-pressed="draft.monthDays.includes(day)"
                @click="toggleMonthDay(day)"
              >
                {{ day }}
              </button>
            </div>
            <p class="recurring-section__hint">
              {{ t('recurring.monthDaysHint') }}
            </p>
          </div>

          <q-input
            v-model="draft.time"
            class="field date-field"
            outlined
            :label="t('recurring.time')"
            :hint="t('recurring.timeHint')"
            mask="##:##"
            readonly
          >
            <template #append>
              <q-icon name="schedule" class="date-field__icon" />
            </template>
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-time v-model="draft.time" format24h color="primary">
                <div class="row items-center justify-end">
                  <q-btn
                    v-close-popup
                    :label="t('common.done')"
                    color="primary"
                    flat
                    no-caps
                  />
                </div>
              </q-time>
            </q-popup-proxy>
          </q-input>

          <div class="recurring-active-row">
            <span class="recurring-active-row__label">
              {{ draft.active ? t('recurring.active') : t('recurring.paused') }}
            </span>
            <q-toggle v-model="draft.active" color="primary" dense />
          </div>

          <div class="recurring-preview">
            <q-icon
              name="autorenew"
              size="20px"
              class="recurring-preview__icon"
              aria-hidden="true"
            />
            <div>
              <p class="recurring-preview__label">
                {{ t('recurring.previewLabel') }}
              </p>
              <p class="recurring-preview__text">{{ previewSummary }}</p>
              <p v-if="previewNext" class="recurring-preview__next">
                {{ t('recurring.nextRun', { date: previewNext }) }}
              </p>
            </div>
          </div>

          <q-btn
            unelevated
            no-caps
            class="submit-btn full-width"
            color="primary"
            :disable="!isDraftValid"
            :icon="isEditing ? 'save' : 'autorenew'"
            :label="
              isEditing
                ? t('recurring.saveRecurring')
                : t('recurring.createRecurring')
            "
            type="submit"
          />
        </form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringDialog } from '@/composables/useRecurringDialog'
import type { RecurringFrequency } from '@/types/recurring'
import type { TransactionType } from '@/types/transaction'
import {
  WEEKDAY_ORDER,
  formatNextOccurrence,
  formatScheduleSummary,
  formatWeekdayShort,
  getNextOccurrence
} from '@/utils/recurring'

const { t, intlLocale } = useI18n()
const { accounts } = useMoneyManager()

const {
  isRecurringDialogOpen,
  isEditing,
  draft,
  isDraftValid,
  categoryOptions,
  selectedCategory,
  syncCategoryForType,
  setAmount,
  toggleWeekday,
  toggleMonthDay,
  submitRecurring
} = useRecurringDialog()

const monthDaysList = Array.from({ length: 31 }, (_, index) => index + 1)

const frequencyOptions = computed<
  Array<{ value: RecurringFrequency; label: string }>
>(() => [
  { value: 'daily', label: t('recurring.daily') },
  { value: 'weekly', label: t('recurring.weekly') },
  { value: 'monthly', label: t('recurring.monthly') }
])

const weekdayOptions = computed(() =>
  WEEKDAY_ORDER.map(day => ({
    value: day,
    label: formatWeekdayShort(day, intlLocale.value)
  }))
)

const previewSummary = computed(() =>
  formatScheduleSummary(
    {
      frequency: draft.frequency,
      time: draft.time,
      weekdays: draft.weekdays,
      monthDays: draft.monthDays
    },
    intlLocale.value,
    t
  )
)

const previewNext = computed(() => {
  const next = getNextOccurrence({
    frequency: draft.frequency,
    time: draft.time,
    weekdays: draft.weekdays,
    monthDays: draft.monthDays,
    active: draft.active,
    startAt: Date.now(),
    lastTriggeredAt: null
  })
  return next ? formatNextOccurrence(next, intlLocale.value) : null
})

function setType(type: TransactionType) {
  draft.type = type
  syncCategoryForType()
}

function handleSubmit() {
  submitRecurring()
}
</script>

<style scoped lang="scss" src="../css/components/recurring-dialog.scss"></style>
