<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMock } from '../stores/mock'
import { useAuth } from '../stores/auth'
import { QTYPE_LABELS } from '../lib/questions'
import { syncToCloud } from '../lib/sync'
import Icon from '../components/Icon.vue'

const router = useRouter()
const mock = useMock()
const auth = useAuth()

if (!mock.total) router.replace('/practice/mock')

const now = ref(Date.now())
const confirmSubmit = ref(false)
let timer

const remaining = computed(() => Math.max(0, mock.deadline - now.value))
const remainText = computed(() => {
  const s = Math.floor(remaining.value / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
})

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
    if (remaining.value <= 0 && !mock.finished) submit()
  }, 1000)
})
onUnmounted(() => clearInterval(timer))

async function submit() {
  confirmSubmit.value = false
  await mock.submit(auth.user?.id)
  if (auth.user) syncToCloud(auth.user.id)
}

function quit() {
  mock.reset()
  router.push('/practice/mock')
}
</script>

<template>
  <template v-if="mock.total">
    <!-- 結果與解析 -->
    <template v-if="mock.finished">
      <div class="page-header">
        <h1>模擬考結果</h1>
      </div>
      <div class="sheet">
        <div class="card solid result-card">
          <p class="score">{{ mock.score }} <span class="score-unit">/ 60</span></p>
          <p class="muted">參考分數(依正式配分比例換算)</p>
          <p>答對 {{ mock.correctCount }} / {{ mock.total }} 題</p>
        </div>

        <h2>逐題解析</h2>
        <div v-for="(r, i) in mock.review" :key="i" class="card">
          <p>
            <span class="badge">{{ i + 1 }}. {{ QTYPE_LABELS[r.question.qtype] }}</span>
            <span class="badge" :class="r.correct ? 'ok' : 'err'">{{ r.correct ? '答對' : '答錯' }}</span>
          </p>
          <p v-if="r.question.passage" class="jp passage" lang="ja">{{ r.question.passage }}</p>
          <p class="jp" lang="ja">{{ r.question.stem }}</p>
          <p>
            你的答案:<span class="jp" :class="r.correct ? 'correct-text' : 'wrong-text'">
              {{ r.picked !== undefined && r.picked !== null ? r.question.options[r.picked] : '(未作答)' }}</span><br />
            <template v-if="!r.correct">
              正確答案:<span class="jp correct-text">{{ r.question.options[r.question.answer_index] }}</span>
            </template>
          </p>
          <p class="muted explanation">{{ r.question.explanation }}</p>
        </div>

        <button class="btn active full-btn" @click="quit">回模擬考首頁</button>
      </div>
    </template>

    <!-- 作答中 -->
    <template v-else>
      <div class="page-header quiz-header">
        <button class="quit" @click="quit"><Icon name="x" :size="16" />放棄</button>
        <span class="timer" :class="{ urgent: remaining < 5 * 60 * 1000 }">
          <Icon name="clock" :size="18" />{{ remainText }}
        </span>
        <button class="btn submit-btn" @click="confirmSubmit = true">交卷</button>
      </div>

      <div class="sheet">
        <div class="numgrid">
          <button
            v-for="(q, i) in mock.questions"
            :key="i"
            class="numcell"
            :class="{ current: i === mock.index, answered: mock.answers[i] !== undefined && mock.answers[i] !== null }"
            @click="mock.goto(i)"
          >
            {{ i + 1 }}
          </button>
        </div>

        <p class="badge">第 {{ mock.index + 1 }} 題・{{ QTYPE_LABELS[mock.current.qtype] }}</p>
        <div v-if="mock.current.passage" class="card">
          <p class="jp passage" lang="ja">{{ mock.current.passage }}</p>
        </div>
        <p class="jp stem" lang="ja">{{ mock.current.stem }}</p>
        <p v-if="mock.current.qtype === 'sentence_order'" class="muted">請選出應填入 ★ 位置的選項</p>

        <div class="options">
          <button
            v-for="(opt, i) in mock.current.options"
            :key="i"
            class="btn option"
            :class="{ picked: mock.answers[mock.index] === i }"
            @click="mock.pick(i)"
          >
            <span class="option-num">{{ i + 1 }}</span>
            <span class="jp" lang="ja">{{ opt }}</span>
          </button>
        </div>

        <div class="nav-row">
          <button class="btn" :disabled="mock.index === 0" @click="mock.goto(mock.index - 1)">
            <Icon name="chevron-left" :size="18" />上一題
          </button>
          <button class="btn" :disabled="mock.index === mock.total - 1" @click="mock.goto(mock.index + 1)">
            下一題<Icon name="chevron-right" :size="18" />
          </button>
        </div>

        <!-- 交卷確認 -->
        <div v-if="confirmSubmit" class="overlay" @click.self="confirmSubmit = false">
          <div class="card solid dialog">
            <p><strong>確定要交卷嗎?</strong></p>
            <p class="muted">已作答 {{ mock.answeredCount }} / {{ mock.total }} 題,未作答視為答錯。</p>
            <div class="btn-group">
              <button class="btn" @click="confirmSubmit = false">繼續作答</button>
              <button class="btn active" @click="submit">交卷</button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </template>
</template>

<style scoped>
.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.quit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  min-height: 44px;
}

.timer {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  font-size: 1.125rem;
  font-variant-numeric: tabular-nums;
}

.timer.urgent {
  color: var(--danger);
}

.submit-btn {
  min-height: 36px;
}

.numgrid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  margin-bottom: 14px;
}

.numcell {
  min-height: 30px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  font-size: 0.75rem;
  cursor: pointer;
}

.numcell.answered {
  background: color-mix(in srgb, var(--primary) 18%, var(--surface));
  color: var(--text);
}

.numcell.current {
  border-color: var(--primary);
  outline: 1px solid var(--primary);
}

.stem {
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 1.8;
}

.passage {
  line-height: 1.9;
  margin: 0;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 14px 0;
}

.option {
  justify-content: flex-start;
  gap: 12px;
  min-height: 52px;
  text-align: left;
  font-size: 1.0625rem;
}

.option.picked {
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 15%, var(--surface));
}

.option-num {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--surface-2);
  color: var(--text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8125rem;
}

.nav-row {
  display: flex;
  gap: 8px;
}

.nav-row .btn {
  flex: 1;
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--page-pad-x);
  z-index: 10;
}

.dialog {
  width: 100%;
  max-width: 360px;
}

.result-card {
  text-align: center;
}

.score {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 8px 0 0;
}

.score-unit {
  font-size: 1.125rem;
  font-weight: 400;
  color: var(--text-2);
}

.correct-text {
  color: var(--success);
  font-weight: 600;
}

.wrong-text {
  color: var(--danger);
  font-weight: 600;
}

.explanation {
  white-space: pre-wrap;
  margin-bottom: 0;
}

.full-btn {
  width: 100%;
  font-size: 1.0625rem;
  margin-bottom: 8px;
}
</style>
