<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LevelChips from '../components/LevelChips.vue'
import { QTYPE_LABELS, ALL_QTYPES, countQuestions, fetchRandomQuestions } from '../lib/questions'
import { getWrongAnswerIds } from '../lib/localProgress'
import { useQuiz } from '../stores/quiz'
import Icon from '../components/Icon.vue'

const router = useRouter()
const quiz = useQuiz()
const wrongCount = getWrongAnswerIds().length

const level = ref(localStorage.getItem('jlpt.practice.level') || 'N5')
const selectedTypes = ref([...ALL_QTYPES])
const count = ref(10)
const customCount = ref('')
const available = ref(null)
const starting = ref(false)
const errorMsg = ref('')

const COUNT_OPTIONS = [10, 20, 50]

function toggleType(t) {
  const i = selectedTypes.value.indexOf(t)
  if (i >= 0) selectedTypes.value.splice(i, 1)
  else selectedTypes.value.push(t)
}

function toggleAll() {
  selectedTypes.value = selectedTypes.value.length === ALL_QTYPES.length ? [] : [...ALL_QTYPES]
}

async function refreshCount() {
  available.value = null
  if (!selectedTypes.value.length) {
    available.value = 0
    return
  }
  try {
    available.value = await countQuestions(level.value, selectedTypes.value)
  } catch (e) {
    errorMsg.value = e.message
  }
}

watch([level, selectedTypes], () => {
  localStorage.setItem('jlpt.practice.level', level.value)
  refreshCount()
}, { immediate: true, deep: true })

async function start() {
  const n = customCount.value ? Number(customCount.value) : count.value
  if (!n || n < 1 || !selectedTypes.value.length || !available.value) return
  starting.value = true
  errorMsg.value = ''
  try {
    const questions = await fetchRandomQuestions(level.value, selectedTypes.value, n)
    quiz.start(questions)
    router.push('/practice/quiz')
  } catch (e) {
    errorMsg.value = e.message
  } finally {
    starting.value = false
  }
}
</script>

<template>
  <div class="page-header">
    <h1>練習</h1>
  </div>

  <div class="sheet">
    <router-link to="/practice/wrong" class="list-item wrong-entry">
      <span class="entry-label"><Icon name="book" :size="18" />錯題本</span>
      <span class="muted">{{ wrongCount ? `${wrongCount} 題待複習` : '目前沒有錯題' }}</span>
    </router-link>
    <router-link to="/practice/mock" class="list-item wrong-entry">
      <span class="entry-label"><Icon name="flag" :size="18" />模擬考</span>
      <span class="muted">計時作答・參考分數</span>
    </router-link>

    <h2>級別</h2>
    <LevelChips v-model="level" />

    <h2>題型</h2>
    <div class="chips">
      <button
        class="chip"
        :class="{ active: selectedTypes.length === ALL_QTYPES.length }"
        @click="toggleAll"
      >
        全部
      </button>
      <button
        v-for="(label, t) in QTYPE_LABELS"
        :key="t"
        class="chip"
        :class="{ active: selectedTypes.includes(t) }"
        @click="toggleType(t)"
      >
        {{ label }}
      </button>
    </div>

    <h2>題數</h2>
    <div class="chips">
      <button
        v-for="n in COUNT_OPTIONS"
        :key="n"
        class="chip"
        :class="{ active: !customCount && count === n }"
        @click="count = n; customCount = ''"
      >
        {{ n }} 題
      </button>
      <input
        v-model="customCount"
        class="chip custom-count"
        type="number"
        min="1"
        placeholder="自訂"
        inputmode="numeric"
      />
    </div>

    <div class="card">
      <p class="muted">
        符合條件的題目:
        <template v-if="available === null">計算中…</template>
        <template v-else>{{ available }} 題</template>
      </p>
      <p v-if="errorMsg"><span class="badge err">{{ errorMsg }}</span></p>
      <button
        class="btn active start-btn"
        :disabled="starting || !available"
        @click="start"
      >
        {{ starting ? '出題中…' : '開始練習' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.wrong-entry {
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.entry-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.custom-count {
  width: 80px;
  text-align: center;
}

.start-btn {
  width: 100%;
  font-size: 1.0625rem;
}

.start-btn:disabled {
  opacity: 0.5;
}
</style>
