<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { sentences } from '../data/sentences'
import { playAnswerSound } from '../utils/answerSound'
import {
  createSentenceQuestion,
  isSentenceOrderCorrect,
} from '../utils/sentenceBuilder'
import { speakText, stopSpeaking } from '../utils/speech'

const question = ref(createSentenceQuestion(sentences))
const answerIds = ref([])
const resultState = ref('')
const correctCount = ref(0)
const feedback = ref('')
const soundNotice = ref('')
const speechNotice = ref('')
const isCorrect = computed(() => resultState.value === 'correct')
const selectedTiles = computed(() =>
  answerIds.value
    .map((id) => question.value.answerTiles.find((tile) => tile.id === id))
    .filter(Boolean),
)
const remainingTiles = computed(() =>
  question.value.tiles.filter((tile) => !answerIds.value.includes(tile.id)),
)

function speakSentence() {
  const didSpeak = speakText(question.value.sentence.english, { lang: 'en-US', rate: 0.72 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc câu thành tiếng.'
}

function addWord(tileId) {
  if (isCorrect.value || answerIds.value.includes(tileId)) return
  answerIds.value = [...answerIds.value, tileId]
  resultState.value = ''
  feedback.value = ''
  soundNotice.value = ''
}

function removeWord(tileId) {
  if (isCorrect.value) return
  answerIds.value = answerIds.value.filter((id) => id !== tileId)
  resultState.value = ''
  feedback.value = ''
  soundNotice.value = ''
}

function clearAnswer() {
  if (isCorrect.value) return
  answerIds.value = []
  resultState.value = ''
  feedback.value = ''
  soundNotice.value = ''
}

async function checkAnswer() {
  if (answerIds.value.length !== question.value.answerTiles.length || isCorrect.value) {
    if (!isCorrect.value) feedback.value = 'Bé hãy dùng hết các thẻ từ rồi kiểm tra nhé!'
    return
  }

  const isAnswerCorrect = isSentenceOrderCorrect(question.value.answerTiles, answerIds.value)
  resultState.value = isAnswerCorrect ? 'correct' : 'incorrect'
  feedback.value = isAnswerCorrect
    ? 'Chính xác! Bé đã xếp câu thật giỏi! 🎉'
    : 'Chưa đúng thứ tự, bé có thể chạm vào thẻ để sửa nhé!'
  soundNotice.value = ''

  if (isAnswerCorrect) correctCount.value += 1
  try {
    if (!(await playAnswerSound(isAnswerCorrect))) {
      soundNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
    }
  } catch {
    soundNotice.value = 'Không phát được âm báo. Bé hãy kiểm tra âm lượng thiết bị nhé!'
  }
}

function nextQuestion() {
  stopSpeaking()
  question.value = createSentenceQuestion(sentences, question.value.sentence.id)
  answerIds.value = []
  resultState.value = ''
  feedback.value = ''
  soundNotice.value = ''
  speakSentence()
}

onMounted(speakSentence)
onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="sentence-builder-page">
    <div class="page-heading">
      <p class="eyebrow">LUYỆN NGHE VÀ XẾP TỪ</p>
      <h1>Nghe và xếp câu <span aria-hidden="true">🧱</span></h1>
      <p class="intro-copy">Nghe câu tiếng Anh rồi chạm các thẻ từ theo đúng thứ tự nhé!</p>
    </div>

    <article class="sentence-builder-card">
      <div class="sentence-builder-toolbar">
        <span class="image-quiz-score"><span aria-hidden="true">🌟</span> Bé xếp đúng {{ correctCount }} câu</span>
        <button class="button button-quiet" type="button" @click="nextQuestion">🎲 Câu khác</button>
      </div>

      <section class="sentence-builder-prompt" aria-label="Câu cần sắp xếp">
        <p class="eyebrow">NGHE CÂU MẪU</p>
        <button class="button button-sound sentence-builder-sound" type="button" @click="speakSentence">
          🔊 Nghe câu
        </button>
        <p class="sentence-builder-translation">{{ question.sentence.translation }}</p>
        <p v-if="speechNotice" class="image-quiz-audio-notice">{{ speechNotice }}</p>
      </section>

      <section class="sentence-builder-answer" aria-labelledby="sentence-answer-title">
        <div class="sentence-builder-section-heading">
          <h2 id="sentence-answer-title">Câu của bé</h2>
          <span>{{ answerIds.length }} / {{ question.answerTiles.length }} từ</span>
        </div>
        <div class="sentence-builder-answer-tiles" aria-live="polite">
          <button
            v-for="tile in selectedTiles"
            :key="tile.id"
            class="sentence-word-tile sentence-word-tile-selected"
            type="button"
            :disabled="isCorrect"
            :aria-label="`Bỏ từ ${tile.text}`"
            @click="removeWord(tile.id)"
          >{{ tile.text }}</button>
          <p v-if="!selectedTiles.length" class="sentence-builder-empty">Chạm vào thẻ từ để ghép câu</p>
        </div>
      </section>

      <section class="sentence-builder-pool" aria-label="Các thẻ từ có thể chọn">
        <button
          v-for="tile in remainingTiles"
          :key="tile.id"
          class="sentence-word-tile"
          type="button"
          :disabled="isCorrect"
          @click="addWord(tile.id)"
        >{{ tile.text }}</button>
      </section>

      <div class="sentence-builder-actions">
        <button
          class="button button-quiet"
          type="button"
          :disabled="!answerIds.length || isCorrect"
          @click="clearAnswer"
        >Xóa câu</button>
        <button
          v-if="!isCorrect"
          class="button button-primary"
          type="button"
          :disabled="answerIds.length !== question.answerTiles.length"
          @click="checkAnswer"
        >Kiểm tra</button>
        <button v-else class="button button-primary" type="button" @click="nextQuestion">
          Câu tiếp theo →
        </button>
      </div>

      <div class="sentence-builder-result" aria-live="polite" role="status">
        <p :class="{ 'image-quiz-result-success': isCorrect, 'image-quiz-result-error': resultState === 'incorrect' }">
          {{ feedback || 'Hãy nghe câu mẫu và xếp các từ nhé!' }}
        </p>
        <p v-if="soundNotice" class="image-quiz-audio-notice">{{ soundNotice }}</p>
        <p v-if="isCorrect" class="sentence-builder-reveal">{{ question.sentence.english }}</p>
      </div>
    </article>
  </section>
</template>
