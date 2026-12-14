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

<style scoped lang="scss" src="../css/layouts/main-layout.scss"></style>
