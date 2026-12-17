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
          <span class="profile-dialog__icon">
            <q-icon name="person" size="20px" />
          </span>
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
  PROFILE_NAME_MAX_LENGTH,
  useUserProfile
} from '@/composables/useUserProfile'

const {
  profileName,
  hasProfile,
  profileDialogMode,
  isProfileDialogOpen,
  setProfileName,
  closeProfileDialog
} = useUserProfile()

const nameInput = ref<QInput | null>(null)
const nameDraft = ref('')

const isOnboarding = computed(
  () => !hasProfile.value || profileDialogMode.value === 'onboarding'
)
const dialogTitle = computed(() =>
  isOnboarding.value ? 'Welcome to Money Manager' : 'Edit profile'
)
const dialogCopy = computed(() =>
  isOnboarding.value
    ? 'Enter your name to start tracking your money. The app stays locked until your profile has a name.'
    : 'Update the name shown in the header badge.'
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
  closeProfileDialog()
}
</script>

<style scoped lang="scss" src="../css/components/profile-dialog.scss"></style>
