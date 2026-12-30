<template>
  <q-dialog
    :model-value="isProfileDialogOpen"
    :persistent="isOnboarding"
    :no-esc-dismiss="isOnboarding"
    :no-backdrop-dismiss="isOnboarding"
    @update:model-value="handleVisibility"
    @show="handleDialogShow"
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
            <p class="eyebrow">{{ t('profileDialog.eyebrow') }}</p>
            <h3 class="profile-dialog__title">{{ dialogTitle }}</h3>
          </div>
        </div>
        <q-btn
          v-if="!isOnboarding"
          flat
          round
          dense
          icon="close"
          :aria-label="t('common.close')"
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
          :label="t('profileDialog.nameLabel')"
          :maxlength="PROFILE_NAME_MAX_LENGTH"
          autocomplete="name"
          @keyup.enter="saveProfile"
        />

        <div class="profile-dialog__avatar-section">
          <div class="profile-dialog__avatar-head">
            <p class="eyebrow profile-dialog__avatar-label">
              {{ t('profileDialog.avatarLabel') }}
            </p>
            <span class="profile-dialog__avatar-name">
              {{ selectedIconLabel }}
            </span>
          </div>
          <div
            class="icon-picker profile-icon-picker"
            role="radiogroup"
            :aria-label="t('profileDialog.avatarAria')"
          >
            <button
              v-for="icon in PROFILE_ICONS"
              :key="icon.id"
              type="button"
              class="icon-picker__option profile-icon-picker__option"
              :class="{ 'is-selected': iconDraft === icon.id }"
              :aria-label="profileIconLabel(icon.id, icon.label)"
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

        <hr class="profile-dialog__divider" />

        <div class="profile-dialog__settings">
          <p class="eyebrow profile-dialog__settings-title">
            {{ t('profileDialog.settingsTitle') }}
          </p>

          <div class="setting-row setting-row--static">
            <span class="setting-row__icon" aria-hidden="true">
              <q-icon name="translate" size="18px" />
            </span>

            <span class="setting-row__content">
              <span class="setting-row__title">
                {{ t('profileDialog.languageTitle') }}
              </span>
              <span class="setting-row__copy">
                {{ t('profileDialog.languageCopy') }}
              </span>
            </span>

            <div
              class="language-switch"
              role="radiogroup"
              :aria-label="t('profileDialog.languageAria')"
            >
              <button
                v-for="option in localeOptions"
                :key="option.id"
                type="button"
                role="radio"
                class="language-switch__option"
                :class="{ 'is-selected': locale === option.id }"
                :aria-checked="locale === option.id"
                @click="setLocale(option.id)"
              >
                {{ option.nativeLabel }}
              </button>
            </div>
          </div>

          <button
            v-if="!isOnboarding"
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
                <span class="setting-row__title">
                  {{ t('profileDialog.showCentsTitle') }}
                </span>
                <span
                  class="setting-row__preview"
                  :class="{ 'setting-row__preview--active': showCentsDraft }"
                >
                  {{ showCentsPreview }}
                </span>
              </span>
              <span class="setting-row__copy">
                {{ t('profileDialog.showCentsCopy') }}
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

          <button
            v-if="!isOnboarding"
            type="button"
            role="switch"
            class="setting-row"
            :aria-checked="showSplashIntroDraft"
            @click="showSplashIntroDraft = !showSplashIntroDraft"
          >
            <span class="setting-row__icon" aria-hidden="true">
              <q-icon name="play_circle" size="18px" />
            </span>

            <span class="setting-row__content">
              <span class="setting-row__title">
                {{ t('profileDialog.showSplashTitle') }}
              </span>
              <span class="setting-row__copy">
                {{ t('profileDialog.showSplashCopy') }}
              </span>
            </span>

            <span
              class="setting-switch"
              :class="{ 'setting-switch--on': showSplashIntroDraft }"
              aria-hidden="true"
            >
              <span class="setting-switch__thumb" />
            </span>
          </button>
        </div>

        <hr class="profile-dialog__divider" />

        <div ref="backupSection" class="profile-dialog__backup">
          <p class="eyebrow profile-dialog__settings-title">
            {{ t('profileDialog.backupTitle') }}
          </p>

          <div
            class="backup-actions"
            :class="{ 'backup-actions--single': isOnboarding }"
          >
            <button
              v-if="!isOnboarding"
              type="button"
              class="backup-action"
              :disabled="isBackupBusy"
              @click="handleExportBackup"
            >
              <span class="backup-action__icon" aria-hidden="true">
                <q-spinner-dots
                  v-if="activeBackupAction === 'download'"
                  size="18px"
                />
                <q-icon v-else name="file_download" size="18px" />
              </span>
              <span class="backup-action__content">
                <span class="backup-action__title">
                  {{ t('profileDialog.exportBackupTitle') }}
                </span>
                <span class="backup-action__copy">
                  {{ t('profileDialog.exportBackupCopy') }}
                </span>
              </span>
            </button>

            <button
              type="button"
              class="backup-action"
              :disabled="isBackupBusy"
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
                  {{
                    isOnboarding
                      ? t('profileDialog.restoreFromBackupTitle')
                      : t('profileDialog.importBackupTitle')
                  }}
                </span>
                <span class="backup-action__copy">
                  {{ t('profileDialog.importBackupCopy') }}
                </span>
              </span>
            </button>

            <button
              v-if="!isOnboarding && canShareBackup"
              type="button"
              class="backup-action backup-action--full"
              :disabled="isBackupBusy"
              @click="handleShareBackup"
            >
              <span
                class="backup-action__icon backup-action__icon--share"
                aria-hidden="true"
              >
                <q-spinner-dots
                  v-if="activeBackupAction === 'share'"
                  size="18px"
                />
                <q-icon v-else name="share" size="18px" />
              </span>
              <span class="backup-action__content">
                <span class="backup-action__title">
                  {{ t('profileDialog.shareBackupTitle') }}
                </span>
                <span class="backup-action__copy">
                  {{ t('profileDialog.shareBackupCopy') }}
                </span>
              </span>
            </button>
          </div>

          <button
            v-if="!isOnboarding"
            type="button"
            class="setting-row"
            role="switch"
            :aria-checked="autoBackupEnabled"
            :aria-label="t('profileDialog.autoBackupAria')"
            @click="toggleAutoBackup"
          >
            <span class="setting-row__icon" aria-hidden="true">
              <q-icon name="schedule" size="18px" />
            </span>

            <span class="setting-row__content">
              <span class="setting-row__title-row">
                <span class="setting-row__title">
                  {{ t('profileDialog.autoBackupTitle') }}
                </span>
              </span>
              <span class="setting-row__copy">
                {{ t('profileDialog.autoBackupCopy') }}
              </span>
              <span
                v-if="autoBackupEnabled && lastAutoBackupDate"
                class="setting-row__copy"
              >
                {{
                  t('profileDialog.autoBackupLastRun', {
                    date: lastAutoBackupDate
                  })
                }}
              </span>
            </span>

            <span
              class="setting-switch"
              :class="{ 'setting-switch--on': autoBackupEnabled }"
              aria-hidden="true"
            >
              <span class="setting-switch__thumb" />
            </span>
          </button>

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
            :aria-label="t('profileDialog.confirmRestoreAria')"
          >
            <div class="backup-confirm__head">
              <q-icon name="warning_amber" size="18px" />
              <span>{{
                t('profileDialog.confirmRestoreTitle', {
                  name: pendingImport.summary.profileName
                })
              }}</span>
            </div>
            <p class="backup-confirm__meta">
              {{ pendingImportSummaryMeta }}
            </p>
            <p class="backup-confirm__warning">
              {{ t('profileDialog.confirmRestoreWarning') }}
            </p>
            <div class="backup-confirm__actions">
              <q-btn
                flat
                dense
                no-caps
                :label="t('common.cancel')"
                @click="cancelPendingImport"
              />
              <q-btn
                unelevated
                dense
                no-caps
                color="primary"
                :label="t('profileDialog.confirmRestoreAction')"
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
          :label="t('common.cancel')"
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
import { useAutoBackup } from '@/composables/useAutoBackup'
import { useI18n } from '@/composables/useI18n'
import { useMoneyManager } from '@/composables/useMoneyManager'
import { useRecurringTransactions } from '@/composables/useRecurringTransactions'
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
import { canShareExport, downloadExport, shareExport } from '@/utils/export'

