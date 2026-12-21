import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/practice',
    name: 'Practice',
    component: () => import('../views/PracticeView.vue')
  },
  {
    path: '/quiz',
    redirect: '/listen'
  },
  {
    path: '/listen',
    name: 'ListenChoose',
    component: () => import('../views/ListenChooseView.vue')
  },
  {
    path: '/matching',
    name: 'ImageMatching',
    component: () => import('../views/ImageMatchingView.vue')
  },
  {
    path: '/stories',
    name: 'Stories',
    component: () => import('../views/StoriesView.vue')
  },
  {
    path: '/sentence-builder',
    name: 'SentenceBuilder',
    component: () => import('../views/SentenceBuilderView.vue')
  },
  {
    path: '/translate-speak',
    name: 'TranslateSpeak',
    component: () => import('../views/VietnameseToEnglishView.vue')
  },
  {
    path: '/ask-word',
    name: 'AskWord',
    component: () => import('../views/AskEnglishWordView.vue')
  },
  {
    path: '/ai-learning',
    name: 'AiLearning',
    component: () => import('../views/AiLearningView.vue')
  },
  {
    path: '/review',
    name: 'Review',
    component: () => import('../views/ReviewView.vue')
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('../views/StatsView.vue')
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
