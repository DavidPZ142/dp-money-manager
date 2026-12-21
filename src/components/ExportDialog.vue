<template>
  <q-dialog v-model="isExportDialogOpen">
    <q-card class="export-dialog">
      <q-card-section class="export-dialog__head">
        <div class="export-dialog__heading">
          <span class="export-dialog__icon">
            <q-icon name="file_download" size="20px" />
          </span>
          <div>
            <p class="eyebrow">Data export</p>
            <h3 class="export-dialog__title">Export transactions</h3>
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup aria-label="Close" />
      </q-card-section>

      <q-card-section class="export-dialog__body">
        <div>
          <p class="export-dialog__label">Format</p>
          <div
            class="export-format"
            role="radiogroup"
            aria-label="Export format"
          >
            <button
              v-for="option in formatOptions"
              :key="option.id"
              type="button"
              role="radio"
              class="export-option"
              :class="{ 'is-selected': format === option.id }"
              :aria-checked="format === option.id"
              @click="format = option.id"
            >
              <span class="export-option__icon">
                <q-icon :name="option.icon" size="18px" />
              </span>
              <span class="export-option__body">
                <span class="export-option__title">{{ option.label }}</span>
                <span class="export-option__caption">{{ option.caption }}</span>
              </span>
              <q-icon
                name="check_circle"
                size="18px"
                class="export-option__check"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div>
          <p class="export-dialog__label">Accounts</p>
          <div class="export-scope" role="radiogroup" aria-label="Export scope">
            <button
              type="button"
              role="radio"
              class="export-option"
              :class="{ 'is-selected': scope === 'account' }"
              :aria-checked="scope === 'account'"
              @click="selectScope('account')"
            >
              <span class="export-option__icon export-option__icon--account">
                <span
                  class="category-icon category-icon--small"
                  aria-hidden="true"
                  v-html="currentAccountIcon"
                />
              </span>
              <span class="export-option__body">
                <span class="export-option__title">This account</span>
                <span class="export-option__caption">{{
                  currentAccount?.name ?? 'Active account'
                }}</span>
              </span>
              <q-icon
                name="check_circle"
                size="18px"
                class="export-option__check"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              role="radio"
              class="export-option"
              :class="{ 'is-selected': scope === 'all' }"
              :aria-checked="scope === 'all'"
              @click="selectScope('all')"
            >
              <span class="export-option__icon">
                <q-icon name="layers" size="18px" />
              </span>
              <span class="export-option__body">
                <span class="export-option__title">All accounts</span>
                <span class="export-option__caption"
                  >{{ accounts.length }} accounts</span
                >
              </span>
              <q-icon
                name="check_circle"
                size="18px"
                class="export-option__check"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div>
          <p class="export-dialog__label">Date range</p>
          <div class="export-presets">
            <button
              v-for="preset in presetOptions"
              :key="preset.id"
              type="button"
              class="export-preset"
              :class="{ 'is-active': activePreset === preset.id }"
              :aria-pressed="activePreset === preset.id"
              @click="applyPreset(preset.id)"
            >
              {{ preset.label }}
            </button>
          </div>

          <div class="export-dates">
            <q-input
              :model-value="fromISO"
              class="field date-field"
              outlined
              readonly
              label="Start date"
            >
              <template #append>
                <q-icon name="event" class="date-field__icon" />
              </template>
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  :model-value="fromISO"
                  mask="YYYY-MM-DD"
                  color="primary"
                  class="mm-date-picker"
                  minimal
                  @update:model-value="updateFromISO"
                >
                  <div class="row items-center justify-end q-gutter-sm">
                    <q-btn
                      v-close-popup
                      label="Done"
                      color="primary"
                      flat
                      no-caps
                    />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-input>

            <q-input
              :model-value="toISO"
              class="field date-field"
              outlined
              readonly
              label="End date"
            >
              <template #append>
                <q-icon name="event" class="date-field__icon" />
              </template>
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  :model-value="toISO"
                  mask="YYYY-MM-DD"
                  color="primary"
                  class="mm-date-picker"
                  minimal
                  @update:model-value="updateToISO"
                >
                  <div class="row items-center justify-end q-gutter-sm">
                    <q-btn
                      v-close-popup
                      label="Done"
                      color="primary"
                      flat
                      no-caps
                    />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-input>
          </div>
        </div>

        <div
          class="export-summary"
          :class="{ 'is-empty': rows.length === 0 }"
          aria-live="polite"
        >
          <template v-if="rows.length > 0">
            <div class="export-summary__head">
              <span class="export-summary__count">{{
                transactionCountLabel
              }}</span>
              <span class="export-summary__accounts">{{ accountsLabel }}</span>
            </div>
            <div class="export-summary__totals">
              <span class="is-income"
                >Income {{ formatCurrency(summaryIncome) }}</span
              >
              <span class="is-expense"
                >Expenses {{ formatCurrency(summaryExpense) }}</span
              >
            </div>
            <p class="export-summary__filename">
              Downloads as <strong>{{ filename }}</strong>
            </p>
          </template>

          <p v-else class="export-summary__empty">
            No transactions in this range for the selected scope.
          </p>
        </div>

        <div
          v-if="errorMessage"
          class="export-error"
          role="alert"
          aria-live="assertive"
        >
          <q-icon
            name="error_outline"
            size="20px"
            class="export-error__icon"
            aria-hidden="true"
          />
          <div class="export-error__body">
            <p class="export-error__title">Export failed</p>
            <p class="export-error__message">{{ errorMessage }}</p>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="export-dialog__actions">
        <q-btn flat no-caps label="Cancel" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="file_download"
          :label="exportLabel"
          :loading="isExporting"
          :disable="!canExport || isExporting"
          @click="handleExport"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useExportDialog } from '@/composables/useExportDialog'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useUserProfile } from '@/composables/useUserProfile'
