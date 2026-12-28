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

        <hr class="profile-dialog__divider" />

        <div class="profile-dialog__backup">
          <p class="eyebrow profile-dialog__settings-title">Data & backup</p>

          <div
            class="backup-actions"
            :class="{ 'backup-actions--single': isOnboarding }"
          >
            <button
              v-if="!isOnboarding"
              type="button"
              class="backup-action"
              :disabled="isExportingBackup"
              @click="handleExportBackup"
            >
              <span class="backup-action__icon" aria-hidden="true">
                <q-spinner-dots v-if="isExportingBackup" size="18px" />
                <q-icon v-else name="file_download" size="18px" />
              </span>
              <span class="backup-action__content">
                <span class="backup-action__title">Export data</span>
                <span class="backup-action__copy">
                  Download full JSON backup.
                </span>
              </span>
            </button>

            <button
              type="button"
              class="backup-action"
              @click="triggerImportPicker"
            >
              <span
                class="backup-action__icon backup-action__icon--import"
                aria-hidden="true"
              >
                <q-icon name="file_upload" size="18px" />
              </span>
              <span class="backup-action__content">
                <span class="backup-action__title">
                  {{ isOnboarding ? 'Restore from backup' : 'Import data' }}
                </span>
                <span class="backup-action__copy">
                  Load a saved backup file.
                </span>
              </span>
            </button>
          </div>

          <input
            ref="fileInput"
            class="backup-file-input"
            type="file"
            accept=".json,application/json"
            @change="handleBackupFileSelected"
          />

          <div
            v-if="pendingImport"
            class="backup-confirm"
            role="region"
            aria-label="Confirm backup restore"
          >
            <div class="backup-confirm__head">
              <q-icon name="warning_amber" size="18px" />
              <span>Restore "{{ pendingImport.summary.profileName }}"?</span>
            </div>
            <p class="backup-confirm__meta">
              {{ pendingImport.summary.accountCount }}
              {{
                pendingImport.summary.accountCount === 1
                  ? 'account'
                  : 'accounts'
              }}
              · {{ pendingImport.summary.categoryCount }}
              {{
                pendingImport.summary.categoryCount === 1
                  ? 'category'
                  : 'categories'
              }}
              · {{ pendingImport.summary.transactionCount }}
              {{
                pendingImport.summary.transactionCount === 1
                  ? 'transaction'
                  : 'transactions'
              }}
            </p>
            <p class="backup-confirm__warning">
              This will replace all current local data on this device.
            </p>
            <div class="backup-confirm__actions">
              <q-btn
                flat
                dense
                no-caps
                label="Cancel"
                @click="cancelPendingImport"
              />
              <q-btn
                unelevated
                dense
                no-caps
                color="primary"
                label="Restore backup"
                @click="confirmPendingImport"
              />
            </div>
          </div>

          <div
            v-if="backupFeedback"
            class="backup-feedback"
            :class="`backup-feedback--${backupFeedback.type}`"
            role="status"
          >
            <q-icon
              :name="
                backupFeedback.type === 'success'
                  ? 'check_circle'
                  : 'error_outline'
              "
              size="16px"
            />
            <span>{{ backupFeedback.message }}</span>
          </div>
        </div>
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
import { useActiveView } from '@/composables/useActiveView'
import { useMoneyManager } from '@/composables/useMoneyManager'
import {
  PROFILE_NAME_MAX_LENGTH,
  useUserProfile
} from '@/composables/useUserProfile'
import type { BackupSummary, MoneyManagerBackup } from '@/types/backup'
import {
  buildBackupFilename,
  createBackupPayload,
  parseBackupJson,
  serializeBackup
} from '@/utils/backup'
import { downloadExport } from '@/utils/export'

interface PendingImport {
  backup: MoneyManagerBackup
  summary: BackupSummary
}

interface BackupFeedback {
  type: 'success' | 'error'
  message: string
}

const {
  profile,
  profileName,
  profileIcon,
  showCents,
  hasProfile,
  profileDialogMode,
  isProfileDialogOpen,
  setProfileName,
  setProfileIcon,
  setShowCents,
  replaceProfile,
  closeProfileDialog
} = useUserProfile()

const {
  accounts,
  currentAccountId,
  categories,
  transactionsByAccount,
  replaceAllData
} = useMoneyManager()

const { activeView, setActiveView } = useActiveView()

const nameInput = ref<QInput | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const nameDraft = ref('')
const iconDraft = ref(DEFAULT_PROFILE_ICON)
const showCentsDraft = ref(false)
const isExportingBackup = ref(false)
const pendingImport = ref<PendingImport | null>(null)
const backupFeedback = ref<BackupFeedback | null>(null)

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
    pendingImport.value = null
    backupFeedback.value = null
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

async function handleExportBackup() {
  if (isExportingBackup.value) return

  backupFeedback.value = null
  pendingImport.value = null
  isExportingBackup.value = true

  try {
    const serializedTransactions: Record<
      string,
      (typeof transactionsByAccount.value)[number]
    > = {}
    for (const [accountId, list] of Object.entries(
      transactionsByAccount.value
    )) {
      serializedTransactions[accountId] = list
    }

    const payload = createBackupPayload({
      profile: { ...profile.value },
      activeView: activeView.value,
      accounts: accounts.value,
      currentAccountId: currentAccountId.value,
      categories: categories.value,
      transactionsByAccount: serializedTransactions
    })

    const filename = buildBackupFilename()
    await downloadExport(serializeBackup(payload), filename, 'json')
    backupFeedback.value = {
      type: 'success',
      message: `Backup saved as ${filename}.`
    }
  } catch (error) {
    backupFeedback.value = {
      type: 'error',
      message:
        error instanceof Error ? error.message : 'Could not export backup.'
    }
  } finally {
    isExportingBackup.value = false
  }
}

function triggerImportPicker() {
  backupFeedback.value = null
  if (!fileInput.value) return
  fileInput.value.value = ''
  fileInput.value.click()
}

async function handleBackupFileSelected(event: Event) {
  const target = event.target as HTMLInputElement | null
  const file = target?.files?.[0]
  if (!file) return

  backupFeedback.value = null
  pendingImport.value = null

  try {
    const rawText = await file.text()
    const result = parseBackupJson(rawText)

    if (!result.ok) {
      backupFeedback.value = {
        type: 'error',
        message: result.error
      }
      return
    }

    pendingImport.value = {
      backup: result.backup,
      summary: result.summary
    }
  } catch {
    backupFeedback.value = {
      type: 'error',
      message: 'Could not read the selected file.'
    }
  } finally {
    if (target) target.value = ''
  }
}

function cancelPendingImport() {
  pendingImport.value = null
}

function confirmPendingImport() {
  if (!pendingImport.value) return

  const { data } = pendingImport.value.backup
  const wasOnboarding = isOnboarding.value

  replaceAllData({
    accounts: data.accounts,
    currentAccountId: data.currentAccountId,
    categories: data.categories,
    transactionsByAccount: data.transactionsByAccount
  })
  setActiveView(data.activeView)
  replaceProfile(data.profile)

  nameDraft.value = profile.value.name
  iconDraft.value = profile.value.icon
  showCentsDraft.value = profile.value.showCents
  pendingImport.value = null

  if (wasOnboarding && hasProfile.value) {
    closeProfileDialog()
    return
  }

  backupFeedback.value = {
    type: 'success',
    message: 'Backup restored successfully.'
  }
}
</script>

<style scoped lang="scss" src="../css/components/profile-dialog.scss"></style>
