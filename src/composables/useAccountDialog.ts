import { ref } from 'vue'

export type AccountDialogMode = 'create' | 'edit'

const isAccountDialogOpen = ref(false)
const accountDialogMode = ref<AccountDialogMode>('create')
const accountDialogTargetId = ref<number | null>(null)

export function useAccountDialog() {
  function openCreateAccount() {
    accountDialogMode.value = 'create'
    accountDialogTargetId.value = null
    isAccountDialogOpen.value = true
  }

  function openEditAccount(id: number) {
    accountDialogMode.value = 'edit'
    accountDialogTargetId.value = id
    isAccountDialogOpen.value = true
  }

  function closeAccountDialog() {
    isAccountDialogOpen.value = false
  }

  return {
    isAccountDialogOpen,
    accountDialogMode,
    accountDialogTargetId,
    openCreateAccount,
    openEditAccount,
    closeAccountDialog
  }
}
