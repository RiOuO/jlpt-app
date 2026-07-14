<script setup>
import { onMounted, ref } from 'vue'
import { useSettings } from '../stores/settings'
import { useAuth } from '../stores/auth'
import { supabase } from '../lib/supabase'
import { syncToCloud } from '../lib/sync'
import Icon from '../components/Icon.vue'

const settings = useSettings()
const auth = useAuth()

// ---- 帳號表單 ----
const mode = ref('signin') // 'signin' | 'signup'
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const authMsg = ref('')
const authMsgType = ref('') // 'ok' | 'err'
const submitting = ref(false)

async function submit() {
  if (!email.value || password.value.length < 6) {
    authMsg.value = '請輸入 Email 與至少 6 碼的密碼'
    authMsgType.value = 'err'
    return
  }
  submitting.value = true
  authMsg.value = ''
  try {
    if (mode.value === 'signup') {
      const { data, error } = await auth.signUp(email.value, password.value)
      if (error) throw error
      if (data.user && !data.session) {
        authMsg.value = '註冊成功!請到信箱點擊確認信後再登入。'
        authMsgType.value = 'ok'
        mode.value = 'signin'
      }
    } else {
      const { error } = await auth.signIn(email.value, password.value)
      if (error) throw error
      authMsg.value = ''
      password.value = ''
    }
  } catch (e) {
    authMsg.value = e.message === 'Invalid login credentials'
      ? 'Email 或密碼錯誤,或帳號尚未完成信箱確認'
      : e.message
    authMsgType.value = 'err'
  } finally {
    submitting.value = false
  }
}

async function logout() {
  if (auth.user) await syncToCloud(auth.user.id) // 登出前先把本機進度推上雲
  await auth.signOut()
}

// ---- 系統狀態 ----
const dbStatus = ref('checking')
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
  <div class="page-header">
    <template v-if="auth.ready && auth.user">
      <h1>我的</h1>
    </template>
    <template v-else>
      <p class="eyebrow">日檢通</p>
      <h1 class="auth-title">{{ mode === 'signin' ? 'Hello, Sign in!' : 'Create Your Account' }}</h1>
    </template>
  </div>

  <div class="sheet">
    <template v-if="!auth.ready">
      <p class="muted">載入中…</p>
    </template>

    <template v-else-if="auth.user">
      <div class="card">
        <div class="account-row">
          <div class="avatar"><Icon name="user" :size="26" /></div>
          <div>
            <p class="account-email">{{ auth.user.email }}</p>
            <p class="muted">已登入・進度雲端同步中</p>
          </div>
        </div>
      </div>
      <div class="card">
        <p class="muted">學習進度與錯題本已同步至雲端,換裝置登入同帳號即可接續。</p>
        <button class="btn active full-btn" @click="logout">
          <Icon name="logout" :size="18" />登出
        </button>
      </div>
    </template>

    <template v-else>
      <div class="chips mode-switch">
        <button class="chip" :class="{ active: mode === 'signin' }" @click="mode = 'signin'">
          登入
        </button>
        <button class="chip" :class="{ active: mode === 'signup' }" @click="mode = 'signup'">
          註冊
        </button>
      </div>

      <div class="field">
        <label>Email</label>
        <div class="field-row">
          <Icon name="mail" :size="18" />
          <input v-model="email" type="email" placeholder="you@example.com" autocomplete="email" />
        </div>
      </div>

      <div class="field">
        <label>密碼</label>
        <div class="field-row">
          <Icon name="lock" :size="18" />
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="至少 6 碼"
            :autocomplete="mode === 'signup' ? 'new-password' : 'current-password'"
            @keyup.enter="submit"
          />
          <button type="button" class="field-icon-btn" @click="showPassword = !showPassword">
            <Icon :name="showPassword ? 'eye-off' : 'eye'" :size="18" />
          </button>
        </div>
      </div>

      <p v-if="authMsg" class="msg">
        <span class="badge" :class="authMsgType">{{ authMsg }}</span>
      </p>

      <button class="btn active full-btn" :disabled="submitting" @click="submit">
        {{ submitting ? '處理中…' : mode === 'signin' ? '登入' : '註冊' }}
      </button>
      <p class="muted note">未登入也可以使用,進度會存在這台裝置;登入後自動合併上傳。</p>
    </template>

    <h2>外觀主題</h2>
    <div class="card">
      <div class="btn-group">
        <button
          class="btn"
          :class="{ active: settings.theme === 'light' }"
          @click="settings.setTheme('light')"
        >
          <Icon name="sun" :size="18" />淺色
        </button>
        <button
          class="btn"
          :class="{ active: settings.theme === 'dark' }"
          @click="settings.setTheme('dark')"
        >
          <Icon name="moon" :size="18" />深色
        </button>
        <button
          class="btn"
          :class="{ active: settings.theme === 'system' }"
          @click="settings.setTheme('system')"
        >
          <Icon name="monitor" :size="18" />跟隨系統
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
      <p class="muted">版本 v0.4.0(P4)</p>
    </div>
  </div>
</template>

<style scoped>
.note {
  margin-bottom: 0;
}

.full-btn {
  width: 100%;
}

.account-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--gradient-brand);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.account-email {
  font-weight: 700;
  margin: 0 0 2px;
}

.auth-title {
  margin: 0.375rem 0 0;
  line-height: 1.3;
}

.mode-switch {
  margin-bottom: 16px;
}

.msg {
  margin: 0 0 4px;
}
</style>
