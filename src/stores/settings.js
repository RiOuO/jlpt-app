import { defineStore } from 'pinia'

const THEME_KEY = 'jlpt.theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')

export const useSettings = defineStore('settings', {
  state: () => ({
    // 'light' | 'dark' | 'system'
    theme: localStorage.getItem(THEME_KEY) || 'system',
  }),
  getters: {
    effectiveTheme: (state) =>
      state.theme === 'system' ? (media.matches ? 'dark' : 'light') : state.theme,
  },
  actions: {
    init() {
      media.addEventListener('change', () => this.apply())
      this.apply()
    },
    setTheme(theme) {
      this.theme = theme
      localStorage.setItem(THEME_KEY, theme)
      this.apply()
    },
    apply() {
      const t = this.effectiveTheme
      document.documentElement.dataset.theme = t
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', t === 'dark' ? '#16181d' : '#f6f7f9')
    },
  },
})
