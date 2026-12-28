<template>
  <q-dialog v-model="isRecurringManagerOpen">
    <q-card class="recurring-manager">
      <q-card-section class="recurring-manager__head">
        <div>
          <p class="eyebrow">{{ t('recurring.eyebrow') }}</p>
          <h3 class="recurring-manager__title">
            {{ t('recurring.title') }}
          </h3>
          <p class="recurring-manager__subtitle">
            {{ t('recurring.subtitle') }}
          </p>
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

      <q-card-section class="recurring-manager__body">
        <ul v-if="rows.length > 0" class="recurring-manager__list">
          <li
            v-for="row in rows"
            :key="row.rule.id"
            class="recurring-manager__item"
            :class="{ 'is-paused': !row.rule.active }"
          >
            <div class="recurring-manager__top">
              <span
                class="category-icon"
                :class="row.rule.type === 'income' ? 'is-income' : 'is-expense'"
                aria-hidden="true"
                v-html="
                  getCategoryIcon(getCategoryIconId(row.rule.categoryId)).svg
                "
              />

              <div class="recurring-manager__meta">
                <p class="recurring-manager__name">{{ row.rule.title }}</p>
                <p class="recurring-manager__account">
                  {{ row.accountName }} · {{ row.categoryName }}
                </p>
              </div>

              <span
                class="recurring-manager__amount"
                :class="row.rule.type === 'income' ? 'is-income' : 'is-expense'"
              >
                {{ formatSignedCurrency(row.rule.amount, row.rule.type) }}
              </span>
            </div>

            <div class="recurring-manager__bottom">
              <div class="recurring-manager__schedule">
                <p class="recurring-manager__schedule-text">
                  {{ row.scheduleSummary }}
                </p>
                <p v-if="row.nextRunLabel" class="recurring-manager__next">
                  {{ t('recurring.nextRun', { date: row.nextRunLabel }) }}
                </p>
                <span v-else class="recurring-manager__status-pill">
                  {{ t('recurring.paused') }}
                </span>
              </div>

              <div class="recurring-manager__row-actions">
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  :icon="row.rule.active ? 'pause' : 'play_arrow'"
                  class="recurring-manager__action"
                  :aria-label="
                    row.rule.active
                      ? t('recurring.pauseAria', { title: row.rule.title })
                      : t('recurring.resumeAria', { title: row.rule.title })
                  "
                  @click="toggleRecurring(row.rule.id)"
                />
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  icon="edit"
                  class="recurring-manager__action"
                  :aria-label="
                    t('recurring.editAria', { title: row.rule.title })
                  "
                  @click="openEditRecurring(row.rule)"
                />
                <q-btn
                  flat
                  round
                  dense
                  size="sm"
                  icon="delete_outline"
                  class="recurring-manager__action recurring-manager__action--delete"
                  :aria-label="
                    t('recurring.deleteAria', { title: row.rule.title })
                  "
                  @click="ruleToDelete = row.rule"
                />
              </div>
            </div>
          </li>
        </ul>

        <div v-else class="recurring-manager__empty">
          <q-icon name="autorenew" size="32px" aria-hidden="true" />
          <p class="recurring-manager__empty-title">
            {{ t('recurring.emptyTitle') }}
          </p>
          <p class="recurring-manager__empty-text">
            {{ t('recurring.emptyText') }}
          </p>
        </div>
      </q-card-section>

      <q-card-actions align="between" class="recurring-manager__actions">
        <q-btn flat no-caps :label="t('common.close')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="add"
          :label="t('recurring.newRecurring')"
          @click="openCreateRecurring"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <DeleteRecurringDialog
    :rule="ruleToDelete"
    @close="ruleToDelete = null"
    @confirm="confirmDelete"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import DeleteRecurringDialog from '@/components/DeleteRecurringDialog.vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringDialog } from '@/composables/useRecurringDialog'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import type { RecurringTransaction } from '@/types/recurring'
import { formatSignedCurrency } from '@/utils/format'
import {
  formatNextOccurrence,
  formatScheduleSummary,
  getNextOccurrence
} from '@/utils/recurring'

const { t, intlLocale } = useI18n()
const { getAccountById, getCategoryIconId, getCategoryName } = useMoneyManager()
const { recurringTransactions, toggleRecurring, removeRecurring } =
  useRecurringTransactions()
const { isRecurringManagerOpen, openCreateRecurring, openEditRecurring } =
  useRecurringDialog()

const ruleToDelete = ref<RecurringTransaction | null>(null)

const rows = computed(() => {
  return recurringTransactions.value.map(rule => {
    const account = getAccountById(rule.accountId)
    const next = getNextOccurrence(rule)

    return {
      rule,
      accountName: account?.name ?? t('common.thisAccount'),
      categoryName: getCategoryName(rule.categoryId),
      scheduleSummary: formatScheduleSummary(rule, intlLocale.value, t),
      nextRunLabel: next ? formatNextOccurrence(next, intlLocale.value) : null
    }
  })
})

function confirmDelete() {
  if (!ruleToDelete.value) return
  removeRecurring(ruleToDelete.value.id)
  ruleToDelete.value = null
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/recurring-manager-dialog.scss"
></style>
