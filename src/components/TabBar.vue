<script setup>
import Icon from './Icon.vue'
</script>

<template>
  <nav class="tabbar">
    <div class="tabbar-inner">
      <router-link class="tab" to="/" exact-active-class="router-link-active">
        <Icon name="home" :size="22" /><span>首頁</span>
      </router-link>
      <router-link class="tab" to="/grammar">
        <Icon name="book" :size="22" /><span>文法</span>
      </router-link>
      <router-link class="tab" to="/vocab">
        <Icon name="library" :size="22" /><span>單字</span>
      </router-link>
      <router-link class="tab" to="/reading">
        <Icon name="newspaper" :size="22" /><span>閱讀</span>
      </router-link>
      <router-link class="tab" to="/practice">
        <Icon name="edit" :size="22" /><span>練習</span>
      </router-link>
      <router-link class="tab" to="/profile">
        <Icon name="user" :size="22" /><span>我的</span>
      </router-link>
    </div>
  </nav>
</template>
