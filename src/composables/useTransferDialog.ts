import { computed, reactive, ref } from 'vue'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { isoToEpoch, todayISO } from '@/utils/date'

const isTransferDialogOpen = ref(false)

const draft = reactive({
  fromAccountId: 1,
  toAccountId: 2,
  amount: '',
  title: '',
  date: todayISO()
})

function formatAmountInput(raw: string) {
  const sanitized = raw.replace(/[^\d.]/g, '')
  if (!sanitized) return ''

  const dotIndex = sanitized.indexOf('.')
  let integerPart = dotIndex === -1 ? sanitized : sanitized.slice(0, dotIndex)
  const decimalPart =
    dotIndex === -1
      ? null
      : sanitized
          .slice(dotIndex + 1)
          .replace(/\./g, '')
          .slice(0, 2)

  integerPart = integerPart.replace(/^0+(?=\d)/, '')
  if (!integerPart && decimalPart !== null) {
    integerPart = '0'
  }

  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

  return decimalPart === null
    ? formattedInteger
    : `${formattedInteger}.${decimalPart}`
}

export function useTransferDialog() {
  const { accounts, currentAccountId, transferBetweenAccounts } =
    useMoneyManager()

  const parsedAmount = computed(() => {
    return Number.parseFloat(String(draft.amount).replace(/,/g, ''))
  })

  const hasEnoughAccounts = computed(() => accounts.value.length >= 2)

  const isDraftValid = computed(() => {
    return (
      hasEnoughAccounts.value &&
      draft.fromAccountId !== draft.toAccountId &&
      Number.isFinite(parsedAmount.value) &&
      parsedAmount.value > 0 &&
      draft.date.length > 0 &&
      accounts.value.some(account => account.id === draft.fromAccountId) &&
      accounts.value.some(account => account.id === draft.toAccountId)
    )
  })

  function openTransferDialog() {
    const activeId = currentAccountId.value
    const otherAccount = accounts.value.find(account => account.id !== activeId)

    draft.fromAccountId = activeId
    draft.toAccountId = otherAccount?.id ?? activeId
    draft.amount = ''
    draft.title = ''
    draft.date = todayISO()
    isTransferDialogOpen.value = true
  }

  function closeTransferDialog() {
    isTransferDialogOpen.value = false
  }

  function swapAccounts() {
    const prevFrom = draft.fromAccountId
    draft.fromAccountId = draft.toAccountId
    draft.toAccountId = prevFrom
  }

  function setFromAccount(id: number) {
    if (id === draft.toAccountId) {
      draft.toAccountId = draft.fromAccountId
    }
    draft.fromAccountId = id
  }

  function setToAccount(id: number) {
    if (id === draft.fromAccountId) {
      draft.fromAccountId = draft.toAccountId
    }
    draft.toAccountId = id
  }

  function setAmount(raw: string | number | null) {
    draft.amount = formatAmountInput(raw === null ? '' : String(raw))
  }

  function submitTransfer() {
    const dateEpoch = isoToEpoch(draft.date)
    if (!isDraftValid.value || dateEpoch === null) return null

    const result = transferBetweenAccounts({
      fromAccountId: draft.fromAccountId,
      toAccountId: draft.toAccountId,
      amount: parsedAmount.value,
      title: draft.title,
      date: dateEpoch
    })

    if (!result) return null

    isTransferDialogOpen.value = false
    return result.monthKey
  }

  return {
    isTransferDialogOpen,
    draft,
    parsedAmount,
    hasEnoughAccounts,
    isDraftValid,
    openTransferDialog,
    closeTransferDialog,
    swapAccounts,
    setFromAccount,
    setToAccount,
    setAmount,
    submitTransfer
  }
}
