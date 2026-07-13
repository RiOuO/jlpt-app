import { defineStore } from 'pinia'
import { supabase } from '../lib/supabase'
import { syncToCloud } from '../lib/sync'

export const useAuth = defineStore('auth', {
  state: () => ({
    user: null,
    ready: false,
  }),
  actions: {
    async init() {
      if (!supabase) {
        this.ready = true
        return
      }
      const { data } = await supabase.auth.getSession()
      this.user = data.session?.user ?? null
      this.ready = true
      if (this.user) syncToCloud(this.user.id)

      supabase.auth.onAuthStateChange((event, session) => {
        this.user = session?.user ?? null
        if (event === 'SIGNED_IN' && this.user) syncToCloud(this.user.id)
      })
    },
    signUp(email, password) {
      return supabase.auth.signUp({ email, password })
    },
    signIn(email, password) {
      return supabase.auth.signInWithPassword({ email, password })
    },
    signOut() {
      return supabase.auth.signOut()
    },
  },
})
