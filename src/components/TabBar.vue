<template>
  <nav class="tabbar">
    <div class="tabbar-inner">
      <router-link class="tab" to="/" exact-active-class="router-link-active">
        <span class="icon">🏠</span><span>首頁</span>
      </router-link>
      <router-link class="tab" to="/grammar">
        <span class="icon">📖</span><span>文法</span>
      </router-link>
      <router-link class="tab" to="/vocab">
        <span class="icon">📚</span><span>單字</span>
      </router-link>
      <router-link class="tab" to="/practice">
        <span class="icon">✏️</span><span>練習</span>
      </router-link>
      <router-link class="tab" to="/profile">
        <span class="icon">👤</span><span>我的</span>
      </router-link>
    </div>
  </nav>
</template>
