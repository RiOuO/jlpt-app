import { supabase } from './supabase'

export const LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1']

// 同一 session 內的記憶體快取;離線時由 Service Worker 的 runtime cache 供應
const cache = new Map()

async function cached(key, fn) {
  if (cache.has(key)) return cache.get(key)
  const data = await fn()
  cache.set(key, data)
  return data
}

export function getGrammarList(level) {
  return cached(`grammar:${level}`, async () => {
    const { data, error } = await supabase
      .from('grammar_points')
      .select('id, pattern, meaning_zh')
      .eq('level', level)
      .order('sort_order')
    if (error) throw error
    return data
  })
}

export function getGrammarPoint(id) {
  return cached(`grammar_point:${id}`, async () => {
    const { data, error } = await supabase
      .from('grammar_points')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  })
}

export function getVocabList(level) {
  return cached(`vocab:${level}`, async () => {
    const { data, error } = await supabase
      .from('vocabulary')
      .select('*')
      .eq('level', level)
      .order('sort_order')
    if (error) throw error
    return data
  })
}

export function getArticleList(level) {
  return cached(`articles:${level}`, async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('id, level, category, title, title_zh, summary_zh')
      .eq('level', level)
      .order('sort_order')
    if (error) throw error
    return data
  })
}

export function getArticle(id) {
  return cached(`article:${id}`, async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  })
}
