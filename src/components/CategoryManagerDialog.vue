<template>
  <q-dialog v-model="isCategoryManagerOpen">
    <q-card class="category-manager">
      <q-card-section class="category-manager__head">
        <div>
          <p class="eyebrow">{{ t('categoryManager.eyebrow') }}</p>
          <h3 class="category-manager__title">
            {{ t('categoryManager.title') }}
          </h3>
          <p class="category-manager__subtitle">
            {{ t('categoryManager.subtitle') }}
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

      <q-card-section class="category-manager__controls">
        <div
          class="type-switch type-switch--compact"
          role="group"
          :aria-label="t('categoryManager.filterAria')"
        >
          <button
            type="button"
            class="type-switch__option"
            :class="{
              'is-active': categoryManagerType === 'income',
              'is-active--income': categoryManagerType === 'income'
            }"
            :aria-pressed="categoryManagerType === 'income'"
            @click="categoryManagerType = 'income'"
          >
            <q-icon name="south_west" size="16px" />
            {{ t('categoryManager.incomeTab', { count: incomeCount }) }}
          </button>

          <button
            type="button"
            class="type-switch__option"
            :class="{
              'is-active': categoryManagerType === 'expense',
              'is-active--expense': categoryManagerType === 'expense'
            }"
            :aria-pressed="categoryManagerType === 'expense'"
            @click="categoryManagerType = 'expense'"
          >
            <q-icon name="north_east" size="16px" />
            {{ t('categoryManager.expenseTab', { count: expenseCount }) }}
          </button>
        </div>
      </q-card-section>

      <q-card-section class="category-manager__body">
        <ul v-if="categoryRows.length > 0" class="category-manager__list">
          <li
            v-for="category in categoryRows"
            :key="category.id"
            class="category-manager__item"
          >
            <span
              class="category-icon"
              :class="category.type === 'income' ? 'is-income' : 'is-expense'"
              aria-hidden="true"
              v-html="getCategoryIcon(category.icon).svg"
            />

            <div class="category-manager__meta">
              <p class="category-manager__name">{{ category.name }}</p>
              <p class="category-manager__usage">
                {{ formatUsage(category.usageCount) }}
              </p>
            </div>

            <div class="category-manager__row-actions">
              <q-btn
                flat
                round
                dense
                icon="edit"
                size="sm"
                class="category-manager__action"
                :aria-label="
                  t('categoryManager.editAria', { name: category.name })
                "
                @click="handleEdit(category.id, category.type)"
              />
              <q-btn
                v-if="categoryRows.length > 1"
                flat
                round
                dense
                icon="delete_outline"
                size="sm"
                class="category-manager__action category-manager__action--delete"
                :aria-label="
                  t('categoryManager.deleteAria', { name: category.name })
                "
                @click="categoryToDelete = category"
              />
            </div>
          </li>
        </ul>

        <p v-else class="category-manager__empty">
          {{ t('categoryManager.empty') }}
        </p>
      </q-card-section>

      <q-card-actions align="between" class="category-manager__actions">
        <q-btn flat no-caps :label="t('common.close')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          icon="add"
          :label="t('categoryManager.newCategory')"
          @click="handleCreate"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <DeleteCategoryDialog
    :category="categoryToDelete"
    @close="categoryToDelete = null"
    @confirm="confirmDelete"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import DeleteCategoryDialog from '@/components/DeleteCategoryDialog.vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useTransactionDialog } from '@/composables/useTransactionDialog'
import type { Category, TransactionType } from '@/types/transaction'

const { t } = useI18n()

const {
  isCategoryManagerOpen,
  categoryManagerType,
  openCategoryDialog,
  openEditCategory
} = useCategoryDialog()
const {
  incomeCategories,
  expenseCategories,
  getCategoriesByType,
  getCategoryUsageCount,
  removeCategory
} = useMoneyManager()
const { draft } = useTransactionDialog()
const { reassignRecurringCategory } = useRecurringTransactions()

const categoryToDelete = ref<Category | null>(null)

const incomeCount = computed(() => incomeCategories.value.length)
const expenseCount = computed(() => expenseCategories.value.length)

const categoryRows = computed(() =>
  getCategoriesByType(categoryManagerType.value).map(category => ({
    ...category,
    usageCount: getCategoryUsageCount(category.id)
  }))
)

function formatUsage(count: number) {
  if (count === 0) return t('common.unused')
  const unit =
    count === 1
      ? t('common.transactionSingular')
      : t('common.transactionPlural')
  return t('categoryManager.usageCount', { count, unit })
}

function handleCreate() {
  openCategoryDialog(categoryManagerType.value)
}

function handleEdit(id: number, type: TransactionType) {
  openEditCategory(id, type)
}

function confirmDelete(replacementCategoryId?: number) {
  const target = categoryToDelete.value
  if (!target) return

  const removed = removeCategory(target.id, replacementCategoryId)
  if (!removed) return

  const fallback =
    replacementCategoryId ?? getCategoriesByType(target.type)[0]?.id ?? null
  if (fallback !== null) {
    reassignRecurringCategory(target.id, fallback)
  }

  if (draft.categoryId === target.id) {
    draft.categoryId = fallback
  }

  categoryToDelete.value = null
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/category-manager-dialog.scss"
></style>