import type { ExportFormat, ExportPreset, ExportScope } from '@/types/export'
import {
  buildExportFilename,
  collectExportRows,
  collectScopeTransactions,
  downloadExport,
  toCsv,
  toJson
} from '@/utils/export'
import {
  currentMonthKey,
  epochToISO,
  monthBoundsISO,
  shiftMonthKey
} from '@/utils/date'
import { formatCurrency } from '@/utils/format'

const {
  isExportDialogOpen,
  exportDialogFormat: format,
  closeExportDialog
} = useExportDialog()
const {
  accounts,
  currentAccount,
  currentAccountId,
  getAccountTransactions,
  getCategoryName
} = useMoneyManager()
const { showCents } = useUserProfile()

const formatOptions: Array<{
  id: ExportFormat
  label: string
  caption: string
  icon: string
}> = [
  {
    id: 'csv',
    label: 'CSV',
    caption: 'Spreadsheet-friendly',
    icon: 'table_chart'
  },
  { id: 'json', label: 'JSON', caption: 'Structured data', icon: 'code' }
]

const presetOptions: Array<{ id: ExportPreset; label: string }> = [
  { id: 'this-month', label: 'This month' },
  { id: 'last-month', label: 'Last month' },
  { id: 'last-3-months', label: 'Last 3 months' },
  { id: 'this-year', label: 'This year' },
  { id: 'all-time', label: 'All time' }
]

const initialRange = monthBoundsISO(currentMonthKey())

const scope = ref<ExportScope>('account')
const activePreset = ref<ExportPreset | 'custom'>('this-month')
const fromISO = ref(initialRange.start)
const toISO = ref(initialRange.end)
const isExporting = ref(false)
const errorMessage = ref('')

const rows = computed(() => {
  return collectExportRows({
    accounts: accounts.value,
    currentAccountId: currentAccountId.value,
    getAccountTransactions,
    getCategoryName,
    scope: scope.value,
    fromISO: fromISO.value,
    toISO: toISO.value,
    showCents: showCents.value
  })
})

