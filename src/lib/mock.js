import { supabase } from './supabase'

// JLPT「言語知識(文字・語彙+文法)」各級題數配比(不含讀解、聽解)
// 題庫不足時依現有題數縮減,並等比例縮短時間
export const MOCK_BLUEPRINT = {
  N5: { minutes: 30, counts: { kanji_reading: 7, orthography: 5, context_fill: 6, paraphrase: 3, grammar_form: 9, sentence_order: 4, text_grammar: 4 } },
  N4: { minutes: 40, counts: { kanji_reading: 7, orthography: 5, context_fill: 8, paraphrase: 4, usage: 4, grammar_form: 13, sentence_order: 4, text_grammar: 4 } },
  N3: { minutes: 45, counts: { kanji_reading: 8, orthography: 6, context_fill: 11, paraphrase: 5, usage: 5, grammar_form: 13, sentence_order: 5, text_grammar: 5 } },
  N2: { minutes: 50, counts: { kanji_reading: 5, orthography: 5, word_formation: 5, context_fill: 7, paraphrase: 5, usage: 5, grammar_form: 12, sentence_order: 5, text_grammar: 5 } },
  N1: { minutes: 55, counts: { kanji_reading: 6, context_fill: 7, paraphrase: 6, usage: 6, grammar_form: 10, sentence_order: 5, text_grammar: 5 } },
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 依配比組卷;回傳 { questions, minutes, fullCount }
export async function buildMockExam(level) {
  const bp = MOCK_BLUEPRINT[level]
  const { data, error } = await supabase.from('questions').select('*').eq('level', level)
  if (error) throw error

  const byType = {}
  for (const q of data) (byType[q.qtype] ??= []).push(q)

  const questions = []
  for (const [qtype, want] of Object.entries(bp.counts)) {
    const pool = shuffle(byType[qtype] ?? [])
    questions.push(...pool.slice(0, want))
  }

  const fullCount = Object.values(bp.counts).reduce((a, b) => a + b, 0)
  // 題目不足時等比例縮短時間(至少 5 分鐘)
  const minutes = Math.max(5, Math.round((bp.minutes * questions.length) / fullCount))
  return { questions, minutes, fullCount }
}

const HISTORY_KEY = 'jlpt.mockHistory'

export function getMockHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? []
  } catch {
    return []
  }
}

export function addMockHistory(entry) {
  const list = getMockHistory()
  list.unshift(entry)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 20)))
}
