import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/grammar', name: 'grammar', component: () => import('../views/GrammarView.vue') },
  { path: '/grammar/:id', name: 'grammar-detail', component: () => import('../views/GrammarDetailView.vue') },
  { path: '/vocab', name: 'vocab', component: () => import('../views/VocabView.vue') },
  { path: '/reading', name: 'reading', component: () => import('../views/ReadingView.vue') },
  { path: '/reading/:id', name: 'reading-detail', component: () => import('../views/ReadingDetailView.vue') },
  { path: '/practice', name: 'practice', component: () => import('../views/PracticeView.vue') },
  { path: '/practice/quiz', name: 'quiz', component: () => import('../views/QuizView.vue') },
  { path: '/practice/wrong', name: 'wrong', component: () => import('../views/WrongAnswersView.vue') },
  { path: '/practice/mock', name: 'mock', component: () => import('../views/MockSetupView.vue') },
  { path: '/practice/mock/exam', name: 'mock-exam', component: () => import('../views/MockExamView.vue') },
  { path: '/profile', name: 'profile', component: () => import('../views/ProfileView.vue') },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
})
