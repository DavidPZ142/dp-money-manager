<template>
  <router-view />
  <SplashIntro v-if="showSplashIntro" />
</template>

<script setup lang="ts">
import SplashIntro from '@/components/SplashIntro.vue'
import { useAutoBackup } from '@/composables/useAutoBackup'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
import { useTheme } from '@/composables/useTheme'
import { useUserProfile } from '@/composables/useUserProfile'

// Initialize persisted or system theme before rendering any route.
useTheme()

const { showSplashIntro } = useUserProfile()

// Start checking and executing due recurring transactions automatically.
const { startRecurringScheduler } = useRecurringTransactions()
startRecurringScheduler()

// Start checking for daily 00:00 automatic JSON backups when enabled.
const { startAutoBackupScheduler } = useAutoBackup()
startAutoBackupScheduler()
</script>
