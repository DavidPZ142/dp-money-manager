<template>
  <teleport to="body">
    <transition name="tx-logo-overlay-fade">
      <div v-if="isVisible" class="tx-logo-overlay" aria-hidden="true">
        <div
          class="tx-logo-overlay__badge"
          :class="activeType ? `is-${activeType}` : undefined"
        >
          <AppLogo ref="logoRef" class="tx-logo-overlay__logo" />
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import AppLogo from '@/components/AppLogo.vue'
import type { TransactionType } from '@/types/transaction'

const isVisible = ref(false)
const activeType = ref<TransactionType | null>(null)
const logoRef = ref<InstanceType<typeof AppLogo> | null>(null)

let openTimer: number | null = null
let hideTimer: number | null = null

function clearTimers() {
  if (openTimer !== null) {
    window.clearTimeout(openTimer)
    openTimer = null
  }
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer)
    hideTimer = null
  }
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function play(type: TransactionType) {
  if (prefersReducedMotion()) return

  clearTimers()
  activeType.value = type

  // Wait briefly for the transaction dialog to close before showing the center animation.
  openTimer = window.setTimeout(() => {
    openTimer = null
    isVisible.value = true

    void nextTick(() => {
      logoRef.value?.play(type, 80)
    })

    hideTimer = window.setTimeout(() => {
      isVisible.value = false
      hideTimer = null
    }, 1150)
  }, 180)
}

onBeforeUnmount(() => {
  clearTimers()
})

defineExpose({ play })
</script>

<style
  scoped
  lang="scss"
  src="../css/components/transaction-logo-overlay.scss"
></style>

