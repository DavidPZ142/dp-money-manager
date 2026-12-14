<template>
  <q-dialog v-model="isCategoryDialogOpen">
    <q-card class="category-dialog">
      <q-card-section class="category-dialog__head">
        <div>
          <p class="eyebrow">Categories</p>
          <h3 class="category-dialog__title">Add category</h3>
        </div>
        <q-btn flat round dense icon="close" v-close-popup aria-label="Close" />
      </q-card-section>

      <q-card-section class="category-dialog__body">
        <div
          class="type-switch type-switch--compact"
          role="group"
          aria-label="Category type"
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
            Income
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
            Expense
          </button>
        </div>

        <q-input
          v-model="newCategoryName"
          class="field"
          outlined
          label="Category name"
          maxlength="24"
          autocomplete="off"
        />

        <div>
          <p class="category-dialog__label">Icon</p>
          <div class="icon-picker" role="radiogroup" aria-label="Category icon">
            <button
              v-for="icon in CATEGORY_ICONS"
              :key="icon.id"
              type="button"
              class="icon-picker__option"
              :class="{ 'is-selected': newCategoryIcon === icon.id }"
              :aria-label="icon.label"
              :aria-pressed="newCategoryIcon === icon.id"
              @click="newCategoryIcon = icon.id"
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

        <p v-if="categoryError" class="category-dialog__error">{{
          categoryError
        }}</p>
      </q-card-section>

      <q-card-actions align="right" class="category-dialog__actions">
        <q-btn flat no-caps label="Cancel" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          label="Save category"
          :disable="newCategoryName.trim().length === 0"
          @click="saveCategory"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { CATEGORY_ICONS } from '@/constants/categoryIcons'
import { useCategoryDialog } from '@/composables/useCategoryDialog'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useTransactionDialog } from '@/composables/useTransactionDialog'

const { isCategoryDialogOpen, categoryDialogType } = useCategoryDialog()
const { addCategory, getCategoriesByType } = useMoneyManager()
const { draft } = useTransactionDialog()

const newCategoryName = ref('')
const newCategoryIcon = ref('other')
const categoryError = ref('')

watch(
  () => isCategoryDialogOpen.value,
  isOpen => {
    if (isOpen) {
      newCategoryName.value = ''
      newCategoryIcon.value =
        categoryDialogType.value === 'income' ? 'salary' : 'other'
      categoryError.value = ''
    }
  }
)

watch(
  () => categoryDialogType.value,
  type => {
    if (isCategoryDialogOpen.value) {
      newCategoryIcon.value = type === 'income' ? 'salary' : 'other'
      categoryError.value = ''
    }
  }
)

function saveCategory() {
  const name = newCategoryName.value.trim()
  if (!name) return

  const exists = getCategoriesByType(categoryDialogType.value).some(
    category => {
      return category.name.toLowerCase() === name.toLowerCase()
    }
  )

  if (exists) {
    categoryError.value = 'This category already exists for the selected type.'
    return
  }

  const created = addCategory(
    name,
    categoryDialogType.value,
    newCategoryIcon.value
  )
  if (!created) {
    categoryError.value = 'Could not create the category.'
    return
  }

  if (draft.type === categoryDialogType.value) {
    draft.categoryId = created.id
  }

  isCategoryDialogOpen.value = false
}
</script>

<style scoped lang="scss" src="../css/components/category-dialog.scss"></style>
