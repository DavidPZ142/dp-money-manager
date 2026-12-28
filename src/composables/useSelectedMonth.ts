import { ref } from 'vue'
import { currentMonthKey, shiftMonthKey } from '@/utils/date'

const currentMonth = currentMonthKey()
const selectedMonth = ref(currentMonth)

export function useSelectedMonth() {
  function selectMonth(monthKey: string) {
    selectedMonth.value = monthKey
  }

  function shiftSelectedMonth(delta: number) {
    selectedMonth.value = shiftMonthKey(selectedMonth.value, delta)
  }

  return {
    currentMonth,
    selectedMonth,
    selectMonth,
    shiftSelectedMonth
  }
}
