<script setup>
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const activePage = computed(() => route.name)

const links = [
  { to: '/', name: 'Home', label: 'Trang chủ', icon: '🏡' },
  { to: '/practice', name: 'Practice', label: 'Luyện nói', icon: '🎤' },
  { to: '/listen', name: 'ListenChoose', label: 'Nghe chọn', icon: '🔊' },
  { to: '/matching', name: 'ImageMatching', label: 'Ghép cặp', icon: '🔗' },
  { to: '/stories', name: 'Stories', label: 'Truyện kể', icon: '📖' },
  { to: '/sentence-builder', name: 'SentenceBuilder', label: 'Xếp câu', icon: '🧱' },
  { to: '/translate-speak', name: 'TranslateSpeak', label: 'Nói Việt, nghe Anh', icon: '🗣️' },
  { to: '/ask-word', name: 'AskWord', label: 'Hỏi từ tiếng Anh', icon: '❓' },
  { to: '/ai-learning', name: 'AiLearning', label: 'AI học vui', icon: '✨' },
  { to: '/review', name: 'Review', label: 'Ôn tập', icon: '🌟' },
  { to: '/stats', name: 'Stats', label: 'Thành tích', icon: '🏆' },
]
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/" aria-label="Bé học tiếng Anh - Trang chủ">
        <span class="brand-icon">🦊</span>
        <span>Bé học tiếng Anh</span>
      </RouterLink>
      <nav class="main-nav" aria-label="Điều hướng chính">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="link.to"
          class="nav-link"
          :class="{ 'nav-link-active': activePage === link.name }"
        >
          <span aria-hidden="true">{{ link.icon }}</span>
          <span>{{ link.label }}</span>
        </RouterLink>
      </nav>
    </header>

    <main class="page-content">
      <RouterView />
    </main>
    <footer class="app-footer">Mỗi ngày học một chút, bé sẽ giỏi hơn! ✨</footer>
  </div>
</template>
