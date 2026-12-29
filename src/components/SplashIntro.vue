<template>
  <Transition name="splash-intro">
    <div
      v-if="visible"
      class="splash-intro"
      role="button"
      tabindex="0"
      :aria-label="messages.splash.skipAria"
      @click="dismiss"
      @keydown.enter.prevent="dismiss"
      @keydown.space.prevent="dismiss"
      @keydown.esc.prevent="dismiss"
    >
      <img
        class="splash-intro__poster"
        :src="posterSrc"
        alt=""
        aria-hidden="true"
      />
      <video
        ref="videoRef"
        class="splash-intro__video"
        :class="{ 'is-ready': videoReady }"
        :src="videoSrc"
        :poster="posterSrc"
        autoplay
        muted
        playsinline
        webkit-playsinline
        disablepictureinpicture
        disableremoteplayback
        preload="auto"
        @loadeddata="markVideoReady"
        @playing="markVideoReady"
        @ended="dismiss"
        @error="dismiss"
      />
      <span class="splash-intro__hint">{{ messages.splash.skipHint }}</span>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import darkIntroPoster from '@/assets/intro/dark-intro-poster.webp'
import darkIntroVideo from '@/assets/intro/dark-intro.mp4'
import lightIntroPoster from '@/assets/intro/light-intro-poster.webp'
import lightIntroVideo from '@/assets/intro/light-intro.mp4'
import { useI18n } from '@/composables/useI18n'
import { useTheme } from '@/composables/useTheme'

const SPLASH_SESSION_KEY = 'mm.splash.seen.v1'
const SAFETY_TIMEOUT_MS = 4500

const { isDark } = useTheme()
const { messages } = useI18n()

function hasSeenSplashThisSession(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function markSplashSeen(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1')
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function prefersReducedMotion(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const shouldShow = !hasSeenSplashThisSession() && !prefersReducedMotion()
const videoSrc = computed(() =>
  isDark.value ? darkIntroVideo : lightIntroVideo
)
const posterSrc = computed(() =>
  isDark.value ? darkIntroPoster : lightIntroPoster
)

const visible = ref(shouldShow)
const videoReady = ref(false)
const videoRef = ref<HTMLVideoElement | null>(null)
let safetyTimer: number | null = null

function markVideoReady() {
  videoReady.value = true
}

function clearSafetyTimer() {
  if (safetyTimer !== null) {
    window.clearTimeout(safetyTimer)
    safetyTimer = null
  }
}

function dismiss() {
  if (!visible.value) return
  clearSafetyTimer()
  markSplashSeen()
  visible.value = false
}

onMounted(() => {
  if (!visible.value) {
    markSplashSeen()
    return
  }

  markSplashSeen()
  safetyTimer = window.setTimeout(dismiss, SAFETY_TIMEOUT_MS)

  const el = videoRef.value
  if (el) {
    const playPromise = el.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => dismiss())
    }
  }
})

onBeforeUnmount(() => {
  clearSafetyTimer()
})
</script>

<style lang="scss" src="../css/components/splash-intro.scss"></style>
