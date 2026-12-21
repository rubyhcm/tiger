<script setup>
import { computed, ref } from 'vue'
import FlashCard from '../components/FlashCard.vue'
import { vocabulary } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'

const { state, learnedWordCount } = useProgress()
const cardIndex = ref(0)
const word = computed(() => vocabulary[cardIndex.value])

function moveCard(direction) {
  cardIndex.value = (cardIndex.value + direction + vocabulary.length) % vocabulary.length
}

function shuffleCard() {
  cardIndex.value = Math.floor(Math.random() * vocabulary.length)
}
</script>

<template>
  <section class="home-page">
    <div class="welcome-row">
      <div>
        <p class="eyebrow">GÓC HỌC TẬP CỦA BÉ</p>
        <h1>Xin chào, {{ state.user.name }}! <span aria-hidden="true">👋</span></h1>
        <p class="intro-copy">Hôm nay mình cùng khám phá những từ tiếng Anh thật vui nhé!</p>
      </div>
      <div class="streak-pill" aria-label="Điểm hiện tại">
        <span aria-hidden="true">⭐</span> {{ state.user.totalScore }} điểm
      </div>
    </div>

    <div class="home-grid">
      <div class="home-card-area">
        <div class="section-heading">
          <div>
            <p class="eyebrow">HỌC TỪ MỚI</p>
            <h2>Thẻ từ vựng</h2>
          </div>
          <span class="soft-pill">{{ learnedWordCount }} / {{ vocabulary.length }} từ đã học</span>
        </div>
        <FlashCard
          :word="word"
          :index="cardIndex"
          :total="vocabulary.length"
          @previous="moveCard(-1)"
          @next="moveCard(1)"
          @shuffle="shuffleCard"
        />
      </div>

      <aside class="home-side">
        <div class="side-card side-card-color">
          <span class="side-illustration" aria-hidden="true">🎈</span>
          <p class="eyebrow">SẴN SÀNG CHƯA?</p>
          <h2>Thử nói một từ nhé!</h2>
          <p>Nghe từ mẫu, luyện nói và nhận lời động viên sau mỗi lượt.</p>
          <RouterLink class="button button-primary button-wide" to="/practice">Bắt đầu luyện nói <span>→</span></RouterLink>
        </div>
        <RouterLink class="side-card review-teaser" to="/review">
          <span class="side-icon" aria-hidden="true">🌱</span>
          <span>
            <strong>Góc ôn tập</strong>
            <small>{{ state.reviewList.length ? `${state.reviewList.length} từ đang chờ bé` : 'Ôn lại để nhớ lâu hơn' }}</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
      </aside>
    </div>
  </section>
</template>
