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
    const w = wrong[questionId] ?? { wrong_count: 0, correct_streak: 0, mastered: false }
    w.wrong_count += 1
    w.correct_streak = 0
    w.mastered = false
    w.last_wrong_at = new Date().toISOString()
    wrong[questionId] = w
  } else if (wrong[questionId] && !wrong[questionId].mastered) {
    wrong[questionId].correct_streak += 1
    // 連對 2 次標記為已掌握(保留紀錄以便同步到其他裝置)
    if (wrong[questionId].correct_streak >= 2) wrong[questionId].mastered = true
  }
  localStorage.setItem(WRONG_KEY, JSON.stringify(wrong))
}

export function getAnswerLogs() {
  return read(LOGS_KEY, [])
}

export function clearAnswerLogs() {
  localStorage.setItem(LOGS_KEY, JSON.stringify([]))
}

export function getWrongMap() {
  return read(WRONG_KEY, {})
}

export function setWrongMap(map) {
  localStorage.setItem(WRONG_KEY, JSON.stringify(map))
}

// 僅回傳尚未掌握的錯題
export function getWrongAnswerIds() {
  return Object.entries(read(WRONG_KEY, {}))
    .filter(([, w]) => !w.mastered)
    .map(([id]) => Number(id))
}
