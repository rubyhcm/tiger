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
</script>

<template>
  <section class="review-page">
    <div class="page-heading">
      <p class="eyebrow">MỖI NGÀY MỘT CHÚT</p>
      <h1>Góc ôn tập <span aria-hidden="true">🌱</span></h1>
      <p class="intro-copy">Tập lại những từ khó giúp bé nhớ lâu hơn. Bé nói đúng hai lần liên tiếp để hoàn thành nhé!</p>
    </div>

    <div v-if="reviewWords.length" class="review-grid">
      <article v-for="item in reviewWords" :key="item.wordId" class="review-card">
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

    <div v-else class="empty-state">
      <span class="empty-emoji" aria-hidden="true">🌈</span>
      <h2>Chưa có từ nào cần ôn!</h2>
      <p>Bé luyện phát âm, những từ cần tập thêm sẽ tự động xuất hiện ở đây.</p>
      <RouterLink class="button button-primary" to="/practice">Đi luyện nói thôi!</RouterLink>
    </div>
  </section>
</template>
