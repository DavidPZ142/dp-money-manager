<template>
  <q-dialog v-model="isCategoryDialogOpen">
    <q-card class="category-dialog">
      <q-card-section class="category-dialog__head">
        <div>
          <p class="eyebrow">{{ t('categoryDialog.eyebrow') }}</p>
          <h3 class="category-dialog__title">{{ dialogTitle }}</h3>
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

      <q-card-section class="category-dialog__body">
        <div
          v-if="!isEditing"
          class="type-switch type-switch--compact"
          role="group"
          :aria-label="t('categoryDialog.typeAria')"
        >
          <button
            type="button"
            class="type-switch__option"
            :class="{
              'is-active': categoryDialogType === 'income',
              'is-active--income': categoryDialogType === 'income'
            }"
            :aria-pressed="categoryDialogType === 'income'"
            @click="categoryDialogType = 'income'"
          >
            <q-icon name="south_west" size="16px" />
            {{ t('common.income') }}
          </button>

          <button
            type="button"
            class="type-switch__option"
            :class="{
              'is-active': categoryDialogType === 'expense',
              'is-active--expense': categoryDialogType === 'expense'
            }"
            :aria-pressed="categoryDialogType === 'expense'"
            @click="categoryDialogType = 'expense'"
          >
            <q-icon name="north_east" size="16px" />
            {{ t('common.expense') }}
          </button>
        </div>

        <div v-else class="category-dialog__type-badge">
          <span
            class="category-dialog__type-pill"
            :class="
              categoryDialogType === 'income' ? 'is-income' : 'is-expense'
            "
          >
            <q-icon
              :name="
                categoryDialogType === 'income' ? 'south_west' : 'north_east'
              "
              size="14px"
            />
            {{
              categoryDialogType === 'income'
                ? t('common.income')
                : t('common.expense')
            }}
          </span>
        </div>

        <q-input
          v-model="categoryName"
          class="field"
          outlined
          :label="t('categoryDialog.name')"
          maxlength="24"
          autocomplete="off"
          @update:model-value="categoryError = ''"
          @keyup.enter="saveCategory"
        />

        <div>
          <p class="category-dialog__label">{{ t('categoryDialog.icon') }}</p>
          <div
            class="icon-picker"
            role="radiogroup"
            :aria-label="t('categoryDialog.iconAria')"
          >
            <button
              v-for="icon in CATEGORY_ICONS"
              :key="icon.id"
              type="button"
              class="icon-picker__option"
              :class="{ 'is-selected': categoryIcon === icon.id }"
              :aria-label="categoryIconLabel(icon.id, icon.label)"
              :aria-pressed="categoryIcon === icon.id"
              @click="categoryIcon = icon.id"
            >
              <span
                class="category-icon"
                :class="
                  categoryDialogType === 'income' ? 'is-income' : 'is-expense'
                "
                aria-hidden="true"
                v-html="icon.svg"
              />
            </button>
          </div>
        </div>

        <p v-if="categoryError" class="category-dialog__error">
          {{ categoryError }}
        </p>
      </q-card-section>

      <q-card-actions align="right" class="category-dialog__actions">
        <q-btn flat no-caps :label="t('common.cancel')" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          :label="submitLabel"
          :disable="!canSubmit"
          @click="saveCategory"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CATEGORY_ICONS } from '@/constants/categoryIcons'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useTransactionDialog } from '@/composables/useTransactionDialog'

const { t, categoryIconLabel } = useI18n()

const {
  isCategoryDialogOpen,
  categoryDialogMode,
  categoryDialogType,
  categoryDialogTargetId,
  closeCategoryDialog
} = useCategoryDialog()
const { addCategory, updateCategory, getCategoryById, hasCategory } =
  useMoneyManager()
const { draft } = useTransactionDialog()

const categoryName = ref('')
const categoryIcon = ref('other')
const categoryError = ref('')

const isEditing = computed(() => categoryDialogMode.value === 'edit')
const dialogTitle = computed(() =>
  isEditing.value ? t('categoryDialog.titleEdit') : t('categoryDialog.titleNew')
)
const submitLabel = computed(() =>
  isEditing.value ? t('common.saveChanges') : t('categoryDialog.saveCategory')
)

const targetCategory = computed(() => {
  if (!isEditing.value || categoryDialogTargetId.value === null) {
    return undefined
  }
  return getCategoryById(categoryDialogTargetId.value)
})

const normalizedInputName = computed(() =>
  categoryName.value.trim().replace(/\s+/g, ' ')
)

const hasChanges = computed(() => {
  if (!isEditing.value) return true
  if (!targetCategory.value) return false
  return (
    normalizedInputName.value !== targetCategory.value.name ||
    categoryIcon.value !== targetCategory.value.icon
  )
})

const canSubmit = computed(() => {
  return normalizedInputName.value.length > 0 && hasChanges.value
})

watch(
  () => isCategoryDialogOpen.value,
  isOpen => {
    if (!isOpen) return

    if (isEditing.value && targetCategory.value) {
      categoryDialogType.value = targetCategory.value.type
      categoryName.value = targetCategory.value.name
      categoryIcon.value = targetCategory.value.icon
    } else {
      categoryName.value = ''
      categoryIcon.value =
        categoryDialogType.value === 'income' ? 'salary' : 'other'
    }
    categoryError.value = ''
  }
)

watch(
  () => categoryDialogType.value,
  type => {
    if (isCategoryDialogOpen.value && !isEditing.value) {
      categoryIcon.value = type === 'income' ? 'salary' : 'other'
      categoryError.value = ''
    }
  }
)

function saveCategory() {
  const name = normalizedInputName.value
  if (!name || !hasChanges.value) return

  const targetId = isEditing.value ? categoryDialogTargetId.value : null

  if (hasCategory(name, categoryDialogType.value, targetId ?? undefined)) {
    categoryError.value = t('categoryDialog.duplicateError')
    return
  }

  if (isEditing.value) {
    const saved =
      targetId !== null &&
      updateCategory(targetId, {
        name,
        icon: categoryIcon.value
      })

    if (!saved) {
      categoryError.value = t('categoryDialog.updateError')
      return
    }

    closeCategoryDialog()
    return
  }

  const created = addCategory(
    name,
    categoryDialogType.value,
    categoryIcon.value
  )
  if (!created) {
    categoryError.value = t('categoryDialog.createError')
    return
  }

  if (draft.type === categoryDialogType.value) {
    draft.categoryId = created.id
  }

  closeCategoryDialog()
}
</script>

<style scoped lang="scss" src="../css/components/category-dialog.scss"></style>
