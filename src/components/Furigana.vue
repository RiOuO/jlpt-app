<script setup>
import { computed } from 'vue'

// 解析 furigana 標記:「漢字[かな]」→ <ruby>漢字<rt>かな</rt></ruby>
// [] 前緊鄰的漢字串為注音對象,其餘文字原樣輸出。
const props = defineProps({
  text: { type: String, default: '' },
})

const KANJI = /([㐀-鿿一-鿿々〆ヶ]+)\[([^\]]+)\]/g

const tokens = computed(() => {
  const out = []
  let last = 0
  let m
  KANJI.lastIndex = 0
  while ((m = KANJI.exec(props.text)) !== null) {
    if (m.index > last) out.push({ t: props.text.slice(last, m.index) })
    out.push({ b: m[1], r: m[2] })
    last = m.index + m[0].length
  }
  if (last < props.text.length) out.push({ t: props.text.slice(last) })
  return out
})
</script>

<template>
  <span class="furigana jp" lang="ja"
    ><template v-for="(tok, i) in tokens" :key="i"
      ><ruby v-if="tok.r">{{ tok.b }}<rt>{{ tok.r }}</rt></ruby
      ><template v-else>{{ tok.t }}</template></template
    ></span
  >
</template>

<style scoped>
.furigana {
  line-height: 2.1;
}
rt {
  font-size: 0.58em;
  font-weight: 400;
  color: var(--text-2);
  user-select: none;
}
</style>
