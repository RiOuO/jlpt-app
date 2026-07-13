import { supabase } from './supabase'
import { getAnswerLogs, clearAnswerLogs, getWrongMap, setWrongMap } from './localProgress'

let syncing = false

// 將本機進度推上雲端,並把雲端錯題本合併回本機
// 離線或失敗時靜默略過,資料留在本機,下次再同步
export async function syncToCloud(userId) {
  if (syncing || !userId) return
  syncing = true
  try {
    // 1. 上傳未同步的作答紀錄
    const logs = getAnswerLogs()
    if (logs.length) {
      const rows = logs.map((l) => ({
        user_id: userId,
        question_id: l.question_id,
        is_correct: l.is_correct,
        answered_at: l.answered_at,
      }))
      const { error } = await supabase.from('answer_logs').insert(rows)
      if (error) throw error
      clearAnswerLogs()
    }

    // 2. 錯題本:雲端與本機合併後寫回兩邊
    // 本機優先:同一題以本機狀態為準(本機才是最新的作答結果),
    // 只有本機沒有的題目才從雲端補進來(來自其他裝置)
    const local = getWrongMap()
    const { data: cloud, error: e2 } = await supabase
      .from('wrong_answers')
      .select('question_id, wrong_count, correct_streak, last_wrong_at, mastered')
      .eq('user_id', userId)
    if (e2) throw e2

    const merged = {}
    for (const row of cloud) {
      merged[row.question_id] = {
        wrong_count: row.wrong_count,
        correct_streak: row.correct_streak,
        last_wrong_at: row.last_wrong_at,
        mastered: row.mastered,
      }
    }
    for (const [qid, w] of Object.entries(local)) {
      merged[qid] = { mastered: false, ...w }
    }

    const upsertRows = Object.entries(merged).map(([qid, w]) => ({
      user_id: userId,
      question_id: Number(qid),
      ...w,
    }))
    if (upsertRows.length) {
      const { error: e3 } = await supabase.from('wrong_answers').upsert(upsertRows)
      if (e3) throw e3
    }
    setWrongMap(merged)
  } catch {
    // 離線或暫時性錯誤:保留本機資料,不中斷使用
  } finally {
    syncing = false
  }
}
