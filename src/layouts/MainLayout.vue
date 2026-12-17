<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-toolbar-title class="app-title">Money Manager</q-toolbar-title>

        <button
          type="button"
          class="app-header__badge"
          aria-label="Edit profile"
          @click="openProfileDialog"
        >
          <q-icon name="person" size="14px" />
          <span class="app-header__name">{{ badgeName }}</span>
        </button>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

    <ProfileDialog />
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ProfileDialog from '@/components/ProfileDialog.vue'
import { useUserProfile } from '@/composables/useUserProfile'

const { profileName, openProfileDialog } = useUserProfile()

const badgeName = computed(() => profileName.value || 'Personal')
</script>

<style scoped lang="scss" src="../css/layouts/main-layout.scss"></style>
