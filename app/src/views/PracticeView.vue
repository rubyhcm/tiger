<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import AudioRecorder from '../components/AudioRecorder.vue'
import { vocabulary } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'
import { getSimilarityScore } from '../utils/textSimilarity'
import { getPronunciationFeedback, transcribeAudio } from '../services/openrouter'

const route = useRoute()
const { state, addAttempt } = useProgress()
const isReviewMode = computed(() => route.query.mode === 'review')
const availableWords = computed(() => {
  if (!isReviewMode.value) return vocabulary
  const reviewIds = new Set(state.value.reviewList.map((item) => item.wordId))
  return vocabulary.filter((word) => reviewIds.has(word.id))
})
const selectedIndex = ref(0)
const startingWordId = Number(route.query.wordId)
if (startingWordId) {
  const startIndex = availableWords.value.findIndex((word) => word.id === startingWordId)
  if (startIndex >= 0) selectedIndex.value = startIndex
}

const selectedWordId = ref(availableWords.value[selectedIndex.value]?.id)
const selectedWord = computed(() => vocabulary.find((word) => word.id === selectedWordId.value))
const progressTotal = computed(() => availableWords.value.length || 1)
const progressPosition = computed(() => Math.min(selectedIndex.value + 1, progressTotal.value))
const audioBlob = ref(null)
const transcriptionInput = ref('')
const result = ref(null)
const busy = ref(false)
const errorMessage = ref('')
const serviceNotice = ref('')

function onRecording(blob) {
  audioBlob.value = blob
  transcriptionInput.value = ''
  result.value = null
  errorMessage.value = ''
}

async function checkPronunciation() {
  if (!selectedWord.value || busy.value) return
  busy.value = true
  errorMessage.value = ''
  serviceNotice.value = ''
  try {
    let transcription = transcriptionInput.value.trim()
    if (!transcription && audioBlob.value) {
      transcription = await transcribeAudio(audioBlob.value)
    }
    if (!transcription) {
      errorMessage.value = 'Bé hãy ghi âm hoặc nhập từ bé vừa nói nhé!'
      return
    }

    const similarity = getSimilarityScore(transcription, selectedWord.value.word)
    let feedback
    try {
      feedback = await getPronunciationFeedback(selectedWord.value.word, transcription, similarity)
    } catch (error) {
      serviceNotice.value = `Chưa lấy được lời nhắn từ AI: ${error.message}`
      feedback =
        similarity >= 0.85
          ? `Tuyệt vời! Bé đã nói từ “${selectedWord.value.word}” rất tốt.`
          : `Bé đã cố gắng rất giỏi! Hãy nghe lại từ “${selectedWord.value.word}” rồi thử lần nữa nhé!`
    }

    const attempt = addAttempt({
      word: selectedWord.value,
      transcription,
      similarity,
      feedback,
    })
    result.value = attempt
  } catch (error) {
    errorMessage.value = error.message || 'Mình chưa kiểm tra được. Bé thử lại nhé!'
  } finally {
    busy.value = false
  }
}

function tryAgain() {
  result.value = null
  transcriptionInput.value = ''
  audioBlob.value = null
  errorMessage.value = ''
  serviceNotice.value = ''
}

function nextWord() {
  if (!availableWords.value.length) {
    selectedWordId.value = undefined
    tryAgain()
    return
  }
  const currentIndex = availableWords.value.findIndex((word) => word.id === selectedWordId.value)
  selectedIndex.value =
    currentIndex >= 0
      ? (currentIndex + 1) % availableWords.value.length
      : selectedIndex.value % availableWords.value.length
  selectedWordId.value = availableWords.value[selectedIndex.value].id
  tryAgain()
}

