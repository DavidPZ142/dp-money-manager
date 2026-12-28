<template>
  <q-dialog
    :model-value="category !== null"
    @update:model-value="handleVisibility"
  >
    <q-card class="delete-category-dialog">
      <q-card-section class="delete-category-dialog__head">
        <div class="delete-category-dialog__heading">
          <span class="delete-category-dialog__icon">
            <q-icon name="delete_outline" size="20px" />
          </span>
          <div>
            <p class="eyebrow">{{ t('deleteCategory.eyebrow') }}</p>
            <h3 class="delete-category-dialog__title">
              {{ t('deleteCategory.title') }}
            </h3>
          </div>
        </div>
        <q-btn
          flat
          round
          dense
          icon="close"
          v-close-popup
          :aria-label="t('deleteCategory.cancelAria')"
        />
      </q-card-section>

      <q-card-section class="delete-category-dialog__body">
        <div v-if="category" class="delete-category-preview">
          <span
            class="category-icon"
            :class="category.type === 'income' ? 'is-income' : 'is-expense'"
            aria-hidden="true"
            v-html="getCategoryIcon(category.icon).svg"
          />
          <div class="delete-category-preview__body">
            <p class="delete-category-preview__name">{{ category.name }}</p>
            <p class="delete-category-preview__meta">
              {{
                category.type === 'income'
                  ? t('common.income')
                  : t('common.expense')
              }}
              · {{ usageLabel }}
            </p>
          </div>
        </div>

        <p class="delete-category-dialog__warning">{{ warning }}</p>

        <q-select
          v-if="usageCount > 0 && replacementOptions.length > 0"
          v-model="replacementId"
          class="field"
          outlined
          :options="replacementOptions"
          :label="t('deleteCategory.moveToLabel')"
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
                    category?.type === 'income' ? 'is-income' : 'is-expense'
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
            <div v-if="selectedReplacement" class="delete-category-selected">
              <span
                class="category-icon category-icon--small"
                :class="
                  category?.type === 'income' ? 'is-income' : 'is-expense'
                "
                aria-hidden="true"
                v-html="getCategoryIcon(selectedReplacement.icon).svg"
              />
              <span>{{ selectedReplacement.name }}</span>
            </div>
          </template>
        </q-select>
      </q-card-section>

      <q-card-actions align="right" class="delete-category-dialog__actions">
        <q-btn flat no-caps :label="t('common.cancel')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="negative"
          icon="delete_outline"
          :label="t('deleteCategory.confirm')"
          :disable="!canConfirm"
          @click="handleConfirm"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getCategoryIcon } from '@/constants/categoryIcons'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import type { Category } from '@/types/transaction'

const props = defineProps<{
  category: Category | null
}>()

const emit = defineEmits<{
  close: []
  confirm: [replacementCategoryId?: number]
}>()

const { t } = useI18n()
const { getCategoriesByType, getCategoryUsageCount } = useMoneyManager()

const replacementId = ref<number | null>(null)

const usageCount = computed(() => {
  return props.category ? getCategoryUsageCount(props.category.id) : 0
})

const transactionUnit = computed(() =>
  usageCount.value === 1
    ? t('common.transactionSingular')
    : t('common.transactionPlural')
)

const usageLabel = computed(() => {
  const count = usageCount.value
  if (count === 0) return t('common.unused')
  return `${count} ${transactionUnit.value}`
})

const replacementOptions = computed(() => {
  if (!props.category) return []
  return getCategoriesByType(props.category.type).filter(
    item => item.id !== props.category?.id
  )
})

const selectedReplacement = computed(() => {
  return (
    replacementOptions.value.find(item => item.id === replacementId.value) ??
    null
  )
})

const canConfirm = computed(() => {
  if (!props.category || replacementOptions.value.length === 0) return false
  if (usageCount.value > 0) return replacementId.value !== null
  return true
})

const warning = computed(() => {
  const count = usageCount.value

  if (count === 0) {
    return t('deleteCategory.warningEmpty')
  }

  return t('deleteCategory.warningWithTx', {
    count,
    unit: transactionUnit.value
  })
})

watch(
  () => props.category,
  category => {
    if (!category) {
      replacementId.value = null
      return
    }

    const firstOption = replacementOptions.value[0]
    replacementId.value = firstOption ? firstOption.id : null
  }
)

function handleVisibility(isOpen: boolean) {
  if (!isOpen) emit('close')
}

function handleConfirm() {
  if (!canConfirm.value) return
  emit(
    'confirm',
    usageCount.value > 0 ? (replacementId.value ?? undefined) : undefined
  )
}
</script>

<style
  scoped
  lang="scss"
  src="../css/components/delete-category-dialog.scss"
></style>
