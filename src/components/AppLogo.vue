<template>
  <span class="app-logo" :class="animationClass" aria-hidden="true">
    <svg
      class="app-logo__svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width="44"
      height="44"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 27.5V35c0 1.8 1 3.4 2.6 4.2L29 49.8c1.9 1 4.1 1 6 0l20.4-10.6c1.6-.8 2.6-2.4 2.6-4.2v-7.5L32 41 6 27.5Z"
        fill="var(--logo-base, #1A3263)"
      />
      <path
        d="M24 41.5 41 33l7 5.5-15.5 8.5c-1.8 1-4 1-5.8 0L24 41.5Z"
        fill="var(--logo-shadow, #102042)"
      />
      <g transform="rotate(14 30 44)">
        <rect x="21" y="38" width="16" height="10" rx="1.8" fill="#2FA866" />
        <rect x="23" y="40" width="12" height="6" rx="1" fill="#5ED493" />
        <circle cx="29" cy="43" r="2" fill="#2FA866" />
      </g>
      <ellipse cx="40.5" cy="41.5" rx="5.5" ry="3.4" fill="#D98E04" />
      <ellipse cx="40.5" cy="40" rx="5.5" ry="3.2" fill="#F6B926" />
      <ellipse cx="40.5" cy="40" rx="3.4" ry="1.8" fill="#FFD666" />

      <g
        v-if="activeEvent"
        :key="activeEvent.id"
        class="app-logo__cash"
        :class="[
          `app-logo__cash--${activeEvent.type}`,
          `app-logo__cash--${activeEvent.asset}`
        ]"
        @animationend="handleAnimationEnd"
      >
        <g v-if="activeEvent.asset === 'bill'" transform="rotate(14 31 43)">
          <rect
            x="22"
            y="37"
            width="17"
            height="10.5"
            rx="1.9"
            fill="#249456"
          />
          <rect x="24" y="39" width="13" height="6.5" rx="1.1" fill="#6EE3A2" />
          <circle cx="30.5" cy="42.25" r="2.1" fill="#249456" />
        </g>

        <g v-else>
          <ellipse cx="40.5" cy="42" rx="5.8" ry="3.6" fill="#C97F00" />
          <ellipse cx="40.5" cy="40.2" rx="5.8" ry="3.4" fill="#F6B926" />
          <ellipse cx="40.5" cy="40.2" rx="3.6" ry="1.9" fill="#FFE07D" />
        </g>
      </g>

      <g
        :key="activeEvent ? `flap-${activeEvent.id}` : 'flap-idle'"
        class="app-logo__flap"
      >
        <path
          d="M29.4 13.4c1.6-.8 3.6-.8 5.2 0l21 10.6c2.2 1.1 2.2 4.2 0 5.3l-9.2 4.7c-2.5 1.3-5.2.3-7.6-.6-2.4-.9-5.1-.6-7.2 1.2l-3.4 3c-1.5 1.3-3.7 1.6-5.5.7L8.4 29.3c-2.2-1.1-2.2-4.2 0-5.3l21-10.6Z"
          fill="var(--logo-top, #2B4F99)"
        />
        <path
          d="M30 15.8c1.2-.6 2.8-.6 4 0l18.2 9.2c1.2.6 1.2 2.3 0 2.9l-7.5 3.8c-2 .9-4.2.2-6.3-.5-2.6-.9-5.5-.5-7.8 1.4l-2.6 2.2c-1 .8-2.4 1-3.6.4L11.8 28c-1.2-.6-1.2-2.3 0-2.9L30 15.8Z"
          fill="var(--logo-highlight, #3861B5)"
        />
        <path
          d="M21 20.5 39 29.5M28 17l16 8M15 24l15 7.5M38 18 20 27M45 21.5 28 30"
          stroke="var(--logo-quilt, #254485)"
          stroke-width="1.5"
          stroke-linecap="round"
          opacity="0.7"
        />
      </g>
    </svg>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { TransactionType } from '@/types/transaction'

type CashAsset = 'coin' | 'bill'

interface LogoAnimationEvent {
  id: number
  type: TransactionType
  asset: CashAsset
}

const activeEvent = ref<LogoAnimationEvent | null>(null)

let sequence = 0
let nextAsset: CashAsset = 'coin'
let delayTimer: number | null = null
let cleanupTimer: number | null = null

const animationClass = computed(() => {
  if (!activeEvent.value) return undefined
  return `is-animating is-animating--${activeEvent.value.type}`
})

function clearTimers() {
  if (delayTimer !== null) {
    window.clearTimeout(delayTimer)
    delayTimer = null
  }
  if (cleanupTimer !== null) {
    window.clearTimeout(cleanupTimer)
    cleanupTimer = null
  }
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

function play(type: TransactionType, delayMs = 220) {
  if (prefersReducedMotion()) return

  clearTimers()
  const asset = nextAsset
  nextAsset = nextAsset === 'coin' ? 'bill' : 'coin'

  const start = () => {
    delayTimer = null
    sequence += 1
    activeEvent.value = { id: sequence, type, asset }
    // Safety fallback in case animationend doesn't fire (e.g. background tab).
    cleanupTimer = window.setTimeout(() => {
      activeEvent.value = null
      cleanupTimer = null
    }, 1250)
  }

  if (delayMs > 0) {
    delayTimer = window.setTimeout(start, delayMs)
  } else {
    start()
  }
}

function handleAnimationEnd() {
  if (cleanupTimer !== null) {
    window.clearTimeout(cleanupTimer)
    cleanupTimer = null
  }
  activeEvent.value = null
}

onBeforeUnmount(() => {
  clearTimers()
})

defineExpose({ play })
</script>

<style scoped lang="scss" src="../css/components/app-logo.scss"></style>
