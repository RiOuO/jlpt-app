<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getArticle } from '../lib/content'
import Furigana from '../components/Furigana.vue'
import Icon from '../components/Icon.vue'

const route = useRoute()
const a = ref(null)
const state = ref('loading')
const errorMsg = ref('')

const showFurigana = ref(localStorage.getItem('jlpt.reading.furigana') !== '0')
const showZh = ref(localStorage.getItem('jlpt.reading.zh') !== '0')

function toggleFurigana() {
  showFurigana.value = !showFurigana.value
  localStorage.setItem('jlpt.reading.furigana', showFurigana.value ? '1' : '0')
}
function toggleZh() {
  showZh.value = !showZh.value
  localStorage.setItem('jlpt.reading.zh', showZh.value ? '1' : '0')
}

onMounted(async () => {
  try {
    a.value = await getArticle(route.params.id)
    state.value = 'ready'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
})
</script>

<template>
  <div class="page-header">
    <router-link to="/reading" class="back"><Icon name="chevron-left" :size="18" />返回閱讀列表</router-link>
    <template v-if="state === 'ready'">
      <h1 class="art-title"><Furigana :text="a.title" /></h1>
      <p class="art-title-zh">{{ a.title_zh }}</p>
      <p><span class="badge">{{ a.level }}</span></p>
    </template>
  </div>

  <div class="sheet">
    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>

    <template v-else>
      <div class="toolbar">
        <button class="icon-btn" :class="{ on: showFurigana }" @click="toggleFurigana">
          <Icon name="type" :size="18" />假名
        </button>
        <button class="icon-btn" :class="{ on: showZh }" @click="toggleZh">
          <Icon name="book" :size="18" />翻譯
        </button>
      </div>

      <p v-if="a.summary_zh" class="muted summary">{{ a.summary_zh }}</p>

      <div class="body" :class="{ 'no-furigana': !showFurigana }">
        <div v-for="(p, i) in a.body" :key="i" class="para">
          <p class="jp para-jp" lang="ja"><Furigana :text="p.jp" /></p>
          <p v-show="showZh" class="para-zh">{{ p.zh }}</p>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.art-title {
  font-size: 1.375rem;
}
.art-title-zh {
  color: rgba(255, 255, 255, 0.8);
  margin: 4px 0 8px;
  font-size: 0.9375rem;
}

.toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.toolbar .icon-btn {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-pill);
  padding: 0 14px;
  min-height: 38px;
  font-size: 0.875rem;
  font-weight: 600;
}
.toolbar .icon-btn.on {
  border-color: var(--primary);
  color: var(--primary);
}

.summary {
  margin: 0 0 16px;
}

.para {
  margin-bottom: 18px;
}
.para-jp {
  font-size: 1.0625rem;
  margin: 0;
}
.para-zh {
  color: var(--text-2);
  font-size: 0.9375rem;
  margin: 6px 0 0;
  padding-left: 12px;
  border-left: 2px solid var(--border);
}

/* 隱藏假名時,ruby 標音不佔空間 */
.no-furigana :deep(rt) {
  display: none;
}
.no-furigana .para-jp {
  line-height: 1.9;
}
</style>
