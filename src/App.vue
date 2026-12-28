<template>
  <router-view />
</template>

<script setup lang="ts">
import { useTheme } from '@/composables/useTheme'

// Initialize persisted or system theme before rendering any route.
useTheme()
</script>
