import { supabase } from './supabase'

export const QTYPE_LABELS = {
  kanji_reading: '漢字読み',
  orthography: '表記',
  word_formation: '語形成',
  context_fill: '文脈規定',
  paraphrase: '言い換え類義',
  usage: '用法',
  grammar_form: '文法形式',
  sentence_order: '文の組み立て(★)',
  text_grammar: '文章の文法',
}

export const ALL_QTYPES = Object.keys(QTYPE_LABELS)

// 符合條件的題數(供設定頁顯示)
export async function countQuestions(level, qtypes) {
  let q = supabase.from('questions').select('id', { count: 'exact', head: true }).eq('level', level)
  if (qtypes.length && qtypes.length < ALL_QTYPES.length) q = q.in('qtype', qtypes)
  const { count, error } = await q
  if (error) throw error
  return count ?? 0
}

// 隨機抽 n 題
export async function fetchRandomQuestions(level, qtypes, n) {
  let q = supabase.from('questions').select('*').eq('level', level)
  if (qtypes.length && qtypes.length < ALL_QTYPES.length) q = q.in('qtype', qtypes)
  const { data, error } = await q
  if (error) throw error
  // Fisher–Yates 洗牌後取前 n 題
  const arr = [...data]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr.slice(0, Math.min(n, arr.length))
}
