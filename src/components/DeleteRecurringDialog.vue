<template>
  <q-dialog :model-value="rule !== null" @update:model-value="handleVisibility">
    <q-card class="delete-dialog">
      <q-card-section class="delete-dialog__head">
        <div class="delete-dialog__heading">
          <span class="delete-dialog__icon">
            <q-icon name="delete_outline" size="20px" />
          </span>
          <div>
            <p class="eyebrow">{{ t('deleteRecurring.eyebrow') }}</p>
            <h3 class="delete-dialog__title">
              {{ t('deleteRecurring.title') }}
            </h3>
          </div>
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          v-close-popup
          :aria-label="t('deleteRecurring.cancelAria')"
        />
      </q-card-section>

      <q-card-section class="delete-dialog__body">
        <div v-if="rule" class="delete-preview">
          <span
            class="tx-item__icon"
            :class="rule.type === 'income' ? 'is-income' : 'is-expense'"
            aria-hidden="true"
            v-html="getCategoryIcon(getCategoryIconId(rule.categoryId)).svg"
          />
          <div class="delete-preview__body">
            <p class="delete-preview__title">{{ rule.title }}</p>
            <p class="delete-preview__meta">
              {{ scheduleLabel }}
            </p>
          </div>
          <span
            class="tx-item__amount"
            :class="rule.type === 'income' ? 'is-income' : 'is-expense'"
          >
            {{ formatSignedCurrency(rule.amount, rule.type) }}
          </span>
        </div>

        <p class="delete-dialog__warning">
          {{ t('deleteRecurring.warning') }}
        </p>
      </q-card-section>

      <q-card-actions align="right" class="delete-dialog__actions">
        <q-btn flat no-caps :label="t('common.cancel')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="negative"
          icon="delete_outline"
          :label="t('deleteRecurring.confirm')"
          @click="emit('confirm')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { RecurringTransaction } from '@/types/recurring'
import { formatSignedCurrency } from '@/utils/format'
import { formatScheduleSummary } from '@/utils/recurring'

const props = defineProps<{
  rule: RecurringTransaction | null
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()

const { t, intlLocale } = useI18n()
const { getCategoryIconId } = useMoneyManager()

const scheduleLabel = computed(() => {
  if (!props.rule) return ''
  return formatScheduleSummary(props.rule, intlLocale.value, t)
})

function handleVisibility(isOpen: boolean) {
  if (!isOpen) emit('close')
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/delete-transaction-dialog.scss"
></style>
