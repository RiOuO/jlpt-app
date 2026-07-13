<script setup>
import TabBar from './components/TabBar.vue'
</script>

<template>
  <div class="app-shell">
    <main class="page">
      <router-view />
    </main>
    <TabBar />
  </div>
</template>
