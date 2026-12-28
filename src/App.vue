<template>
  <router-view />
</template>

<script setup lang="ts">
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useTheme } from '@/composables/useTheme'

// Initialize persisted or system theme before rendering any route.
useTheme()

// Start checking and executing due recurring transactions automatically.
const { startRecurringScheduler } = useRecurringTransactions()
startRecurringScheduler()
</script>
