<script setup>
import { ref, watch } from 'vue'
import LevelChips from '../components/LevelChips.vue'
import { getGrammarList } from '../lib/content'

const level = ref(localStorage.getItem('jlpt.grammar.level') || 'N5')
const list = ref([])
const state = ref('loading') // loading | ready | empty | error
const errorMsg = ref('')

async function load() {
  state.value = 'loading'
  try {
    list.value = await getGrammarList(level.value)
    state.value = list.value.length ? 'ready' : 'empty'
  } catch (e) {
    state.value = 'error'
    errorMsg.value = e.message
  }
}

watch(level, (lv) => {
  localStorage.setItem('jlpt.grammar.level', lv)
  load()
}, { immediate: true })
</script>

<template>
  <div class="page-header">
    <h1>文法</h1>
  </div>

  <div class="sheet">
    <LevelChips v-model="level" />

    <p v-if="state === 'loading'" class="muted">載入中…</p>
    <div v-else-if="state === 'empty'" class="card">
      <p class="muted">{{ level }} 的文法內容準備中,敬請期待。</p>
    </div>
    <div v-else-if="state === 'error'" class="card">
      <p><span class="badge err">載入失敗</span></p>
      <p class="muted">{{ errorMsg }}</p>
    </div>
    <div v-else class="list">
      <router-link
        v-for="g in list"
        :key="g.id"
        class="list-item"
        :to="`/grammar/${g.id}`"
      >
        <span class="jp pattern">{{ g.pattern }}</span>
        <span class="muted">{{ g.meaning_zh }}</span>
      </router-link>
    </div>
  </div>
</template>

<style scoped>
.pattern {
  font-weight: 600;
}
</style>
