import { supabase } from './supabase'
import { getAnswerLogs, getWrongAnswerIds } from './localProgress'

function localDate(iso) {
  return new Date(iso).toLocaleDateString('sv') // YYYY-MM-DD(本地時區)
}

// 彙整雲端 + 未同步本機的作答紀錄
export async function getStats(userId) {
  let logs = []
  if (userId && supabase) {
    const { data, error } = await supabase
      .from('answer_logs')
      .select('question_id, is_correct, answered_at')
      .eq('user_id', userId)
    if (!error && data) logs = data
  }
  logs = logs.concat(getAnswerLogs())

  const total = logs.length
  const correct = logs.filter((l) => l.is_correct).length

  // 近 30 天每日答題數
  const byDate = {}
  for (const l of logs) {
    const d = localDate(l.answered_at)
    byDate[d] = (byDate[d] ?? 0) + 1
  }
  const daily = []
  const today = new Date()
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('sv')
    daily.push({ date: key, count: byDate[key] ?? 0 })
  }

  // 連續學習天數(今天沒答題時,從昨天起算不中斷)
  let streak = 0
  const cursor = new Date(today)
  if (!byDate[cursor.toLocaleDateString('sv')]) cursor.setDate(cursor.getDate() - 1)
  while (byDate[cursor.toLocaleDateString('sv')]) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  // 各題型正確率(需查題目的 qtype)
  const ids = [...new Set(logs.map((l) => l.question_id))]
  const byQtype = {}
  if (ids.length && supabase) {
    const { data } = await supabase.from('questions').select('id, qtype').in('id', ids)
    const qtypeMap = {}
    for (const q of data ?? []) qtypeMap[q.id] = q.qtype
    for (const l of logs) {
      const t = qtypeMap[l.question_id]
      if (!t) continue
      byQtype[t] ??= { total: 0, correct: 0 }
      byQtype[t].total++
      if (l.is_correct) byQtype[t].correct++
    }
  }

  return {
    total,
    correct,
    rate: total ? Math.round((correct / total) * 100) : 0,
    streak,
    daily,
    byQtype,
    wrongCount: getWrongAnswerIds().length,
  }
}
