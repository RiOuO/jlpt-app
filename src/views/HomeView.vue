<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuth } from '../stores/auth'
import { getStats } from '../lib/stats'
import { QTYPE_LABELS } from '../lib/questions'
import Icon from '../components/Icon.vue'

const auth = useAuth()
const stats = ref(null)

const maxDaily = computed(() =>
  stats.value ? Math.max(1, ...stats.value.daily.map((d) => d.count)) : 1
)

const qtypeRows = computed(() => {
  if (!stats.value) return []
  return Object.entries(stats.value.byQtype)
    .map(([qtype, v]) => ({
      qtype,
      label: QTYPE_LABELS[qtype] ?? qtype,
      ...v,
      rate: Math.round((v.correct / v.total) * 100),
    }))
    .sort((a, b) => a.rate - b.rate)
})

onMounted(async () => {
  // auth.init 完成前 user 可能還沒就緒,稍等一下再讀
  if (!auth.ready) await new Promise((r) => setTimeout(r, 400))
  stats.value = await getStats(auth.user?.id)
})
</script>

<template>
  <div class="page-header">
    <p class="eyebrow">日檢通</p>
    <h1>JLPT 學習之旅</h1>
    <p class="muted" v-if="stats">今天也繼續累積實力吧</p>
  </div>

  <div class="sheet">
    <p v-if="!stats" class="muted">載入中…</p>

    <template v-else-if="stats.total === 0">
      <div class="card">
        <p>歡迎使用日檢通!開始你的 JLPT 學習之旅吧。</p>
        <router-link to="/practice" class="btn active cta"><Icon name="edit" :size="18" />開始練習</router-link>
      </div>
    </template>

    <template v-else>
      <div class="tiles">
        <div class="card tile">
          <p class="tile-num">{{ stats.total }}</p>
          <p class="muted tile-label">總答題數</p>
        </div>
        <div class="card tile">
          <p class="tile-num">{{ stats.rate }}%</p>
          <p class="muted tile-label">正確率</p>
        </div>
        <div class="card tile">
          <p class="tile-num">{{ stats.streak }}<span class="tile-unit">天</span></p>
          <p class="muted tile-label">連續學習</p>
        </div>
        <div class="card tile">
          <p class="tile-num">{{ stats.wrongCount }}</p>
          <p class="muted tile-label">待複習錯題</p>
        </div>
      </div>

      <h2>近 30 天答題量</h2>
      <div class="card">
        <div class="bars">
          <div
            v-for="d in stats.daily"
            :key="d.date"
            class="bar-slot"
            :title="`${d.date}:${d.count} 題`"
          >
            <div class="bar" :style="{ height: (d.count / maxDaily) * 100 + '%' }"></div>
          </div>
        </div>
        <p class="muted bar-caption">
          {{ stats.daily[0].date.slice(5) }} ～ {{ stats.daily[29].date.slice(5) }}
        </p>
      </div>

      <h2>各題型正確率</h2>
      <div class="card">
        <div v-for="row in qtypeRows" :key="row.qtype" class="qtype-row">
          <span class="qtype-label">{{ row.label }}</span>
          <div class="qtype-track">
            <div class="qtype-fill" :style="{ width: row.rate + '%' }"></div>
          </div>
          <span class="muted qtype-rate">{{ row.rate }}%({{ row.correct }}/{{ row.total }})</span>
        </div>
      </div>
    </template>

    <h2>快速開始</h2>
    <div class="quick">
      <router-link to="/practice" class="btn"><Icon name="edit" :size="18" />練習</router-link>
      <router-link to="/practice/mock" class="btn"><Icon name="flag" :size="18" />模擬考</router-link>
      <router-link to="/grammar" class="btn"><Icon name="book" :size="18" />文法</router-link>
      <router-link to="/vocab" class="btn"><Icon name="library" :size="18" />單字</router-link>
    </div>
  </div>
</template>

<style scoped>
.cta {
  text-decoration: none;
  width: 100%;
}

.tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.tile {
  text-align: center;
  margin-bottom: 0;
  padding: 12px;
}

.tile-num {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.tile-unit {
  font-size: 1rem;
  font-weight: 400;
}

.tile-label {
  margin: 2px 0 0;
  font-size: 0.8125rem;
}

.bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 90px;
}

.bar-slot {
  flex: 1;
  height: 100%;
  display: flex;
  align-items: flex-end;
}

.bar {
  width: 100%;
  min-height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--primary);
  opacity: 0.85;
}

.bar-caption {
  margin: 6px 0 0;
  font-size: 0.75rem;
  display: flex;
  justify-content: space-between;
}

.qtype-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
}

.qtype-label {
  flex-shrink: 0;
  width: 7.5em;
  font-size: 0.875rem;
}

.qtype-track {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background: var(--surface-2);
}

.qtype-fill {
  height: 100%;
  border-radius: 4px;
  background: var(--primary);
}

.qtype-rate {
  flex-shrink: 0;
  font-size: 0.75rem;
  min-width: 6em;
  text-align: right;
}

.quick {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.quick .btn {
  text-decoration: none;
}
</style>
