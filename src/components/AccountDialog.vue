<template>
  <q-dialog v-model="isAccountDialogOpen">
    <q-card class="account-dialog">
      <q-card-section class="account-dialog__head">
        <div>
          <p class="eyebrow">Accounts</p>
          <h3 class="account-dialog__title">{{ dialogTitle }}</h3>
        </div>
        <q-btn flat round dense icon="close" v-close-popup aria-label="Close" />
      </q-card-section>

      <q-card-section class="account-dialog__body">
        <q-input
          v-model="accountName"
          class="field"
          outlined
          label="Account name"
          :maxlength="ACCOUNT_NAME_MAX_LENGTH"
          autocomplete="off"
          @keyup.enter="saveAccount"
        />

        <div>
          <p class="account-dialog__label">Icon</p>
          <div class="icon-picker" role="radiogroup" aria-label="Account icon">
            <button
              v-for="icon in CATEGORY_ICONS"
              :key="icon.id"
              type="button"
              class="icon-picker__option"
              :class="{ 'is-selected': accountIcon === icon.id }"
              :aria-label="icon.label"
              :aria-pressed="accountIcon === icon.id"
              @click="accountIcon = icon.id"
            >
              <span
                class="category-icon"
                aria-hidden="true"
                v-html="icon.svg"
              />
            </button>
          </div>
        </div>

        <p v-if="accountError" class="account-dialog__error">
          {{ accountError }}
        </p>
      </q-card-section>

      <q-card-actions align="right" class="account-dialog__actions">
        <q-btn flat no-caps label="Cancel" v-close-popup />
        <q-btn
          unelevated
          no-caps
          color="primary"
          :label="submitLabel"
          :disable="accountName.trim().length === 0"
          @click="saveAccount"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ACCOUNT_NAME_MAX_LENGTH,
  DEFAULT_ACCOUNT_ICON
} from '@/constants/accounts'
import { CATEGORY_ICONS } from '@/constants/categoryIcons'
import { useAccountDialog } from '@/composables/useAccountDialog'
import { useMoneyManager } from '@/composables/useMoneyManager'

const {
  isAccountDialogOpen,
  accountDialogMode,
  accountDialogTargetId,
  closeAccountDialog
} = useAccountDialog()
const { addAccount, updateAccount, getAccountById, hasAccount } =
  useMoneyManager()

const accountName = ref('')
const accountIcon = ref(DEFAULT_ACCOUNT_ICON)
const accountError = ref('')

const isEditing = computed(() => accountDialogMode.value === 'edit')
const dialogTitle = computed(() =>
  isEditing.value ? 'Edit account' : 'New account'
)
const submitLabel = computed(() =>
  isEditing.value ? 'Save changes' : 'Save account'
)

watch(
  () => isAccountDialogOpen.value,
  isOpen => {
    if (!isOpen) return

    const target =
      isEditing.value && accountDialogTargetId.value !== null
        ? getAccountById(accountDialogTargetId.value)
        : undefined

    accountName.value = target?.name ?? ''
    accountIcon.value = target?.icon ?? DEFAULT_ACCOUNT_ICON
    accountError.value = ''
  }
)

function saveAccount() {
  const name = accountName.value.trim()
  if (!name) return

  const targetId = isEditing.value ? accountDialogTargetId.value : null

  if (hasAccount(name, targetId ?? undefined)) {
    accountError.value = 'An account with this name already exists.'
    return
  }

  const saved = isEditing.value
    ? targetId !== null &&
      updateAccount(targetId, { name, icon: accountIcon.value })
    : Boolean(addAccount(name, accountIcon.value))

  if (!saved) {
    accountError.value = 'Could not save the account.'
    return
  }

  closeAccountDialog()
}
</script>

<style scoped lang="scss" src="../css/components/account-dialog.scss"></style>
