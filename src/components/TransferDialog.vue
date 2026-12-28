<template>
  <q-dialog v-model="isTransferDialogOpen">
    <q-card class="transfer-dialog">
      <q-card-section class="transfer-dialog__head">
        <div>
          <p class="eyebrow">{{ t('transfer.eyebrow') }}</p>
          <h3 class="transfer-dialog__title">{{ t('transfer.title') }}</h3>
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

      <q-card-section class="transfer-dialog__body">
        <div v-if="!hasEnoughAccounts" class="transfer-notice" role="status">
          <q-icon name="info_outline" size="20px" aria-hidden="true" />
          <span>{{ t('transfer.needTwoAccounts') }}</span>
        </div>

        <form
          v-else
          class="transfer-form"
          novalidate
          @submit.prevent="handleSubmit"
        >
          <div class="transfer-accounts">
            <div class="transfer-account-box">
              <q-select
                :model-value="draft.fromAccountId"
                class="field"
                outlined
                :options="accounts"
                :label="t('transfer.fromAccount')"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                behavior="menu"
                popup-content-class="field-menu"
                @update:model-value="setFromAccount"
              >
                <template #option="scope">
                  <q-item v-bind="scope.itemProps">
                    <q-item-section avatar class="category-option__avatar">
                      <span
                        class="category-icon"
                        aria-hidden="true"
                        v-html="getCategoryIcon(scope.opt.icon).svg"
                      />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label>{{ scope.opt.name }}</q-item-label>
                      <q-item-label caption>
                        {{ formatCurrency(getAccountBalance(scope.opt.id)) }}
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </template>
                <template #selected-item>
                  <div v-if="fromAccount" class="category-selected">
                    <span
                      class="category-icon category-icon--small"
                      aria-hidden="true"
                      v-html="getCategoryIcon(fromAccount.icon).svg"
                    />
                    <span>{{ fromAccount.name }}</span>
                  </div>
                </template>
              </q-select>
              <p
                v-if="fromAccount"
                class="transfer-account-box__preview"
                :class="{ 'is-negative': fromBalanceAfter < 0 }"
              >
                {{
                  t('transfer.balanceAfter', {
                    amount: formatCurrency(fromBalanceAfter)
                  })
                }}
              </p>
            </div>

            <div class="transfer-swap-row">
              <button
                type="button"
                class="transfer-swap-btn"
                :aria-label="t('transfer.swapAria')"
                @click="swapAccounts"
              >
                <q-icon name="swap_vert" size="18px" aria-hidden="true" />
              </button>
            </div>

            <div class="transfer-account-box">
              <q-select
                :model-value="draft.toAccountId"
                class="field"
                outlined
                :options="accounts"
                :label="t('transfer.toAccount')"
                option-label="name"
                option-value="id"
                emit-value
                map-options
                behavior="menu"
                popup-content-class="field-menu"
                @update:model-value="setToAccount"
              >
                <template #option="scope">
                  <q-item v-bind="scope.itemProps">
                    <q-item-section avatar class="category-option__avatar">
                      <span
                        class="category-icon"
                        aria-hidden="true"
                        v-html="getCategoryIcon(scope.opt.icon).svg"
                      />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label>{{ scope.opt.name }}</q-item-label>
                      <q-item-label caption>
                        {{ formatCurrency(getAccountBalance(scope.opt.id)) }}
                      </q-item-label>
                    </q-item-section>
                  </q-item>
                </template>
                <template #selected-item>
                  <div v-if="toAccount" class="category-selected">
                    <span
                      class="category-icon category-icon--small"
                      aria-hidden="true"
                      v-html="getCategoryIcon(toAccount.icon).svg"
                    />
                    <span>{{ toAccount.name }}</span>
                  </div>
                </template>
              </q-select>
              <p
                v-if="toAccount"
                class="transfer-account-box__preview"
                :class="{ 'is-negative': toBalanceAfter < 0 }"
              >
                {{
                  t('transfer.balanceAfter', {
                    amount: formatCurrency(toBalanceAfter)
                  })
                }}
              </p>
            </div>
          </div>

          <div class="transfer-row">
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

            <q-input
              v-model="draft.date"
              class="field date-field"
              outlined
              :label="t('transactionDialog.date')"
              readonly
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
                  v-model="draft.date"
                  mask="YYYY-MM-DD"
                  color="primary"
                  class="mm-date-picker"
                  minimal
                >
                  <div class="row items-center justify-end q-gutter-sm">
                    <q-btn
                      v-close-popup
                      :label="t('common.today')"
                      color="primary"
                      flat
                      no-caps
                      @click="draft.date = todayISO()"
                    />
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

          <q-input
            v-model="draft.title"
            class="field"
            outlined
            :label="t('transfer.note')"
            :placeholder="t('transfer.notePlaceholder')"
            maxlength="60"
            autocomplete="off"
          />

          <q-btn
            unelevated
            no-caps
            class="submit-btn full-width"
            color="primary"
            icon="swap_horiz"
            :disable="!isDraftValid"
            :label="t('transfer.submit')"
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
import { useTransferDialog } from '@/composables/useTransferDialog'
import { todayISO } from '@/utils/date'
import { formatCurrency } from '@/utils/format'

const emit = defineEmits<{
  transferred: [monthKey: string]
}>()

const { t } = useI18n()
const { accounts, getAccountById, getAccountBalance } = useMoneyManager()

const {
  isTransferDialogOpen,
  draft,
  parsedAmount,
  hasEnoughAccounts,
  isDraftValid,
  swapAccounts,
  setFromAccount,
  setToAccount,
  setAmount,
  submitTransfer
} = useTransferDialog()

const fromAccount = computed(() => getAccountById(draft.fromAccountId))
const toAccount = computed(() => getAccountById(draft.toAccountId))

const effectiveAmount = computed(() => {
  return Number.isFinite(parsedAmount.value) && parsedAmount.value > 0
    ? parsedAmount.value
    : 0
})

const fromBalanceAfter = computed(() => {
  if (!fromAccount.value) return 0
  return getAccountBalance(fromAccount.value.id) - effectiveAmount.value
})

const toBalanceAfter = computed(() => {
  if (!toAccount.value) return 0
  return getAccountBalance(toAccount.value.id) + effectiveAmount.value
})

function handleSubmit() {
  const monthKey = submitTransfer()
  if (!monthKey) return
  emit('transferred', monthKey)
}
</script>

<style scoped lang="scss" src="../css/components/transfer-dialog.scss"></style>
