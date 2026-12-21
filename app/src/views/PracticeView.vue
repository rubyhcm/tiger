<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AudioRecorder from '../components/AudioRecorder.vue'
import CategoryPicker from '../components/CategoryPicker.vue'
import { vocabulary, vocabularyCategories } from '../data/vocabulary'
import { useProgress } from '../composables/useProgress'
import {
  formatScoreOnTen,
  getSimilarityScore,
  meetsPronunciationScore,
} from '../utils/textSimilarity'
import {
  formatScoreAnnouncement,
  isSpeechSynthesisAvailable,
  speakText,
  stopSpeaking,
} from '../utils/speech'
import {
  explainPronunciationMistake,
  getPronunciationFeedback,
  transcribeAudio,
} from '../services/openrouter'

const route = useRoute()
const { state, addAttempt } = useProgress()
const isReviewMode = computed(() => route.query.mode === 'review')
const reviewWordIds = computed(() => new Set(state.value.reviewList.map((item) => item.wordId)))
const baseWords = computed(() =>
  isReviewMode.value
    ? vocabulary.filter((word) => reviewWordIds.value.has(word.id))
    : vocabulary,
)
const selectedCategory = ref('')
const availableWords = computed(() =>
  selectedCategory.value
    ? baseWords.value.filter((word) => word.category === selectedCategory.value)
    : baseWords.value,
)
const selectedIndex = ref(0)
const startingWordId = Number(route.query.wordId)
if (startingWordId) {
  const startIndex = availableWords.value.findIndex((word) => word.id === startingWordId)
  if (startIndex >= 0) selectedIndex.value = startIndex
}

const selectedWordId = ref(availableWords.value[selectedIndex.value]?.id)
const selectedWord = computed(() => vocabulary.find((word) => word.id === selectedWordId.value))
const selectedWordIsAvailable = computed(() =>
  availableWords.value.some((word) => word.id === selectedWordId.value),
)
const progressTotal = computed(() => availableWords.value.length || 1)
const progressPosition = computed(() => Math.min(selectedIndex.value + 1, progressTotal.value))
const scoreOutOfTen = computed(() =>
  result.value ? formatScoreOnTen(result.value.similarity) : 0,
)
const audioBlob = ref(null)
const recordingUrl = ref('')
const transcriptionInput = ref('')
const result = ref(null)
const busy = ref(false)
const errorMessage = ref('')
const serviceNotice = ref('')
const speechNotice = ref('')
const mistakeExplanation = ref('')
const mistakeExplanationError = ref('')
const explanationBusy = ref(false)
const canSpeakScore = computed(isSpeechSynthesisAvailable)

watch(selectedCategory, () => {
  const currentIndex = availableWords.value.findIndex((word) => word.id === selectedWordId.value)
  if (currentIndex >= 0) {
    selectedIndex.value = currentIndex
    return
  }
  selectedIndex.value = 0
  selectedWordId.value = availableWords.value[0]?.id
  tryAgain()
})

function onRecording(blob) {
  stopSpeaking()
  clearRecording()
  audioBlob.value = blob
  recordingUrl.value = URL.createObjectURL(blob)
  transcriptionInput.value = ''
  result.value = null
  errorMessage.value = ''
}

function clearRecording() {
  if (recordingUrl.value) URL.revokeObjectURL(recordingUrl.value)
  recordingUrl.value = ''
  audioBlob.value = null
}

async function checkPronunciation() {
  if (!selectedWord.value || busy.value) return
  busy.value = true
  errorMessage.value = ''
  serviceNotice.value = ''
  speechNotice.value = ''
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
        meetsPronunciationScore(similarity)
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
    speakScore()
  } catch (error) {
    errorMessage.value = error.message || 'Mình chưa kiểm tra được. Bé thử lại nhé!'
  } finally {
    busy.value = false
  }
}

function tryAgain() {
  stopSpeaking()
  result.value = null
  transcriptionInput.value = ''
  clearRecording()
  errorMessage.value = ''
  serviceNotice.value = ''
  mistakeExplanation.value = ''
  mistakeExplanationError.value = ''
}

async function explainMistake() {
  if (!result.value || result.value.correct || explanationBusy.value) return
  explanationBusy.value = true
  mistakeExplanationError.value = ''
  try {
    mistakeExplanation.value = await explainPronunciationMistake(
      selectedWord.value.word,
      result.value.transcription,
      selectedWord.value.translation,
    )
  } catch (error) {
    mistakeExplanationError.value = error.message || 'Chưa lấy được lời giải thích. Bé thử lại nhé!'
  } finally {
    explanationBusy.value = false
  }
}

function selectWord(wordId) {
  const index = availableWords.value.findIndex((word) => word.id === wordId)
  if (index < 0) return
  selectedIndex.value = index
  selectedWordId.value = availableWords.value[index].id
  tryAgain()
}

function previousWord() {
  if (!availableWords.value.length) return
  const currentIndex = availableWords.value.findIndex((word) => word.id === selectedWordId.value)
  const previousIndex =
    currentIndex >= 0
      ? (currentIndex - 1 + availableWords.value.length) % availableWords.value.length
      : (selectedIndex.value - 1 + availableWords.value.length) % availableWords.value.length
  selectWord(availableWords.value[previousIndex].id)
}

