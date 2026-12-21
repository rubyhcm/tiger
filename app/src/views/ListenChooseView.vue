<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { vocabulary } from '../data/vocabulary'
import { playAnswerSound } from '../utils/answerSound'
import { createImageQuizQuestion } from '../utils/imageQuiz'
import { speakText, stopSpeaking } from '../utils/speech'

const question = ref(createImageQuizQuestion(vocabulary))
const selectedChoiceId = ref(null)
const correctAnswerCount = ref(0)
const feedback = ref('')
const audioNotice = ref('')
const speechNotice = ref('')
const isCorrect = computed(() => selectedChoiceId.value === question.value.target.id)

async function chooseImage(choice) {
  if (isCorrect.value) return

  selectedChoiceId.value = choice.id
  const isAnswerCorrect = choice.id === question.value.target.id
  audioNotice.value = ''
  const didSpeak = speakText(choice.translation, { lang: 'vi-VN', rate: 0.9 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc nghĩa tiếng Việt.'
  if (isAnswerCorrect) {
    correctAnswerCount.value += 1
    feedback.value = 'Đúng rồi! Bé nghe thật giỏi! 🎉'
  } else {
    feedback.value = 'Chưa đúng, bé nghe lại rồi thử hình khác nhé!'
  }

  try {
    if (!(await playAnswerSound(isAnswerCorrect))) {
      audioNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
    }
  } catch {
    audioNotice.value = 'Không phát được âm báo. Bé hãy kiểm tra âm lượng thiết bị nhé!'
  }
}

function speakWord() {
  const didSpeak = speakText(question.value.target.word, { lang: 'en-US', rate: 0.8 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc từ thành tiếng.'
}

function nextQuestion() {
  stopSpeaking()
  question.value = createImageQuizQuestion(vocabulary, question.value.target.id)
  selectedChoiceId.value = null
  feedback.value = ''
  audioNotice.value = ''
  speakWord()
}

onMounted(speakWord)
onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="image-quiz-page">
    <div class="page-heading">
      <p class="eyebrow">LUYỆN NGHE TIẾNG ANH</p>
      <h1>Nghe rồi chọn hình <span aria-hidden="true">🔊</span></h1>
      <p class="intro-copy">Lắng nghe từ tiếng Anh, rồi chạm vào một hình để nghe nghĩa tiếng Việt nhé!</p>
    </div>

    <article class="image-quiz-card listen-quiz-card">
      <div class="image-quiz-toolbar">
        <span class="image-quiz-score"><span aria-hidden="true">🌟</span> Bé chọn đúng {{ correctAnswerCount }} lần</span>
        <button class="button button-quiet" type="button" @click="nextQuestion">🎲 Từ khác</button>
      </div>

      <div class="image-quiz-prompt listen-quiz-prompt">
        <p class="eyebrow">NGHE TỪ RỒI TÌM HÌNH</p>
        <button class="button button-sound listen-quiz-sound" type="button" @click="speakWord">
          🔊 Nghe từ
        </button>
        <p class="listen-quiz-hint">Bé có thể chạm loa để nghe lại</p>
        <div v-if="isCorrect" class="listen-quiz-answer" aria-live="polite">
          <strong>{{ question.target.word }}</strong>
          <span>— {{ question.target.translation }}</span>
        </div>
      </div>

      <div class="image-quiz-options" role="group" aria-label="Chọn hình theo từ vừa nghe">
        <button
          v-for="choice in question.choices"
          :key="choice.id"
          class="image-quiz-option"
          :class="{
            'image-quiz-option-wrong': selectedChoiceId === choice.id && !isCorrect,
            'image-quiz-option-correct': selectedChoiceId === choice.id && isCorrect,
          }"
          type="button"
          :disabled="isCorrect"
          :aria-label="`Chọn hình ${choice.translation}`"
          :aria-pressed="selectedChoiceId === choice.id"
          @click="chooseImage(choice)"
        >
          <span aria-hidden="true">{{ choice.emoji }}</span>
        </button>
      </div>

      <div class="image-quiz-result" aria-live="polite" role="status">
        <p :class="{ 'image-quiz-result-success': isCorrect, 'image-quiz-result-error': selectedChoiceId && !isCorrect }">
          {{ feedback || 'Bé hãy nghe từ rồi chạm vào một hình nhé!' }}
        </p>
        <p v-if="speechNotice" class="image-quiz-audio-notice">{{ speechNotice }}</p>
        <p v-if="audioNotice" class="image-quiz-audio-notice">{{ audioNotice }}</p>
        <button
          v-if="isCorrect"
          class="button button-primary image-quiz-next"
          type="button"
          @click="nextQuestion"
        >Từ tiếp theo →</button>
      </div>
    </article>
  </section>
</template>
