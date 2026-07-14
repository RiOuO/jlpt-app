<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { getWrongMap } from '../lib/localProgress'
import { QTYPE_LABELS } from '../lib/questions'
import { useQuiz } from '../stores/quiz'
import Icon from '../components/Icon.vue'

const router = useRouter()
const quiz = useQuiz()

const list = ref([])
const state = ref('loading')
const errorMsg = ref('')

onMounted(async () => {
  const wrong = getWrongMap()
  const ids = Object.entries(wrong)
    .filter(([, w]) => !w.mastered)
    .map(([id]) => Number(id))
  if (!ids.length) {
    state.value = 'empty'
    return
  }
  try {
    const { data, error } = await supabase.from('questions').select('*').in('id', ids)
    if (error) throw error
    list.value = data
      .map((q) => ({ ...q, wrong_count: wrong[q.id]?.wrong_count ?? 1 }))
      .sort((a, b) => b.wrong_count - a.wrong_count)
    state.value = list.value.length ? 'ready' : 'empty'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
})

function retry() {
  const arr = [...list.value]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  quiz.start(arr)
  router.push('/practice/quiz')
}
</script>

<template>
  <div class="page-header">
    <router-link to="/practice" class="back"><Icon name="chevron-left" :size="18" />返回練習</router-link>
    <h1>錯題本</h1>
  </div>

  <div class="sheet">
    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'empty'" class="card">
      <p><Icon name="trophy" :size="18" /> 錯題本是空的</p>
      <p class="muted">練習時答錯的題目會自動收進來;重練連續答對 2 次會自動移出。</p>
    </div>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>

    <template v-else>
      <button class="btn active full-btn" @click="retry">
        <Icon name="repeat" :size="18" />錯題重練({{ list.length }} 題)
      </button>
      <div class="list">
        <div v-for="q in list" :key="q.id" class="list-item">
          <div class="wrong-row">
            <span class="badge">{{ QTYPE_LABELS[q.qtype] }}</span>
            <span class="badge err">錯 {{ q.wrong_count }} 次</span>
          </div>
          <span class="jp" lang="ja">{{ q.stem }}</span>
        </div>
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
  margin-bottom: 12px;
}

.wrong-row {
  display: flex;
  gap: 8px;
}
</style>
