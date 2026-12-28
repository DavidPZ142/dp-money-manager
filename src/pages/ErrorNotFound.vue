<template>
  <div class="not-found fullscreen text-center q-pa-md flex flex-center">
    <div>
      <div class="not-found__code">404</div>

      <div class="not-found__message text-h5">
        {{ t('notFound.message') }}
      </div>

      <q-btn
        class="q-mt-xl"
        color="primary"
        unelevated
        to="/"
        :label="t('notFound.goHome')"
        no-caps
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

const { t } = useI18n()
</script>

<style scoped lang="scss">
.not-found {
  color: var(--mm-ink);
  background: var(--mm-bg);
}

.not-found__code {
  font-size: clamp(6rem, 26vw, 14rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
}

.not-found__message {
  margin-top: 8px;
  color: var(--mm-muted);
}
</style>
