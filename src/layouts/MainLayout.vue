<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-toolbar-title class="app-title">{{
          t('app.title')
        }}</q-toolbar-title>

        <button
          type="button"
          class="app-header__badge"
          :aria-label="t('app.editProfileAria')"
          @click="openProfileDialog"
        >
          <span
            class="app-header__avatar"
            aria-hidden="true"
            v-html="badgeAvatar.svg"
          />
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
import { getProfileIcon } from '@/constants/profileIcons'
import { useI18n } from '@/composables/useI18n'
import { useUserProfile } from '@/composables/useUserProfile'

const { t } = useI18n()
const { profileName, profileIcon, openProfileDialog } = useUserProfile()

const badgeName = computed(() => profileName.value || t('app.personalFallback'))
const badgeAvatar = computed(() => getProfileIcon(profileIcon.value))
</script>

<style scoped lang="scss" src="../css/layouts/main-layout.scss"></style>
