// 內容 seed 檔驗證:node scripts/validate-content.mjs [檔案...]
// 無參數時驗證 supabase/seed/*.json
// seed 格式:{ "table": "grammar_points"|"vocabulary"|"questions", "rows": [...] }
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']
const QTYPES = [
  'kanji_reading', 'orthography', 'word_formation',
  'context_fill', 'paraphrase', 'usage',
  'grammar_form', 'sentence_order', 'text_grammar',
]

const validators = {
  grammar_points(row, err) {
    if (!LEVELS.includes(row.level)) err('level 不合法')
    if (!row.pattern?.trim()) err('缺 pattern')
    if (!row.meaning_zh?.trim()) err('缺 meaning_zh')
    if (!Array.isArray(row.examples) || row.examples.length < 2) err('examples 至少 2 句')
    for (const ex of row.examples ?? []) {
      if (!ex.jp?.trim() || !ex.kana?.trim() || !ex.zh?.trim()) err('例句需含 jp/kana/zh')
    }
  },
  vocabulary(row, err) {
    if (!LEVELS.includes(row.level)) err('level 不合法')
    if (!row.word?.trim()) err('缺 word')
    if (!row.reading?.trim()) err('缺 reading')
    if (!row.pos?.trim()) err('缺 pos')
    if (!row.meaning_zh?.trim()) err('缺 meaning_zh')
  },
  questions(row, err) {
    if (!LEVELS.includes(row.level)) err('level 不合法')
    if (!['vocab', 'grammar'].includes(row.category)) err('category 不合法')
    if (!QTYPES.includes(row.qtype)) err(`qtype 不合法:${row.qtype}`)
    if (!row.stem?.trim()) err('缺 stem')
    if (!Array.isArray(row.options) || row.options.length !== 4) err('options 必須 4 個')
    if (new Set(row.options).size !== (row.options?.length ?? 0)) err('options 有重複')
    if (!Number.isInteger(row.answer_index) || row.answer_index < 0 || row.answer_index > 3)
      err('answer_index 必須 0–3')
    if (!row.explanation?.trim()) err('缺 explanation')
    if (row.qtype === 'text_grammar' && !row.passage?.trim()) err('text_grammar 需有 passage')
  },
}

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync('supabase/seed').filter((f) => f.endsWith('.json')).map((f) => join('supabase/seed', f))

let totalErrors = 0
let totalRows = 0

for (const file of files) {
  const doc = JSON.parse(readFileSync(file, 'utf8'))
  const validate = validators[doc.table]
  if (!validate) {
    console.error(`${file}: 未知 table「${doc.table}」`)
    totalErrors++
    continue
  }
  doc.rows.forEach((row, i) => {
    validate(row, (msg) => {
      console.error(`${file} [${i}] ${row.pattern ?? row.word ?? row.stem?.slice(0, 20)}: ${msg}`)
      totalErrors++
    })
  })
  totalRows += doc.rows.length
  console.log(`${file}: ${doc.rows.length} 筆(${doc.table})`)
}

console.log(totalErrors ? `\n❌ ${totalErrors} 個錯誤` : `\n✅ 共 ${totalRows} 筆全部通過`)
process.exit(totalErrors ? 1 : 0)
