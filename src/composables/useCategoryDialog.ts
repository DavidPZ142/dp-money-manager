import { ref } from 'vue'
import type { TransactionType } from '@/types/transaction'

const isCategoryDialogOpen = ref(false)
const categoryDialogType = ref<TransactionType>('income')

export function useCategoryDialog() {
  function openCategoryDialog(type: TransactionType = 'income') {
    categoryDialogType.value = type
    isCategoryDialogOpen.value = true
  }

  function closeCategoryDialog() {
    isCategoryDialogOpen.value = false
  }

  return {
    isCategoryDialogOpen,
    categoryDialogType,
    openCategoryDialog,
    closeCategoryDialog
  }
}
