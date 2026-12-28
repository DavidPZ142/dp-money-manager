<template>
  <router-view />
</template>

<script setup lang="ts">
import { useAutoBackup } from '@/composables/useAutoBackup'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useTheme } from '@/composables/useTheme'

// Initialize persisted or system theme before rendering any route.
useTheme()

// Start checking and executing due recurring transactions automatically.
const { startRecurringScheduler } = useRecurringTransactions()
startRecurringScheduler()

// Start checking for daily 00:00 automatic JSON backups when enabled.
const { startAutoBackupScheduler } = useAutoBackup()
startAutoBackupScheduler()
</script>