const summaryIncome = computed(() => {
  const total = rows.value.reduce((sum, row) => {
    return row.type === 'income' ? sum + row.amount : sum
  }, 0)

  return Math.round(total * 100) / 100
})

const summaryExpense = computed(() => {
  const total = rows.value.reduce((sum, row) => {
    return row.type === 'expense' ? sum + row.amount : sum
  }, 0)

  return Math.round(total * 100) / 100
})

const includedAccounts = computed(() => {
  return new Set(rows.value.map(row => row.account)).size
})

const accountsLabel = computed(() => {
  if (scope.value === 'all') {
    return `${includedAccounts.value} of ${accounts.value.length} accounts`
  }

  return currentAccount.value?.name ?? 'Active account'
})

const transactionCountLabel = computed(() => {
  return `${rows.value.length} transaction${rows.value.length === 1 ? '' : 's'}`
})

const currentAccountIcon = computed(() => {
  return getCategoryIcon(currentAccount.value?.icon ?? 'wallet').svg
})

const filename = computed(() => {
  return buildExportFilename(
    scope.value,
    currentAccount.value?.name ?? 'account',
    fromISO.value,
    toISO.value,
    format.value
  )
})

const canExport = computed(() => rows.value.length > 0)

const exportLabel = computed(() => {
  return `Export ${format.value === 'csv' ? 'CSV' : 'JSON'}`
})

function scopeEntries() {
  return collectScopeTransactions({
    accounts: accounts.value,
    currentAccountId: currentAccountId.value,
    getAccountTransactions,
    scope: scope.value
  })
}

function rangeForPreset(preset: ExportPreset) {
  const monthKey = currentMonthKey()

  if (preset === 'this-month') return monthBoundsISO(monthKey)
  if (preset === 'last-month')
    return monthBoundsISO(shiftMonthKey(monthKey, -1))

  if (preset === 'last-3-months') {
    return {
      start: monthBoundsISO(shiftMonthKey(monthKey, -2)).start,
      end: monthBoundsISO(monthKey).end
    }
  }

  if (preset === 'this-year') {
    const year = monthKey.slice(0, 4)
    return { start: `${year}-01-01`, end: `${year}-12-31` }
  }

  // All time: earliest and latest transaction of the selected scope.
  const entries = scopeEntries()
  if (entries.length === 0) return monthBoundsISO(monthKey)

  let earliest = entries[0].transaction.date
  let latest = earliest

  for (const { transaction } of entries) {
    if (transaction.date < earliest) earliest = transaction.date
    if (transaction.date > latest) latest = transaction.date
  }

  return { start: epochToISO(earliest), end: epochToISO(latest) }
}

function applyPreset(preset: ExportPreset) {
  const range = rangeForPreset(preset)

  fromISO.value = range.start
  toISO.value = range.end
  activePreset.value = preset
}

function updateFromISO(value: string | null) {
  if (!value) return

  fromISO.value = value
  if (value > toISO.value) toISO.value = value
  activePreset.value = 'custom'
}

function updateToISO(value: string | null) {
  if (!value) return

  toISO.value = value
  if (value < fromISO.value) fromISO.value = value
  activePreset.value = 'custom'
}

function selectScope(value: ExportScope) {
  scope.value = value

  // Keep the all-time range in sync with the accounts it covers.
  if (activePreset.value === 'all-time') applyPreset('all-time')
}

async function handleExport() {
  if (!canExport.value || isExporting.value) return

  const content =
    format.value === 'csv'
      ? toCsv(rows.value, showCents.value)
      : toJson(rows.value)

  errorMessage.value = ''
  isExporting.value = true

  try {
    await downloadExport(content, filename.value, format.value)
    closeExportDialog()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  } finally {
    isExporting.value = false
  }
}

watch(isExportDialogOpen, isOpen => {
  errorMessage.value = ''
  isExporting.value = false
  if (!isOpen) return

  scope.value = 'account'
  applyPreset('this-month')
})
</script>

<style scoped lang="scss" src="../css/components/export-dialog.scss"></style>
