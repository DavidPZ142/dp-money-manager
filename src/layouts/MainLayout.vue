<template>
  <q-layout view="lHh Lpr lFf">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Open menu"
          class="app-menu-btn"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title class="app-title">Money Manager</q-toolbar-title>

        <div class="app-header__badge">
          <q-icon name="person" size="14px" />
          <span>Personal</span>
        </div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      :width="272"
      :breakpoint="900"
      class="app-drawer"
    >
      <div class="drawer-inner">
        <div class="drawer-brand">
          <span class="drawer-brand__mark">
            <q-icon name="account_balance_wallet" size="22px" />
          </span>
          <div>
            <p class="drawer-brand__title">Money Manager</p>
            <p class="drawer-brand__caption">Personal finance</p>
          </div>
        </div>

        <q-list class="drawer-nav">
          <q-item-label header class="drawer-nav__label">Menu</q-item-label>

          <q-item
            v-for="item in navItems"
            :key="item.target"
            clickable
            class="drawer-nav__item"
            @click="goToSection(item.target)"
          >
            <q-item-section avatar>
              <q-icon :name="item.icon" size="20px" />
            </q-item-section>
            <q-item-section>
              <q-item-label>{{ item.label }}</q-item-label>
            </q-item-section>
          </q-item>

          <q-separator class="drawer-nav__separator" />

          <q-item
            clickable
            class="drawer-nav__item drawer-nav__item--action"
            @click="handleAddCategory"
          >
            <q-item-section avatar>
              <q-icon name="add_circle_outline" size="20px" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Add category</q-item-label>
              <q-item-label caption class="drawer-nav__caption">
                Create an income or expense category
              </q-item-label>
            </q-item-section>
          </q-item>
        </q-list>

        <div class="drawer-footer">
          <q-icon name="save" size="16px" />
          <div class="drawer-footer__text">
            <span class="drawer-footer__title">Saved on this device</span>
            <span class="drawer-footer__note">
              Local data. Clearing browser/app data will erase it.
            </span>
          </div>
        </div>
      </div>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCategoryDialog } from '@/composables/useCategoryDialog'

interface NavItem {
  label: string
  icon: string
  target: string
}

const navItems: NavItem[] = [
  { label: 'Overview', icon: 'space_dashboard', target: 'overview' },
  { label: 'Income', icon: 'south_west', target: 'income' },
  { label: 'Expenses', icon: 'north_east', target: 'expenses' }
]

const leftDrawerOpen = ref(false)
const { openCategoryDialog } = useCategoryDialog()

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

function goToSection(target: string) {
  leftDrawerOpen.value = false

  requestAnimationFrame(() => {
    document
      .getElementById(target)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function handleAddCategory() {
  leftDrawerOpen.value = false
  openCategoryDialog('income')
}
</script>

<style scoped lang="scss">
.app-header {
  color: var(--mm-ink);
  background: rgba(244, 245, 247, 0.86);
  border-bottom: 1px solid rgba(228, 228, 231, 0.9);
  backdrop-filter: blur(16px);
}

.app-toolbar {
  min-height: 64px;
  padding: 0 10px;
}

.app-menu-btn {
  color: var(--mm-ink);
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

.app-drawer {
  background: var(--mm-surface);
  border-right: 1px solid var(--mm-border);
}

.drawer-inner {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 18px 14px;
}

.drawer-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px 22px;
}

.drawer-brand__mark {
  display: grid;
  flex: 0 0 auto;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 14px;
  color: #fff;
  background: var(--mm-primary);
  box-shadow: 0 12px 24px -14px rgba(15, 118, 110, 0.8);
}

.drawer-brand__title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--mm-ink);
}

.drawer-brand__caption {
  margin: 2px 0 0;
  font-size: 0.75rem;
  color: var(--mm-muted);
}

.drawer-nav {
  padding: 0;
}

.drawer-nav__label {
  padding: 0 10px 8px;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--mm-muted);
}

.drawer-nav__item {
  min-height: 46px;
  margin-bottom: 2px;
  border-radius: 12px;
  color: #3f3f46;
  font-size: 0.9rem;
  font-weight: 550;
}

.drawer-nav__item .q-icon {
  color: #52525b;
}

.drawer-nav__item:hover {
  background: #f4f5f7;
}

.drawer-nav__separator {
  margin: 10px 6px;
  background: var(--mm-border);
}

.drawer-nav__item--action {
  min-height: 54px;
}

.drawer-nav__caption {
  margin-top: 2px;
  color: var(--mm-muted);
  font-size: 0.72rem;
}

.drawer-footer {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: auto;
  padding: 16px 10px 4px;
  border-top: 1px solid var(--mm-border);
  color: var(--mm-muted);
  font-size: 0.74rem;
}

.drawer-footer__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.drawer-footer__title {
  color: #3f3f46;
  font-weight: 600;
}

.drawer-footer__note {
  line-height: 1.4;
}
</style>
