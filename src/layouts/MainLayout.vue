<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-toolbar-title class="app-title">Money Manager</q-toolbar-title>

        <div class="app-header__badge">
          <q-icon name="person" size="14px" />
          <span>Personal</span>
        </div>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<style scoped lang="scss">
.app-header {
  color: var(--mm-ink);
  background: rgba(244, 245, 247, 0.86);
  border-bottom: 1px solid rgba(228, 228, 231, 0.9);
  backdrop-filter: blur(16px);
}

.app-toolbar {
  min-height: 64px;
  padding: 0 18px;
}

.app-title {
  font-size: 1.06rem;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.app-header__badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--mm-border);
  border-radius: 999px;
  color: var(--mm-muted);
  background: var(--mm-surface);
  font-size: 0.72rem;
  font-weight: 600;
}

.app-header__badge .q-icon {
  color: var(--mm-primary);
}
</style>