function nextWord() {
  if (!availableWords.value.length) {
    selectedWordId.value = undefined
    tryAgain()
    return
  }
  const currentIndex = availableWords.value.findIndex((word) => word.id === selectedWordId.value)
  const nextIndex =
    currentIndex >= 0
      ? (currentIndex + 1) % availableWords.value.length
      : selectedIndex.value % availableWords.value.length
  selectWord(availableWords.value[nextIndex].id)
}

function speakWord() {
  if (!selectedWord.value) return
  speakText(selectedWord.value.word, { lang: 'en-US', rate: 0.78 })
}

function speakScore() {
  if (!result.value) return
  const didSpeak = speakText(formatScoreAnnouncement(scoreOutOfTen.value), {
    lang: 'vi-VN',
    rate: 0.9,
    pitch: 1.05,
  })
  if (!didSpeak) {
    speechNotice.value = 'Trình duyệt này chưa hỗ trợ đọc điểm số thành tiếng.'
  }
}

onBeforeUnmount(() => {
  stopSpeaking()
  clearRecording()
})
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
        <CategoryPicker
          v-model="selectedCategory"
          :words="baseWords"
          :categories="vocabularyCategories"
          label="Chọn nhóm từ"
        />
        <div class="practice-word-content">
          <span class="practice-emoji" aria-hidden="true">{{ selectedWord.emoji }}</span>
          <h2>{{ selectedWord.word }}</h2>
          <p>{{ selectedWord.translation }}</p>
          <button class="button button-sound" type="button" @click="speakWord">🔊 Nghe phát âm</button>
        </div>
        <div class="word-picker">
          <button
            class="button button-quiet"
            type="button"
            :disabled="availableWords.length < 2"
            aria-label="Từ trước"
            @click="previousWord"
          >←</button>
          <label class="sr-only" for="practice-word-select">Chọn từ cần luyện</label>
          <select
            id="practice-word-select"
            :value="selectedWordId"
            aria-label="Chọn từ cần luyện"
            @change="selectWord(Number($event.target.value))"
          >
            <option v-if="selectedWord && !selectedWordIsAvailable" :value="selectedWord.id">
              {{ selectedWord.word }} — {{ selectedWord.translation }}
            </option>
            <option v-for="word in availableWords" :key="word.id" :value="word.id">
              {{ word.emoji }} {{ word.word }} — {{ word.translation }}
            </option>
          </select>
          <button
            class="button button-quiet"
            type="button"
            :disabled="availableWords.length < 2"
            aria-label="Từ tiếp"
            @click="nextWord"
          >→</button>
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
          <div v-if="recordingUrl" class="recording-replay recording-replay-before-check">
            <div class="recording-replay-heading">
              <span aria-hidden="true">🎧</span>
              <div>
                <strong>Nghe lại trước khi kiểm tra</strong>
                <small>Bé nghe lại giọng của mình nhé</small>
              </div>
            </div>
            <audio
              class="recording-player"
              :src="recordingUrl"
              controls
              preload="metadata"
              aria-label="Nghe lại giọng nói trước khi kiểm tra"
            />
          </div>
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
          <p class="spoken-result">Máy nghe được: <strong>“{{ result.transcription }}”</strong></p>
          <div v-if="recordingUrl" class="recording-replay">
            <div class="recording-replay-heading">
              <span aria-hidden="true">🎧</span>
              <div>
                <strong>Nghe lại giọng nói của bé</strong>
                <small>Bé có thể nghe lại trước khi luyện từ tiếp theo</small>
              </div>
            </div>
            <audio
              class="recording-player"
              :src="recordingUrl"
              controls
              preload="metadata"
              aria-label="Phát lại phần bé đã ghi âm"
            />
          </div>
          <div class="score-track" role="img" :aria-label="`Độ giống ${Math.round(result.similarity * 100)} phần trăm`">
            <span :style="{ width: `${Math.round(result.similarity * 100)}%` }"></span>
          </div>
          <p class="score-caption">Điểm phát âm: {{ scoreOutOfTen }}/10 · Thưởng {{ result.correct ? '+10' : '+2' }} điểm</p>
          <p class="feedback-copy">{{ result.feedback }}</p>
          <div v-if="!result.correct" class="mistake-explanation">
            <button
              class="button button-secondary"
              type="button"
              :disabled="explanationBusy"
              @click="explainMistake"
            >{{ explanationBusy ? 'Gia sư đang nghĩ…' : '💡 AI giải thích và gợi ý' }}</button>
            <p v-if="mistakeExplanation" class="feedback-copy">{{ mistakeExplanation }}</p>
            <p v-if="mistakeExplanationError" class="message message-error" role="alert">
              {{ mistakeExplanationError }}
            </p>
          </div>
          <p v-if="serviceNotice" class="message message-warning" role="status">{{ serviceNotice }}</p>
          <p v-if="speechNotice" class="message message-warning" role="status">{{ speechNotice }}</p>
          <div class="result-actions">
            <button
              v-if="canSpeakScore"
              class="button button-sound"
              type="button"
              @click="speakScore"
            >🔊 Nghe điểm số</button>
            <button class="button button-secondary" type="button" @click="tryAgain">Thử lại</button>
            <button class="button button-primary" type="button" @click="nextWord">Từ tiếp theo →</button>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
