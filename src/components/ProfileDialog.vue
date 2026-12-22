<template>
  <q-dialog
    :model-value="isProfileDialogOpen"
    :persistent="isOnboarding"
    :no-esc-dismiss="isOnboarding"
    :no-backdrop-dismiss="isOnboarding"
    @update:model-value="handleVisibility"
    @show="focusNameInput"
  >
    <q-card class="profile-dialog">
      <q-card-section class="profile-dialog__head">
        <div class="profile-dialog__heading">
          <span
            class="profile-dialog__icon"
            aria-hidden="true"
            v-html="selectedIconOption.svg"
          />
          <div>
            <p class="eyebrow">Profile</p>
            <h3 class="profile-dialog__title">{{ dialogTitle }}</h3>
          </div>
        </div>
        <q-btn
          v-if="!isOnboarding"
          flat
          round
          dense
          icon="close"
          aria-label="Close"
          @click="closeProfileDialog"
        />
      </q-card-section>

      <q-card-section class="profile-dialog__body">
        <p class="profile-dialog__copy">{{ dialogCopy }}</p>

        <q-input
          ref="nameInput"
          v-model="nameDraft"
          class="field"
          outlined
          label="Your name"
          :maxlength="PROFILE_NAME_MAX_LENGTH"
          autocomplete="name"
          @keyup.enter="saveProfile"
        />

        <div class="profile-dialog__avatar-section">
          <div class="profile-dialog__avatar-head">
            <p class="eyebrow profile-dialog__avatar-label">Avatar</p>
            <span class="profile-dialog__avatar-name">
              {{ selectedIconOption.label }}
            </span>
          </div>
          <div
            class="icon-picker profile-icon-picker"
            role="radiogroup"
            aria-label="Profile avatar"
          >
            <button
              v-for="icon in PROFILE_ICONS"
              :key="icon.id"
              type="button"
              class="icon-picker__option profile-icon-picker__option"
              :class="{ 'is-selected': iconDraft === icon.id }"
              :aria-label="icon.label"
              :aria-pressed="iconDraft === icon.id"
              @click="iconDraft = icon.id"
            >
              <span
                class="profile-icon-picker__svg"
                aria-hidden="true"
                v-html="icon.svg"
              />
            </button>
          </div>
        </div>

        <template v-if="!isOnboarding">
          <hr class="profile-dialog__divider" />

          <div class="profile-dialog__settings">
            <p class="eyebrow profile-dialog__settings-title">Settings</p>

            <button
              type="button"
              role="switch"
              class="setting-row"
              :aria-checked="showCentsDraft"
              @click="showCentsDraft = !showCentsDraft"
            >
              <span class="setting-row__icon" aria-hidden="true">
                <q-icon name="payments" size="18px" />
              </span>

              <span class="setting-row__content">
                <span class="setting-row__title-line">
                  <span class="setting-row__title">Show cents</span>
                  <span
                    class="setting-row__preview"
                    :class="{ 'setting-row__preview--active': showCentsDraft }"
                  >
                    {{ showCentsDraft ? '$12.34' : '$12' }}
                  </span>
                </span>
                <span class="setting-row__copy">
                  Display decimals in amounts and exports.
                </span>
              </span>

              <span
                class="setting-switch"
                :class="{ 'setting-switch--on': showCentsDraft }"
                aria-hidden="true"
              >
                <span class="setting-switch__thumb" />
              </span>
            </button>
          </div>
        </template>
      </q-card-section>

      <q-card-actions align="right" class="profile-dialog__actions">
        <q-btn
          v-if="!isOnboarding"
          flat
          no-caps
          label="Cancel"
          @click="closeProfileDialog"
        />
        <q-btn
          unelevated
          no-caps
          color="primary"
          :label="submitLabel"
          :disable="nameDraft.trim().length === 0"
          @click="saveProfile"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { QInput } from 'quasar'
import {
  DEFAULT_PROFILE_ICON,
  PROFILE_ICONS,
  getProfileIcon
} from '@/constants/profileIcons'
import {
  PROFILE_NAME_MAX_LENGTH,
  useUserProfile
} from '@/composables/useUserProfile'

const {
  profileName,
  profileIcon,
  showCents,
  hasProfile,
  profileDialogMode,
  isProfileDialogOpen,
  setProfileName,
  setProfileIcon,
  setShowCents,
  closeProfileDialog
} = useUserProfile()

const nameInput = ref<QInput | null>(null)
const nameDraft = ref('')
const iconDraft = ref(DEFAULT_PROFILE_ICON)
const showCentsDraft = ref(false)

const selectedIconOption = computed(() => getProfileIcon(iconDraft.value))

const isOnboarding = computed(
  () => !hasProfile.value || profileDialogMode.value === 'onboarding'
)
const dialogTitle = computed(() =>
  isOnboarding.value ? 'Welcome to Money Manager' : 'Edit profile'
)
const dialogCopy = computed(() =>
  isOnboarding.value
    ? 'Enter your name and pick an avatar to get started. The app stays locked until your profile has a name.'
    : 'Update the name and avatar shown in the header badge.'
)
const submitLabel = computed(() =>
  isOnboarding.value ? 'Get started' : 'Save changes'
)

watch(
  () => isProfileDialogOpen.value,
  isOpen => {
    if (!isOpen) return

    nameDraft.value =
      profileDialogMode.value === 'edit' ? profileName.value : ''
    iconDraft.value =
      profileDialogMode.value === 'edit'
        ? profileIcon.value
        : DEFAULT_PROFILE_ICON
    showCentsDraft.value = showCents.value
  }
)

function focusNameInput() {
  nextTick(() => {
    nameInput.value?.focus()
  })
}

function handleVisibility(value: boolean) {
  if (value) {
    isProfileDialogOpen.value = true
    return
  }

  if (!isOnboarding.value) closeProfileDialog()
}

function saveProfile() {
  if (!setProfileName(nameDraft.value)) return
  setProfileIcon(iconDraft.value)
  if (!isOnboarding.value) setShowCents(showCentsDraft.value)
  closeProfileDialog()
}
</script>

<style scoped lang="scss" src="../css/components/profile-dialog.scss"></style>
