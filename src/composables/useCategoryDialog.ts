import { ref } from 'vue'
import type { TransactionType } from '@/types/transaction'

export type CategoryDialogMode = 'create' | 'edit'

const isCategoryManagerOpen = ref(false)
const categoryManagerType = ref<TransactionType>('expense')

const isCategoryDialogOpen = ref(false)
const categoryDialogMode = ref<CategoryDialogMode>('create')
const categoryDialogType = ref<TransactionType>('income')
const categoryDialogTargetId = ref<number | null>(null)

export function useCategoryDialog() {
  function openCategoryManager(type: TransactionType = 'expense') {
    categoryManagerType.value = type
    isCategoryManagerOpen.value = true
  }

  function closeCategoryManager() {
    isCategoryManagerOpen.value = false
  }

  function openCategoryDialog(type: TransactionType = 'income') {
    categoryDialogMode.value = 'create'
    categoryDialogTargetId.value = null
    categoryDialogType.value = type
    isCategoryDialogOpen.value = true
  }

  function openEditCategory(id: number, type: TransactionType) {
    categoryDialogMode.value = 'edit'
    categoryDialogTargetId.value = id
    categoryDialogType.value = type
    isCategoryDialogOpen.value = true
  }

  function closeCategoryDialog() {
    isCategoryDialogOpen.value = false
  }

  return {
    isCategoryManagerOpen,
    categoryManagerType,
    isCategoryDialogOpen,
    categoryDialogMode,
    categoryDialogType,
    categoryDialogTargetId,
    openCategoryManager,
    closeCategoryManager,
    openCategoryDialog,
    openEditCategory,
    closeCategoryDialog
  }
}
