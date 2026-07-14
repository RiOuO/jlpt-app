<script setup>
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuiz } from '../stores/quiz'
import { useAuth } from '../stores/auth'
import { QTYPE_LABELS } from '../lib/questions'
import { syncToCloud } from '../lib/sync'
import Icon from '../components/Icon.vue'

const router = useRouter()
const quiz = useQuiz()
const auth = useAuth()

// 練習結束時,已登入者自動把本機進度推上雲端
watch(() => quiz.finished, (finished) => {
  if (finished && auth.user) syncToCloud(auth.user.id)
})

// 直接進入本頁但沒有進行中的練習時,導回設定頁
if (!quiz.total) router.replace('/practice')

const progress = computed(() => (quiz.total ? ((quiz.index + 1) / quiz.total) * 100 : 0))

function optionClass(i) {
  const ans = quiz.answers[quiz.index]
  if (!ans) return ''
  if (i === quiz.current.answer_index) return 'correct'
  if (i === ans.picked) return 'wrong'
  return 'dimmed'
}

function quit() {
  quiz.reset()
  router.push('/practice')
}
</script>

<template>
  <template v-if="quiz.total">
    <!-- 結果頁 -->
    <template v-if="quiz.finished">
      <div class="page-header">
        <h1>練習結果</h1>
      </div>
      <div class="sheet">
        <div class="card solid result-card">
          <p class="score">{{ quiz.correctCount }} / {{ quiz.total }}</p>
          <p class="muted">正確率 {{ Math.round((quiz.correctCount / quiz.total) * 100) }}%</p>
        </div>

        <template v-if="quiz.wrongList.length">
          <h2>答錯的題目({{ quiz.wrongList.length }})</h2>
          <div v-for="(w, i) in quiz.wrongList" :key="i" class="card">
            <p class="badge">{{ QTYPE_LABELS[w.question.qtype] }}</p>
            <p v-if="w.question.passage" class="jp passage" lang="ja">{{ w.question.passage }}</p>
            <p class="jp" lang="ja">{{ w.question.stem }}</p>
            <p>
              你的答案:<span class="wrong-text jp">{{ w.question.options[w.answer.picked] }}</span><br />
              正確答案:<span class="correct-text jp">{{ w.question.options[w.question.answer_index] }}</span>
            </p>
            <p class="muted explanation">{{ w.question.explanation }}</p>
          </div>
        </template>
        <div v-else class="card">
          <p><Icon name="trophy" :size="18" /> 全對!太厲害了!</p>
        </div>

        <button class="btn active full-btn" @click="quit">再練一次</button>
      </div>
    </template>

    <!-- 作答頁 -->
    <template v-else>
      <div class="page-header quiz-header">
        <button class="quit" @click="quit"><Icon name="x" :size="16" />結束</button>
        <span class="muted">第 {{ quiz.index + 1 }} / {{ quiz.total }} 題</span>
      </div>

      <div class="sheet">
        <div class="progress"><div class="progress-bar" :style="{ width: progress + '%' }"></div></div>

        <p class="badge">{{ QTYPE_LABELS[quiz.current.qtype] }}</p>
        <div v-if="quiz.current.passage" class="card passage-card">
          <p class="jp passage" lang="ja">{{ quiz.current.passage }}</p>
        </div>
        <p class="jp stem" lang="ja">{{ quiz.current.stem }}</p>
        <p v-if="quiz.current.qtype === 'sentence_order'" class="muted hint">
          請選出應填入 ★ 位置的選項
        </p>

        <div class="options">
          <button
            v-for="(opt, i) in quiz.current.options"
            :key="i"
            class="btn option"
            :class="optionClass(i)"
            :disabled="quiz.answered"
            @click="quiz.pick(i)"
          >
            <span class="option-num">{{ i + 1 }}</span>
            <span class="jp" lang="ja">{{ opt }}</span>
          </button>
        </div>

        <template v-if="quiz.answered">
          <div class="card feedback" :class="quiz.answers[quiz.index].correct ? 'fb-ok' : 'fb-no'">
            <p class="fb-title">
              <Icon :name="quiz.answers[quiz.index].correct ? 'check-circle' : 'x-circle'" :size="20" />
              {{ quiz.answers[quiz.index].correct ? '答對了!' : '答錯了' }}
            </p>
            <p class="explanation">{{ quiz.current.explanation }}</p>
          </div>
          <button class="btn active full-btn" @click="quiz.next()">
            {{ quiz.index === quiz.total - 1 ? '看結果' : '下一題' }}
          </button>
        </template>
      </div>
    </template>
  </template>
</template>

<style scoped>
.quiz-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.quit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: #fff;
  font-size: 0.9375rem;
  cursor: pointer;
  min-height: 44px;
}

.progress {
  height: 6px;
  border-radius: 3px;
  background: var(--surface-2);
  margin-bottom: 16px;
}

.progress-bar {
  height: 100%;
  border-radius: 3px;
  background: var(--primary);
  transition: width 0.2s;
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

.hint {
  margin-top: -8px;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 16px 0;
}

.option {
  justify-content: flex-start;
  gap: 12px;
  min-height: 52px;
  text-align: left;
  font-size: 1.0625rem;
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

.option.correct {
  border-color: var(--success);
  background: color-mix(in srgb, var(--success) 12%, var(--surface));
}

.option.wrong {
  border-color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, var(--surface));
}

.option.dimmed {
  opacity: 0.55;
}

.option:disabled {
  cursor: default;
  color: var(--text);
}

.feedback.fb-ok {
  border-color: var(--success);
}

.feedback.fb-no {
  border-color: var(--danger);
}

.fb-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  margin-top: 0;
}

.feedback.fb-ok .fb-title {
  color: var(--success);
}

.feedback.fb-no .fb-title {
  color: var(--danger);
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

.result-card {
  text-align: center;
}

.score {
  font-size: 2.25rem;
  font-weight: 700;
  margin: 8px 0 4px;
}

.correct-text {
  color: var(--success);
  font-weight: 600;
}

.wrong-text {
  color: var(--danger);
  font-weight: 600;
}
</style>
