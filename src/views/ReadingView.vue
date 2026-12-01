<script setup>
import { ref, watch } from 'vue'
import LevelChips from '../components/LevelChips.vue'
import Furigana from '../components/Furigana.vue'
import { getArticleList } from '../lib/content'

const CATEGORY_LABELS = {
  news: '新聞',
  essay: '短文',
  story: '故事',
  culture: '文化',
  life: '生活',
  dialogue: '對話',
  kansai: '大阪腔',
}

const level = ref(localStorage.getItem('jlpt.reading.level') || 'N5')
const list = ref([])
const state = ref('loading') // loading | ready | empty | error
const errorMsg = ref('')

async function load() {
  state.value = 'loading'
  try {
    list.value = await getArticleList(level.value)
    state.value = list.value.length ? 'ready' : 'empty'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
}

watch(level, (lv) => {
  localStorage.setItem('jlpt.reading.level', lv)
  load()
}, { immediate: true })
</script>

<template>
  <div class="page-header">
    <h1>閱讀</h1>
    <p class="muted">各級別新聞短文,附平假名與中文翻譯</p>
  </div>

  <div class="sheet">
    <LevelChips v-model="level" />

    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'empty'" class="card">
      <p class="muted">{{ level }} 的閱讀內容準備中,敬請期待。</p>
    </div>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>
    <div v-else class="list">
      <router-link
        v-for="a in list"
        :key="a.id"
        class="list-item article-item"
        :to="`/reading/${a.id}`"
      >
        <span class="badge">{{ CATEGORY_LABELS[a.category] ?? a.category }}</span>
        <span class="art-title"><Furigana :text="a.title" /></span>
        <span class="art-title-zh">{{ a.title_zh }}</span>
        <span v-if="a.summary_zh" class="muted art-summary">{{ a.summary_zh }}</span>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.article-item {
  gap: 5px;
  padding: 16px 2px;
}
.badge {
  align-self: flex-start;
}
.art-title {
  font-size: 1.125rem;
  font-weight: 600;
}
.art-title-zh {
  font-size: 0.9375rem;
  color: var(--text-2);
}
.art-summary {
  margin-top: 2px;
}
</style>
