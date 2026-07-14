import { defineStore } from 'pinia'
import { appendAnswerLog } from '../lib/localProgress'
import { addMockHistory } from '../lib/mock'
import { supabase } from '../lib/supabase'

export const useMock = defineStore('mock', {
  state: () => ({
    level: '',
    questions: [],
    answers: [], // 每題:number | undefined(選項索引,交卷前可改)
    index: 0,
    deadline: 0, // epoch ms
    startedAt: 0,
    finished: false,
  }),
  getters: {
    current: (s) => s.questions[s.index],
    total: (s) => s.questions.length,
    answeredCount: (s) => s.answers.filter((a) => a !== undefined && a !== null).length,
    correctCount: (s) =>
      s.questions.filter((q, i) => s.answers[i] === q.answer_index).length,
    // 60 分制參考分
    score() {
      return this.total ? Math.round((this.correctCount / this.total) * 60) : 0
    },
    review: (s) =>
      s.questions.map((q, i) => ({
        question: q,
        picked: s.answers[i],
        correct: s.answers[i] === q.answer_index,
      })),
  },
  actions: {
    start(level, questions, minutes) {
      this.level = level
      this.questions = questions
      this.answers = new Array(questions.length).fill(undefined)
      this.index = 0
      this.startedAt = Date.now()
      this.deadline = Date.now() + minutes * 60 * 1000
      this.finished = false
    },
    pick(optionIndex) {
      if (this.finished) return
      this.answers[this.index] = optionIndex
    },
    goto(i) {
      if (i >= 0 && i < this.total) this.index = i
    },
    async submit(userId) {
      if (this.finished) return
      this.finished = true
      // 寫入作答紀錄(未作答視為答錯)
      this.questions.forEach((q, i) => {
        appendAnswerLog(q.id, this.answers[i] === q.answer_index)
      })
      addMockHistory({
        at: new Date().toISOString(),
        level: this.level,
        total: this.total,
        correct: this.correctCount,
        score: this.score,
      })
      if (userId && supabase) {
        const durationSec = Math.round((Date.now() - this.startedAt) / 1000)
        await supabase.from('quiz_sessions').insert({
          user_id: userId,
          mode: 'mock',
          level: this.level,
          total: this.total,
          correct: this.correctCount,
          duration_sec: durationSec,
          finished_at: new Date().toISOString(),
        }).then(() => {})
      }
    },
    reset() {
      this.$reset()
    },
  },
})
