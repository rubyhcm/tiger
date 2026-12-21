<script setup>
import { computed } from 'vue'
import { vocabulary } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'

const { state, learnedWordCount, correctAttemptCount, clearProgress } = useProgress()
const attempts = computed(() => state.value.attempts)
const totalAttempts = computed(() => attempts.value.length)
const accuracy = computed(() =>
  totalAttempts.value ? Math.round((correctAttemptCount.value / totalAttempts.value) * 100) : 0,
)
const learnedPercent = computed(() => Math.round((learnedWordCount.value / vocabulary.length) * 100))
const badges = computed(() => [
  { icon: '🌼', title: 'Bắt đầu học', description: 'Thực hành lần đầu', earned: totalAttempts.value > 0 },
  { icon: '⭐', title: 'Ngôi sao nhỏ', description: 'Đạt 5 câu đúng', earned: correctAttemptCount.value >= 5 },
  { icon: '🚀', title: 'Siêu chăm chỉ', description: 'Học 5 từ khác nhau', earned: learnedWordCount.value >= 5 },
  { icon: '🏅', title: 'Nhà vô địch', description: 'Đạt 10 câu đúng', earned: correctAttemptCount.value >= 10 },
])

function formatDate(timestamp) {
  return new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'short' }).format(timestamp)
}

function exportProgress() {
  const file = new Blob([JSON.stringify(state.value, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = `be-hoc-tieng-anh-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function resetProgress() {
  if (window.confirm('Người lớn có chắc muốn xóa toàn bộ điểm và lịch sử học của bé không?')) {
    clearProgress()
  }
}
</script>

<template>
  <section class="stats-page">
    <div class="page-heading">
      <p class="eyebrow">MỖI NỖ LỰC ĐỀU ĐÁNG KHEN</p>
      <h1>Thành tích của bé <span aria-hidden="true">🏆</span></h1>
      <p class="intro-copy">Bé đang tiến bộ từng ngày. Cùng xem mình đã làm được những gì nhé!</p>
    </div>

    <div class="stats-grid">
      <article class="stat-card stat-blue">
        <span class="stat-icon" aria-hidden="true">📚</span>
        <span class="stat-label">Từ đã học</span>
        <strong>{{ learnedWordCount }}<small> / {{ vocabulary.length }}</small></strong>
      </article>
      <article class="stat-card stat-green">
        <span class="stat-icon" aria-hidden="true">✅</span>
        <span class="stat-label">Nói đúng</span>
        <strong>{{ correctAttemptCount }}</strong>
      </article>
      <article class="stat-card stat-yellow">
        <span class="stat-icon" aria-hidden="true">🎯</span>
        <span class="stat-label">Độ chính xác</span>
        <strong>{{ accuracy }}<small>%</small></strong>
      </article>
      <article class="stat-card stat-pink">
        <span class="stat-icon" aria-hidden="true">⭐</span>
        <span class="stat-label">Tổng điểm</span>
        <strong>{{ state.user.totalScore }}</strong>
      </article>
    </div>

    <div class="stats-content-grid">
      <article class="panel-card progress-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">HÀNH TRÌNH HỌC</p>
            <h2>Tiến độ từ vựng</h2>
          </div>
          <strong class="progress-percent">{{ learnedPercent }}%</strong>
        </div>
        <div class="progress-track" role="img" :aria-label="`Đã học ${learnedPercent} phần trăm từ vựng`">
          <span :style="{ width: `${learnedPercent}%` }"></span>
        </div>
        <p class="helper-text">Bé đã luyện đúng {{ learnedWordCount }} từ khác nhau.</p>
        <div class="badge-heading">
          <h3>Huy hiệu đáng yêu</h3>
          <span>{{ badges.filter((badge) => badge.earned).length }} / {{ badges.length }}</span>
        </div>
        <div class="badge-grid">
          <div v-for="badge in badges" :key="badge.title" class="badge-item" :class="{ 'badge-locked': !badge.earned }">
            <span aria-hidden="true">{{ badge.icon }}</span>
            <strong>{{ badge.title }}</strong>
            <small>{{ badge.description }}</small>
          </div>
        </div>
      </article>

      <article class="panel-card history-panel">
        <div class="section-heading">
          <div>
            <p class="eyebrow">NHỮNG LẦN LUYỆN GẦN ĐÂY</p>
            <h2>Lịch sử học</h2>
          </div>
        </div>
        <ul v-if="attempts.length" class="history-list">
          <li v-for="attempt in attempts.slice(0, 8)" :key="attempt.id" class="history-item">
            <span class="history-result" :class="attempt.correct ? 'history-good' : 'history-learning'">
              {{ attempt.correct ? '✓' : '↻' }}
            </span>
            <span class="history-word">
              <strong>{{ attempt.word }}</strong>
              <small>{{ formatDate(attempt.timestamp) }}</small>
            </span>
            <span class="history-score">{{ Math.round(attempt.similarity * 100) }}%</span>
          </li>
        </ul>
        <p v-else class="history-empty">Lịch sử sẽ hiện lên sau khi bé luyện từ đầu tiên nhé 🌟</p>
      </article>
    </div>

    <div class="stats-footer">
      <p>{{ totalAttempts ? 'Tuyệt vời! Bé cứ tiếp tục cố gắng nhé!' : 'Sẵn sàng cho bài học đầu tiên chưa?' }}</p>
      <div class="stats-actions">
        <button class="text-button" type="button" @click="exportProgress">Tải dữ liệu học</button>
        <button v-if="totalAttempts" class="text-button reset-button" type="button" @click="resetProgress">
          Xóa lịch sử học
        </button>
      </div>
    </div>
  </section>
</template>
