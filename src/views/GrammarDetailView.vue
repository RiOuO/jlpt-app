<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getGrammarPoint } from '../lib/content'
import Icon from '../components/Icon.vue'

const route = useRoute()
const g = ref(null)
const state = ref('loading')
const errorMsg = ref('')

onMounted(async () => {
  try {
    g.value = await getGrammarPoint(route.params.id)
    state.value = 'ready'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
})
</script>

<template>
  <div class="page-header">
    <router-link to="/grammar" class="back"><Icon name="chevron-left" :size="18" />返回文法列表</router-link>
    <template v-if="state === 'ready'">
      <h1 class="jp">{{ g.pattern }}</h1>
      <p><span class="badge">{{ g.level }}</span></p>
    </template>
  </div>

  <div class="sheet">
    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>

    <template v-else>
      <div class="card">
        <p v-if="g.connection"><strong>接續:</strong><span class="jp">{{ g.connection }}</span></p>
        <p><strong>意義:</strong>{{ g.meaning_zh }}</p>
        <p v-if="g.explanation" class="explanation">{{ g.explanation }}</p>
      </div>

      <h2>例句</h2>
      <div v-for="(ex, i) in g.examples" :key="i" class="card example">
        <p class="jp ex-jp" lang="ja">{{ ex.jp }}</p>
        <p class="kana muted" lang="ja">{{ ex.kana }}</p>
        <p>{{ ex.zh }}</p>
      </div>

      <template v-if="g.comparison">
        <h2>辨析</h2>
        <div class="card">
          <p class="explanation">{{ g.comparison }}</p>
        </div>
      </template>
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

.explanation {
  white-space: pre-wrap;
}

.ex-jp {
  font-size: 1.0625rem;
  font-weight: 500;
  margin-bottom: 2px;
}

.kana {
  margin-top: 0;
  margin-bottom: 4px;
}

.example p:last-child {
  margin-bottom: 0;
}
</style>
