<script setup>
import { ref, computed, watch } from 'vue'
import LevelChips from '../components/LevelChips.vue'
import { getVocabList } from '../lib/content'

const level = ref(localStorage.getItem('jlpt.vocab.level') || 'N5')
const list = ref([])
const state = ref('loading')
const errorMsg = ref('')
const query = ref('')
const posFilter = ref('')
const expandedId = ref(null)

const posOptions = computed(() => [...new Set(list.value.map((v) => v.pos))])

const filtered = computed(() => {
  const q = query.value.trim()
  return list.value.filter((v) => {
    if (posFilter.value && v.pos !== posFilter.value) return false
    if (!q) return true
    return v.word.includes(q) || v.reading.includes(q) || v.meaning_zh.includes(q)
  })
})

async function load() {
  state.value = 'loading'
  try {
    list.value = await getVocabList(level.value)
    state.value = list.value.length ? 'ready' : 'empty'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
}

watch(level, (lv) => {
  localStorage.setItem('jlpt.vocab.level', lv)
  posFilter.value = ''
  expandedId.value = null
  load()
}, { immediate: true })
</script>

<template>
  <div class="page-header">
    <h1>單字</h1>
  </div>

  <div class="sheet">
    <LevelChips v-model="level" />

    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'empty'" class="card">
      <p class="muted">{{ level }} 的單字內容準備中,敬請期待。</p>
    </div>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>

    <template v-else>
      <input
        v-model="query"
        class="search-input"
        type="search"
        placeholder="搜尋單字、讀音或中文意思"
      />
      <div class="chips pos-chips">
        <button class="chip" :class="{ active: posFilter === '' }" @click="posFilter = ''">
          全部
        </button>
        <button
          v-for="p in posOptions"
          :key="p"
          class="chip"
          :class="{ active: posFilter === p }"
          @click="posFilter = p"
        >
          {{ p }}
        </button>
      </div>

      <p class="muted">{{ filtered.length }} / {{ list.length }} 筆</p>

      <div class="list">
        <div
          v-for="v in filtered"
          :key="v.id"
          class="list-item vocab-item"
          @click="expandedId = expandedId === v.id ? null : v.id"
        >
          <div class="vocab-row">
            <span class="jp word">{{ v.word }}</span>
            <span class="kana muted" lang="ja">{{ v.reading }}</span>
            <span class="badge">{{ v.pos }}</span>
          </div>
          <div class="muted">{{ v.meaning_zh }}</div>
          <div v-if="expandedId === v.id && v.example_jp" class="vocab-example">
            <p class="jp" lang="ja">{{ v.example_jp }}</p>
            <p class="muted">{{ v.example_zh }}</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.pos-chips {
  margin-top: 8px;
}

.vocab-item {
  cursor: pointer;
}

.vocab-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.word {
  font-size: 1.125rem;
  font-weight: 600;
}

.vocab-example {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--border);
}

.vocab-example p {
  margin: 2px 0;
}
</style>
