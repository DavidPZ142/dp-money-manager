<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <div class="app-header__month">
          <MonthSwitcher />
        </div>

        <div class="app-header__actions">
          <button
            type="button"
            class="app-header__theme-toggle"
            :class="{ 'is-dark': isDark }"
            :aria-label="
              isDark ? t('app.switchToLightAria') : t('app.switchToDarkAria')
            "
            :aria-pressed="isDark"
            @click="toggleTheme"
          >
            <q-icon
              :name="isDark ? 'light_mode' : 'dark_mode'"
              size="20px"
              class="app-header__theme-icon"
              aria-hidden="true"
            />
            <q-tooltip :offset="[0, 8]">
              {{ isDark ? t('app.lightMode') : t('app.darkMode') }}
            </q-tooltip>
          </button>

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
            <span class="app-header__name app-header__name--full">
              {{ badgeName }}
            </span>
            <span class="app-header__name app-header__name--compact">
              {{ badgeNameCompact }}
            </span>
          </button>
        </div>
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
import MonthSwitcher from '@/components/MonthSwitcher.vue'
import ProfileDialog from '@/components/ProfileDialog.vue'
import { getProfileIcon } from '@/constants/profileIcons'
import { useI18n } from '@/composables/useI18n'
import { useTheme } from '@/composables/useTheme'
import { useUserProfile } from '@/composables/useUserProfile'

const { t } = useI18n()
const { isDark, toggleTheme } = useTheme()
const { profileName, profileIcon, openProfileDialog } = useUserProfile()

const SHORT_MOBILE_NAME_MAX = 8

const badgeName = computed(() => profileName.value || t('app.personalFallback'))
const badgeNameCompact = computed(() => {
  const name = badgeName.value.trim()
  if (name.length <= SHORT_MOBILE_NAME_MAX) return name
  return name.charAt(0).toUpperCase()
})
const badgeAvatar = computed(() => getProfileIcon(profileIcon.value))
</script>

<style scoped lang="scss" src="../css/layouts/main-layout.scss"></style>
