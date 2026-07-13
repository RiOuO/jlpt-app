// 未登入時的本機作答紀錄;P4 登入後會合併上傳 Supabase
const LOGS_KEY = 'jlpt.answerLogs'
const WRONG_KEY = 'jlpt.wrongAnswers'

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function appendAnswerLog(questionId, isCorrect) {
  const logs = read(LOGS_KEY, [])
  logs.push({ question_id: questionId, is_correct: isCorrect, answered_at: new Date().toISOString() })
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs))

  const wrong = read(WRONG_KEY, {})
  if (!isCorrect) {
    const w = wrong[questionId] ?? { wrong_count: 0, correct_streak: 0 }
    w.wrong_count += 1
    w.correct_streak = 0
    w.last_wrong_at = new Date().toISOString()
    wrong[questionId] = w
  } else if (wrong[questionId]) {
    wrong[questionId].correct_streak += 1
    if (wrong[questionId].correct_streak >= 2) delete wrong[questionId] // 連對 2 次移出錯題本
  }
  localStorage.setItem(WRONG_KEY, JSON.stringify(wrong))
}

export function getAnswerLogs() {
  return read(LOGS_KEY, [])
}

export function getWrongAnswerIds() {
  return Object.keys(read(WRONG_KEY, {})).map(Number)
}
