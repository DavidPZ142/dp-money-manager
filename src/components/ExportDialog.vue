<template>
  <q-dialog v-model="isExportDialogOpen">
    <q-card class="export-dialog">
      <q-card-section class="export-dialog__head">
        <div class="export-dialog__heading">
          <span class="export-dialog__icon">
            <q-icon name="file_download" size="20px" />
          </span>
          <div>
            <p class="eyebrow">{{ t('exportDialog.eyebrow') }}</p>
            <h3 class="export-dialog__title">{{ t('exportDialog.title') }}</h3>
          </div>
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

      <q-card-section class="export-dialog__body">
        <div>
          <p class="export-dialog__label">{{ t('exportDialog.format') }}</p>
          <div
            class="export-format"
            role="radiogroup"
            :aria-label="t('exportDialog.formatAria')"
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
          <p class="export-dialog__label">{{ t('exportDialog.accounts') }}</p>
          <div
            class="export-scope"
            role="radiogroup"
            :aria-label="t('exportDialog.scopeAria')"
          >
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
                <span class="export-option__title">
                  {{ t('exportDialog.thisAccount') }}
                </span>
                <span class="export-option__caption">{{
                  currentAccount?.name ?? t('common.activeAccount')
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
                <span class="export-option__title">
                  {{ t('exportDialog.allAccounts') }}
                </span>
                <span class="export-option__caption">{{
                  t('exportDialog.allAccountsCaption', {
                    count: accounts.length
                  })
                }}</span>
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
          <p class="export-dialog__label">{{ t('exportDialog.dateRange') }}</p>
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
              :label="t('exportDialog.startDate')"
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
                      :label="t('common.done')"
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
              :label="t('exportDialog.endDate')"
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
                      :label="t('common.done')"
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
              <span class="is-income">{{
                t('exportDialog.summaryIncome', {
                  amount: formatCurrency(summaryIncome)
                })
              }}</span>
              <span class="is-expense">{{
                t('exportDialog.summaryExpenses', {
                  amount: formatCurrency(summaryExpense)
                })
              }}</span>
            </div>
            <p class="export-summary__filename">
              {{ t('exportDialog.downloadsAs') }}
              <strong>{{ filename }}</strong>
            </p>
          </template>

          <p v-else class="export-summary__empty">
            {{ t('exportDialog.emptyRange') }}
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
            <p class="export-error__title">
              {{ t('exportDialog.exportFailed') }}
            </p>
            <p class="export-error__message">{{ errorMessage }}</p>
          </div>
        </div>
      </q-card-section>

      <q-card-actions align="right" class="export-dialog__actions">
        <q-btn flat no-caps :label="t('common.cancel')" v-close-popup />
        <q-btn
          v-if="canShare"
          outline
          no-caps
          color="primary"
          icon="share"
          :label="t('exportDialog.shareAction')"
          :aria-label="shareAriaLabel"
          :loading="activeAction === 'share'"
          :disable="!canExport || isExporting"
          @click="handleShare"
        >
          <q-tooltip>{{ t('exportDialog.shareTooltip') }}</q-tooltip>
        </q-btn>
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="file_download"
          :label="exportLabel"
          :loading="activeAction === 'download'"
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
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useUserProfile } from '@/composables/useUserProfile'
import type { ExportFormat, ExportPreset, ExportScope } from '@/types/export'
import {
  buildExportFilename,
  canShareExport,
  collectExportRows,
  collectScopeTransactions,
  downloadExport,
  shareExport,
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

const { t } = useI18n()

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

const formatOptions = computed<
  Array<{
    id: ExportFormat
    label: string
    caption: string
    icon: string
  }>
>(() => [
  {
    id: 'csv',
    label: 'CSV',
    caption: t('exportDialog.csvCaption'),
    icon: 'table_chart'
  },
  {
    id: 'json',
    label: 'JSON',
    caption: t('exportDialog.jsonCaption'),
    icon: 'code'
  }
])

const presetOptions = computed<Array<{ id: ExportPreset; label: string }>>(
  () => [
    { id: 'this-month', label: t('exportDialog.presetThisMonth') },
    { id: 'last-month', label: t('exportDialog.presetLastMonth') },
    { id: 'last-3-months', label: t('exportDialog.presetLast3Months') },
    { id: 'this-year', label: t('exportDialog.presetThisYear') },
    { id: 'all-time', label: t('exportDialog.presetAllTime') }
  ]
)

const initialRange = monthBoundsISO(currentMonthKey())

const scope = ref<ExportScope>('account')
const activePreset = ref<ExportPreset | 'custom'>('this-month')
const fromISO = ref(initialRange.start)
const toISO = ref(initialRange.end)
const activeAction = ref<'download' | 'share' | null>(null)
const isExporting = computed(() => activeAction.value !== null)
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
    return t('exportDialog.accountsOfTotal', {
      included: includedAccounts.value,
      total: accounts.value.length
    })
  }

  return currentAccount.value?.name ?? t('common.activeAccount')
})

const transactionCountLabel = computed(() => {
  const count = rows.value.length
  const unit =
    count === 1
      ? t('common.transactionSingular')
      : t('common.transactionPlural')
  return `${count} ${unit}`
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
const canShare = computed(() => canShareExport(format.value))

const formatLabel = computed(() => (format.value === 'csv' ? 'CSV' : 'JSON'))

const exportLabel = computed(() => {
  return t('exportDialog.exportAction', {
    format: formatLabel.value
  })
})

const shareAriaLabel = computed(() => {
  return t('exportDialog.shareAria', {
    format: formatLabel.value
  })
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

function buildExportContent() {
  return format.value === 'csv'
    ? toCsv(rows.value, showCents.value)
    : toJson(rows.value)
}

async function handleExport() {
  if (!canExport.value || isExporting.value) return

  errorMessage.value = ''
  activeAction.value = 'download'

  try {
    await downloadExport(buildExportContent(), filename.value, format.value)
    closeExportDialog()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  } finally {
    activeAction.value = null
  }
}

async function handleShare() {
  if (!canExport.value || !canShare.value || isExporting.value) return

  errorMessage.value = ''
  activeAction.value = 'share'

  try {
    const result = await shareExport(
      buildExportContent(),
      filename.value,
      format.value
    )
    if (result === 'shared') {
      closeExportDialog()
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : String(error)
  } finally {
    activeAction.value = null
  }
}

watch(isExportDialogOpen, isOpen => {
  errorMessage.value = ''
  activeAction.value = null
  if (!isOpen) return

  scope.value = 'account'
  applyPreset('this-month')
})
</script>

<style scoped lang="scss" src="../css/components/export-dialog.scss"></style>
