<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { vocabulary } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'

const { state } = useProgress()
const reviewWords = computed(() =>
  state.value.reviewList
    .map((item) => ({
      ...item,
      wordData: vocabulary.find((word) => word.id === item.wordId),
    }))
    .filter((item) => item.wordData),
)
const reviewGroups = computed(() => {
  const grouped = new Map()
  for (const item of reviewWords.value) {
    const category = item.wordData.category
    const words = grouped.get(category) ?? []
    words.push(item)
    grouped.set(category, words)
  }
  return [...grouped].map(([category, words]) => ({ category, words }))
})
</script>

<template>
  <section class="review-page">
    <div class="page-heading">
      <p class="eyebrow">MỖI NGÀY MỘT CHÚT</p>
      <h1>Góc ôn tập <span aria-hidden="true">🌱</span></h1>
      <p class="intro-copy">Tập lại những từ khó giúp bé nhớ lâu hơn. Bé nói đúng hai lần liên tiếp để hoàn thành nhé!</p>
    </div>

    <div v-if="reviewGroups.length" class="review-groups">
      <section v-for="group in reviewGroups" :key="group.category" class="review-group">
        <div class="review-group-heading">
          <h2>{{ group.category }}</h2>
          <span>{{ group.words.length }} từ cần ôn</span>
        </div>
        <div class="review-grid">
          <article v-for="item in group.words" :key="item.wordId" class="review-card">
            <div class="review-card-emoji" aria-hidden="true">{{ item.wordData.emoji }}</div>
            <div class="review-card-info">
              <strong>{{ item.wordData.word }}</strong>
              <span>{{ item.wordData.translation }}</span>
              <small>Đã luyện {{ item.attempts }} lần · đúng liên tiếp {{ item.correctStreak ?? 0 }}/2</small>
            </div>
            <RouterLink
              class="button button-primary review-button"
              :to="{ name: 'Practice', query: { mode: 'review', wordId: item.wordId } }"
              :aria-label="`Ôn tập từ ${item.wordData.word}`"
            >Luyện lại</RouterLink>
          </article>
        </div>
      </section>
    </div>

    <div v-else class="empty-state">
      <span class="empty-emoji" aria-hidden="true">🌈</span>
      <h2>Chưa có từ nào cần ôn!</h2>
      <p>Bé luyện phát âm, những từ cần tập thêm sẽ tự động xuất hiện ở đây.</p>
      <RouterLink class="button button-primary" to="/practice">Đi luyện nói thôi!</RouterLink>
    </div>
  </section>
</template>
