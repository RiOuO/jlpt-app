import { defineStore } from 'pinia'
import { appendAnswerLog } from '../lib/localProgress'

export const useQuiz = defineStore('quiz', {
  state: () => ({
    questions: [],
    index: 0,
    // 每題:{ picked: number, correct: boolean }
    answers: [],
    finished: false,
  }),
  getters: {
    current: (s) => s.questions[s.index],
    total: (s) => s.questions.length,
    answered: (s) => s.answers[s.index] !== undefined,
    correctCount: (s) => s.answers.filter((a) => a?.correct).length,
    wrongList: (s) =>
      s.questions
        .map((q, i) => ({ question: q, answer: s.answers[i] }))
        .filter((x) => x.answer && !x.answer.correct),
  },
  actions: {
    start(questions) {
      this.questions = questions
      this.index = 0
      this.answers = []
      this.finished = false
    },
    pick(optionIndex) {
      if (this.answered) return
      const correct = optionIndex === this.current.answer_index
      this.answers[this.index] = { picked: optionIndex, correct }
      appendAnswerLog(this.current.id, correct)
    },
    next() {
      if (this.index < this.total - 1) this.index++
      else this.finished = true
    },
    reset() {
      this.questions = []
      this.index = 0
      this.answers = []
      this.finished = false
    },
  },
})
