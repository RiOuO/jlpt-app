// 將 seed JSON 轉為 INSERT SQL:node scripts/seed-to-sql.mjs <seed.json> [輸出.sql]
// 以 dollar-quoting 避免跳脫問題;jsonb/array 欄位自動處理
import { readFileSync, writeFileSync } from 'node:fs'

const COLUMNS = {
  grammar_points: ['level', 'pattern', 'connection', 'meaning_zh', 'explanation', 'examples', 'comparison', 'sort_order'],
  vocabulary: ['level', 'word', 'reading', 'accent', 'pos', 'meaning_zh', 'example_jp', 'example_zh', 'sort_order'],
  questions: ['level', 'category', 'qtype', 'passage', 'stem', 'options', 'answer_index', 'explanation'],
  articles: ['level', 'category', 'title', 'title_zh', 'summary_zh', 'body', 'source', 'word_count', 'sort_order'],
}
const JSONB_COLS = new Set(['examples', 'options', 'body'])
const TAG = '$seed$'

function lit(value, col) {
  if (value === undefined || value === null) return 'null'
  if (typeof value === 'number') return String(value)
  const text = JSONB_COLS.has(col) ? JSON.stringify(value) : String(value)
  if (text.includes(TAG)) throw new Error(`內容含 ${TAG},無法安全引用`)
  return `${TAG}${text}${TAG}` + (JSONB_COLS.has(col) ? '::jsonb' : '')
}

const [input, output] = process.argv.slice(2)
const doc = JSON.parse(readFileSync(input, 'utf8'))
const cols = COLUMNS[doc.table]
if (!cols) throw new Error(`未知 table:${doc.table}`)

const values = doc.rows
  .map((row) => '  (' + cols.map((c) => lit(row[c], c)).join(', ') + ')')
  .join(',\n')

const sql = `insert into public.${doc.table} (${cols.join(', ')}) values\n${values};\n`
if (output) {
  writeFileSync(output, sql, 'utf8')
  console.log(`已寫入 ${output}(${doc.rows.length} 筆)`)
} else {
  console.log(sql)
}
