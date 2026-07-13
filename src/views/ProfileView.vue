<script setup>
import { onMounted, ref } from 'vue'
import { useSettings } from '../stores/settings'
import { supabase } from '../lib/supabase'

const settings = useSettings()

const dbStatus = ref('checking') // 'checking' | 'ok' | 'error'
const dbMessage = ref('')

onMounted(async () => {
  if (!supabase) {
    dbStatus.value = 'error'
    dbMessage.value = '未設定 Supabase 連線資訊'
    return
  }
  const { count, error } = await supabase
    .from('grammar_points')
    .select('id', { count: 'exact', head: true })
  if (error) {
    dbStatus.value = 'error'
    dbMessage.value = error.message
  } else {
    dbStatus.value = 'ok'
    dbMessage.value = `連線正常(文法資料 ${count ?? 0} 筆)`
  }
})
</script>

<template>
  <div>
    <h1>我的</h1>

    <h2>外觀主題</h2>
    <div class="card">
      <div class="btn-group">
        <button
          class="btn"
          :class="{ active: settings.theme === 'light' }"
          @click="settings.setTheme('light')"
        >
          ☀️ 淺色
        </button>
        <button
          class="btn"
          :class="{ active: settings.theme === 'dark' }"
          @click="settings.setTheme('dark')"
        >
          🌙 深色
        </button>
        <button
          class="btn"
          :class="{ active: settings.theme === 'system' }"
          @click="settings.setTheme('system')"
        >
          🔄 跟隨系統
        </button>
      </div>
    </div>

    <h2>系統狀態</h2>
    <div class="card">
      <p>
        資料庫連線:
        <span v-if="dbStatus === 'checking'" class="badge">檢查中…</span>
        <span v-else-if="dbStatus === 'ok'" class="badge ok">正常</span>
        <span v-else class="badge err">異常</span>
      </p>
      <p class="muted">{{ dbMessage }}</p>
      <p class="muted">版本 v0.1.0(P0 骨架)</p>
    </div>

    <h2>帳號</h2>
    <div class="card">
      <p class="muted">登入功能將於 P4 階段開放。</p>
    </div>
  </div>
</template>
