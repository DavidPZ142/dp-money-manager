<template>
  <q-dialog v-model="isTransactionDialogOpen">
    <q-card class="transaction-dialog">
      <q-card-section class="transaction-dialog__head">
        <div>
          <p class="eyebrow">
            {{
              isEditing
                ? t('transactionDialog.eyebrowEdit')
                : t('transactionDialog.eyebrowNew')
            }}
          </p>
          <h3 class="transaction-dialog__title">
            {{
              isEditing
                ? t('transactionDialog.titleEdit')
                : t('transactionDialog.titleNew')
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

      <q-card-section class="transaction-dialog__body">
        <form
          class="quick-form quick-form--dialog"
          novalidate
          @submit.prevent="handleSubmit"
        >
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
              @click="draft.type = 'income'"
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
              @click="draft.type = 'expense'"
            >
              <q-icon name="north_east" size="18px" />
              {{ t('common.expense') }}
            </button>
          </div>

          <q-select
            v-model="draft.accountId"
            class="field"
            outlined
            :options="accountOptions"
            :label="t('transactionDialog.account')"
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
                    aria-hidden="true"
                    v-html="getCategoryIcon(scope.opt.icon).svg"
                  />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ scope.opt.name }}</q-item-label>
                  <q-item-label
                    caption
                    class="account-option__balance"
                    :class="{ 'is-negative': scope.opt.balance < 0 }"
                  >
                    {{ formatCurrency(scope.opt.balance) }}
                  </q-item-label>
                </q-item-section>
              </q-item>
            </template>

            <template #selected-item>
              <div v-if="selectedAccount" class="category-selected">
                <span
                  class="category-icon category-icon--small"
                  aria-hidden="true"
                  v-html="getCategoryIcon(selectedAccount.icon).svg"
                />
                <span>{{ selectedAccount.name }}</span>
              </div>
            </template>
          </q-select>

          <q-input
            v-model="draft.title"
            class="field"
            outlined
            :label="t('transactionDialog.description')"
            :placeholder="t('transactionDialog.descriptionPlaceholder')"
            maxlength="60"
            autocomplete="off"
          />

          <div class="field-row">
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

            <template #no-option>
              <q-item>
                <q-item-section class="text-grey-7">
                  {{ t('transactionDialog.noCategories') }}
                </q-item-section>
              </q-item>
            </template>
          </q-select>

          <div class="category-hint">
            <q-btn
              flat
              dense
              no-caps
              size="sm"
              icon="add"
              :label="t('transactionDialog.newCategory')"
              class="category-hint__btn"
              @click="openCategoryDialog(draft.type)"
            />
            <span class="category-hint__sep" aria-hidden="true">·</span>
            <q-btn
              flat
              dense
              no-caps
              size="sm"
              icon="edit"
              :label="t('transactionDialog.manage')"
              class="category-hint__btn"
              @click="openCategoryManager(draft.type)"
            />
          </div>

          <q-btn
            unelevated
            no-caps
            class="submit-btn full-width"
            :color="draft.type === 'income' ? 'positive' : 'negative'"
            :disable="!isDraftValid"
            :icon="
              isEditing ? 'save' : draft.type === 'income' ? 'add' : 'remove'
            "
            :label="
              isEditing
                ? t('common.saveChanges')
                : draft.type === 'income'
                  ? t('transactionDialog.addIncome')
                  : t('transactionDialog.addExpense')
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
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useTransactionDialog } from '@/composables/useTransactionDialog'
import { todayISO } from '@/utils/date'
import { formatCurrency } from '@/utils/format'
import type { TransactionType } from '@/types/transaction'

const emit = defineEmits<{
  created: [monthKey: string, type: TransactionType]
  updated: [monthKey: string]
}>()

const { t } = useI18n()
const { accounts, getAccountBalance } = useMoneyManager()
const { openCategoryDialog, openCategoryManager } = useCategoryDialog()

const {
  isTransactionDialogOpen,
  isEditing,
  draft,
  isDraftValid,
  categoryOptions,
  selectedCategory,
  selectedAccount,
  setAmount,
  submitTransaction
} = useTransactionDialog()

const accountOptions = computed(() =>
  accounts.value.map(account => ({
    ...account,
    balance: getAccountBalance(account.id)
  }))
)

function handleSubmit() {
  const wasEditing = isEditing.value
  const submittedType = draft.type
  const monthKey = submitTransaction()

  if (!monthKey) return
  if (wasEditing) {
    emit('updated', monthKey)
  } else {
    emit('created', monthKey, submittedType)
  }
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/transaction-dialog.scss"
></style>
