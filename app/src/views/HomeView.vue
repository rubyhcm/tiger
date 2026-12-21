<script setup>
import { computed, ref, watch } from 'vue'
import CategoryPicker from '../components/CategoryPicker.vue'
import FlashCard from '../components/FlashCard.vue'
import { vocabulary, vocabularyCategories } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'

const { state, learnedWordCount } = useProgress()
const cardIndex = ref(0)
const selectedCategory = ref('')
const availableWords = computed(() =>
  selectedCategory.value
    ? vocabulary.filter((word) => word.category === selectedCategory.value)
    : vocabulary,
)
const word = computed(() => availableWords.value[cardIndex.value])

watch(selectedCategory, () => {
  cardIndex.value = 0
})

function moveCard(direction) {
  const total = availableWords.value.length
  cardIndex.value = (cardIndex.value + direction + total) % total
}

function shuffleCard() {
  cardIndex.value = Math.floor(Math.random() * availableWords.value.length)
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
        <CategoryPicker
          v-model="selectedCategory"
          :words="vocabulary"
          :categories="vocabularyCategories"
          label="Chọn nhóm từ"
        />
        <FlashCard
          :word="word"
          :index="cardIndex"
          :total="availableWords.length"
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
        <RouterLink class="side-card review-teaser listen-teaser" to="/listen">
          <span class="side-icon" aria-hidden="true">🔊</span>
          <span>
            <strong>Nghe rồi chọn hình</strong>
            <small>Nghe từ và tìm hình đúng</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser matching-teaser" to="/matching">
          <span class="side-icon" aria-hidden="true">🔗</span>
          <span>
            <strong>Trò chơi ghép cặp</strong>
            <small>Ghép bốn từ với hình tương ứng</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser stories-teaser" to="/stories">
          <span class="side-icon" aria-hidden="true">📖</span>
          <span>
            <strong>Truyện tranh</strong>
            <small>Nghe truyện và trả lời câu hỏi</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser ai-teaser" to="/ai-learning">
          <span class="side-icon" aria-hidden="true">✨</span>
          <span>
            <strong>Góc học tập AI</strong>
            <small>Hỏi gia sư, ôn từ và tạo truyện</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser sentence-teaser" to="/sentence-builder">
          <span class="side-icon" aria-hidden="true">🧱</span>
          <span>
            <strong>Nghe và xếp câu</strong>
            <small>Nghe rồi ghép các thẻ từ</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser" to="/translate-speak">
          <span class="side-icon" aria-hidden="true">🗣️</span>
          <span>
            <strong>Nói Việt, nghe Anh</strong>
            <small>Nói câu tiếng Việt, nghe câu tiếng Anh</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
        <RouterLink class="side-card review-teaser" to="/ask-word">
          <span class="side-icon" aria-hidden="true">❓</span>
          <span>
            <strong>Hỏi từ tiếng Anh</strong>
            <small>Hỏi bằng tiếng Việt, nghe từ tiếng Anh</small>
          </span>
          <span class="teaser-arrow" aria-hidden="true">→</span>
        </RouterLink>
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