interface PendingImport {
  backup: MoneyManagerBackup
  summary: BackupSummary
}

interface BackupFeedback {
  type: 'success' | 'error'
  message: string
}

const { locale, localeOptions, t, profileIconLabel, setLocale } = useI18n()

const {
  profile,
  profileName,
  profileIcon,
  showCents,
  showSplashIntro,
  hasProfile,
  profileDialogMode,
  profileDialogSection,
  isProfileDialogOpen,
  setProfileName,
  setProfileIcon,
  setShowCents,
  setShowSplashIntro,
  replaceProfile,
  clearProfileDialogSection,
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
const { autoBackupEnabled, lastAutoBackupDate, toggleAutoBackup } =
  useAutoBackup()
const { recurringTransactions, replaceAllRecurring } =
  useRecurringTransactions()

const nameInput = ref<QInput | null>(null)
const backupSection = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const nameDraft = ref('')
const iconDraft = ref(DEFAULT_PROFILE_ICON)
const showCentsDraft = ref(false)
const showSplashIntroDraft = ref(true)
const activeBackupAction = ref<'download' | 'share' | null>(null)
const isBackupBusy = computed(() => activeBackupAction.value !== null)
const canShareBackup = computed(() => canShareExport('json'))
const pendingImport = ref<PendingImport | null>(null)
const backupFeedback = ref<BackupFeedback | null>(null)

const selectedIconOption = computed(() => getProfileIcon(iconDraft.value))
const selectedIconLabel = computed(() =>
  profileIconLabel(selectedIconOption.value.id, selectedIconOption.value.label)
)

const isOnboarding = computed(
  () => !hasProfile.value || profileDialogMode.value === 'onboarding'
)
const dialogTitle = computed(() =>
  isOnboarding.value
    ? t('profileDialog.titleOnboarding')
    : t('profileDialog.titleEdit')
)
const dialogCopy = computed(() =>
  isOnboarding.value
    ? t('profileDialog.copyOnboarding')
    : t('profileDialog.copyEdit')
)
const submitLabel = computed(() =>
  isOnboarding.value ? t('profileDialog.getStarted') : t('common.saveChanges')
)

const showCentsPreview = computed(() => {
  if (!showCentsDraft.value) return '$12'
  return locale.value === 'es' ? '$12,34' : '$12.34'
})

const pendingImportSummaryMeta = computed(() => {
  if (!pendingImport.value) return ''
  const { accountCount, categoryCount, transactionCount } =
    pendingImport.value.summary

  const accountUnit =
    accountCount === 1 ? t('common.accountSingular') : t('common.accountPlural')
  const categoryUnit =
    categoryCount === 1
      ? t('common.categorySingular')
      : t('common.categoryPlural')
  const txUnit =
    transactionCount === 1
      ? t('common.transactionSingular')
      : t('common.transactionPlural')

  return `${accountCount} ${accountUnit} · ${categoryCount} ${categoryUnit} · ${transactionCount} ${txUnit}`
})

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
    showSplashIntroDraft.value = showSplashIntro.value
    pendingImport.value = null
    backupFeedback.value = null
  }
)