function speakWord() {
  if (!selectedWord.value || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(selectedWord.value.word)
  utterance.lang = 'en-US'
  utterance.rate = 0.78
  window.speechSynthesis.speak(utterance)
}
</script>

<template>
  <section class="practice-page">
    <div class="page-heading">
      <p class="eyebrow">{{ isReviewMode ? 'LUYỆN LẠI TỪ ĐÃ HỌC' : 'CÙNG NÓI TIẾNG ANH' }}</p>
      <h1>{{ isReviewMode ? 'Bé ôn tập thật giỏi!' : 'Luyện phát âm' }} <span aria-hidden="true">🎤</span></h1>
      <p class="intro-copy">Nghe từ mẫu, rồi thử nói theo nhé. Bé luôn được khen vì đã cố gắng!</p>
    </div>

    <div v-if="!selectedWord" class="empty-state">
      <span class="empty-emoji" aria-hidden="true">🌈</span>
      <h2>Bé đã ôn xong tất cả rồi!</h2>
      <p>Hai lần nói đúng liên tiếp sẽ giúp từ được đánh dấu đã nhớ.</p>
      <RouterLink class="button button-primary" to="/">Về trang chủ</RouterLink>
    </div>

    <div v-else class="practice-layout">
      <article class="practice-word-card">
        <div class="practice-word-top">
          <span class="soft-pill">{{ progressPosition }} / {{ progressTotal }}</span>
          <span class="soft-pill">{{ selectedWord.category }}</span>
        </div>
        <div class="practice-word-content">
          <span class="practice-emoji" aria-hidden="true">{{ selectedWord.emoji }}</span>
          <h2>{{ selectedWord.word }}</h2>
          <p>{{ selectedWord.translation }}</p>
          <button class="button button-sound" type="button" @click="speakWord">🔊 Nghe phát âm</button>
        </div>
        <div class="word-progress" aria-label="Tiến độ từ vựng">
          <span :style="{ width: `${(progressPosition / progressTotal) * 100}%` }"></span>
        </div>
      </article>

      <article class="practice-action-card">
        <template v-if="!result">
          <div class="section-heading">
            <div>
              <p class="eyebrow">ĐẾN LƯỢT BÉ</p>
              <h2>Bé thử nói từ này nhé</h2>
            </div>
            <span class="tiny-illustration" aria-hidden="true">🦋</span>
          </div>
          <AudioRecorder @recorded="onRecording" @error="errorMessage = $event" />
          <div class="manual-entry">
            <label for="transcription">Hoặc người lớn nhập từ bé vừa nói</label>
            <div class="manual-entry-row">
              <input
                id="transcription"
                v-model="transcriptionInput"
                type="text"
                autocomplete="off"
                :placeholder="audioBlob ? 'Đang có bản ghi âm' : 'Ví dụ: apple'"
                @keyup.enter="checkPronunciation"
              />
              <button class="button button-secondary" type="button" :disabled="busy" @click="checkPronunciation">
                {{ busy ? 'Đang nghe…' : 'Kiểm tra' }}
              </button>
            </div>
          </div>
          <p v-if="errorMessage" class="message message-error" role="alert">{{ errorMessage }}</p>
          <p class="privacy-note">Bản ghi chỉ được gửi đến OpenRouter khi đã cấu hình khóa API trên thiết bị này.</p>
        </template>

        <div v-else class="result-panel" :class="result.correct ? 'result-correct' : 'result-try'">
          <span class="result-emoji" aria-hidden="true">{{ result.correct ? '🎉' : '💛' }}</span>
          <p class="eyebrow">{{ result.correct ? 'BÉ LÀM ĐƯỢC RỒI!' : 'CỐ GẮNG TUYỆT VỜI!' }}</p>
          <h2>{{ result.correct ? 'Giỏi lắm!' : 'Mình thử lại nhé!' }}</h2>
          <p class="spoken-result">Bé nói: <strong>“{{ result.transcription }}”</strong></p>
          <div class="score-track" role="img" :aria-label="`Độ giống ${Math.round(result.similarity * 100)} phần trăm`">
            <span :style="{ width: `${Math.round(result.similarity * 100)}%` }"></span>
          </div>
          <p class="score-caption">Độ giống: {{ Math.round(result.similarity * 100) }}% · +{{ result.correct ? 10 : 2 }} điểm</p>
          <p class="feedback-copy">{{ result.feedback }}</p>
          <p v-if="serviceNotice" class="message message-warning" role="status">{{ serviceNotice }}</p>
          <div class="result-actions">
            <button class="button button-secondary" type="button" @click="tryAgain">Thử lại</button>
            <button class="button button-primary" type="button" @click="nextWord">Từ tiếp theo →</button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
