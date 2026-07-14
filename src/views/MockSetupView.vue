<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LevelChips from '../components/LevelChips.vue'
import { MOCK_BLUEPRINT, buildMockExam, getMockHistory } from '../lib/mock'
import { QTYPE_LABELS } from '../lib/questions'
import { countQuestions } from '../lib/questions'
import { useMock } from '../stores/mock'
import Icon from '../components/Icon.vue'

const router = useRouter()
const mock = useMock()

const level = ref(localStorage.getItem('jlpt.mock.level') || 'N5')
const available = ref(null)
const starting = ref(false)
const errorMsg = ref('')
const history = getMockHistory()

watch(level, async (lv) => {
  localStorage.setItem('jlpt.mock.level', lv)
  available.value = null
  available.value = await countQuestions(lv, [])
}, { immediate: true })

async function start() {
  starting.value = true
  errorMsg.value = ''
  try {
    const { questions, minutes } = await buildMockExam(level.value)
    if (!questions.length) {
      errorMsg.value = '此級別目前沒有題目'
      return
    }
    mock.start(level.value, questions, minutes)
    router.push('/practice/mock/exam')
  } catch (e) {
    errorMsg.value = e.message
  } finally {
    starting.value = false
  }
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' })
}
</script>

<template>
  <div class="page-header">
    <router-link to="/practice" class="back"><Icon name="chevron-left" :size="18" />返回練習</router-link>
    <h1>模擬考</h1>
    <p class="muted">
      依 JLPT「言語知識(文字・語彙・文法)」正式題數配比組卷(不含讀解與聽解),
      計時作答、交卷後統一對答案並給 60 分制參考分數。題庫不足時依現有題數等比縮減。
    </p>
  </div>

  <div class="sheet">
    <h2>級別</h2>
    <LevelChips v-model="level" />

    <div class="card">
      <p><strong>{{ level }} 模擬卷配比</strong></p>
      <p class="muted blueprint">
        <template v-for="(n, t) in MOCK_BLUEPRINT[level].counts" :key="t">
          {{ QTYPE_LABELS[t] }}×{{ n }}、
        </template>
        共 {{ Object.values(MOCK_BLUEPRINT[level].counts).reduce((a, b) => a + b, 0) }} 題
        / {{ MOCK_BLUEPRINT[level].minutes }} 分鐘
      </p>
      <p class="muted">
        此級別題庫:
        <template v-if="available === null">計算中…</template>
        <template v-else>{{ available }} 題</template>
      </p>
      <p v-if="errorMsg"><span class="badge err">{{ errorMsg }}</span></p>
      <button class="btn active full-btn" :disabled="starting || !available" @click="start">
        {{ starting ? '組卷中…' : '開始模擬考' }}
      </button>
    </div>

    <template v-if="history.length">
      <h2>模考紀錄</h2>
      <div class="card">
        <p v-for="(h, i) in history" :key="i" class="history-row">
          <span class="muted">{{ fmtDate(h.at) }}</span>
          <span class="badge">{{ h.level }}</span>
          <span>{{ h.correct }}/{{ h.total }}</span>
          <span class="score-text">{{ h.score }} 分</span>
        </p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.back {
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-weight: 600;
  padding: 8px 0;
}

.full-btn {
  width: 100%;
  font-size: 1.0625rem;
}

.full-btn:disabled {
  opacity: 0.5;
}

.blueprint {
  line-height: 1.8;
}

.history-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.score-text {
  font-weight: 600;
  color: var(--primary);
}
</style>