function handleDialogShow() {
  nextTick(() => {
    if (profileDialogSection.value === 'backup' && !isOnboarding.value) {
      backupSection.value?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
      clearProfileDialogSection()
      return
    }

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
  if (!isOnboarding.value) {
    setShowCents(showCentsDraft.value)
    setShowSplashIntro(showSplashIntroDraft.value)
  }
  closeProfileDialog()
}

function buildCurrentBackup() {
  const serializedTransactions: Record<
    string,
    (typeof transactionsByAccount.value)[number]
  > = {}
  for (const [accountId, list] of Object.entries(transactionsByAccount.value)) {
    serializedTransactions[accountId] = list
  }

  const payload = createBackupPayload({
    profile: { ...profile.value },
    activeView: activeView.value,
    accounts: accounts.value,
    currentAccountId: currentAccountId.value,
    categories: categories.value,
    transactionsByAccount: serializedTransactions,
    recurringTransactions: recurringTransactions.value
  })

  return {
    filename: buildBackupFilename(),
    serialized: serializeBackup(payload)
  }
}

async function handleExportBackup() {
  if (isBackupBusy.value) return

  backupFeedback.value = null
  pendingImport.value = null
  activeBackupAction.value = 'download'

  try {
    const { filename, serialized } = buildCurrentBackup()
    await downloadExport(serialized, filename, 'json')
    backupFeedback.value = {
      type: 'success',
      message: t('profileDialog.backupSaved', { filename })
    }
  } catch (error) {
    backupFeedback.value = {
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : t('profileDialog.backupExportError')
    }
  } finally {
    activeBackupAction.value = null
  }
}

async function handleShareBackup() {
  if (isBackupBusy.value || !canShareBackup.value) return

  backupFeedback.value = null
  pendingImport.value = null
  activeBackupAction.value = 'share'

  try {
    const { filename, serialized } = buildCurrentBackup()
    const result = await shareExport(serialized, filename, 'json')
    if (result === 'shared') {
      backupFeedback.value = {
        type: 'success',
        message: t('profileDialog.backupShared', { filename })
      }
    }
  } catch (error) {
    backupFeedback.value = {
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : t('profileDialog.backupShareError')
    }
  } finally {
    activeBackupAction.value = null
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
      message: t('profileDialog.backupReadError')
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
  replaceAllRecurring(data.recurringTransactions ?? [])
  replaceProfile(data.profile)

  nameDraft.value = profile.value.name
  iconDraft.value = profile.value.icon
  showCentsDraft.value = profile.value.showCents
  showSplashIntroDraft.value = profile.value.showSplashIntro
  pendingImport.value = null

  if (wasOnboarding && hasProfile.value) {
    closeProfileDialog()
    return
  }

  backupFeedback.value = {
    type: 'success',
    message: t('profileDialog.backupRestored')
  }
}
</script>

<style scoped lang="scss" src="../css/components/profile-dialog.scss"></style>
