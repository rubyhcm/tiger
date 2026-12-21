<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { vocabulary } from '../data/vocabulary'
import { playAnswerSound } from '../utils/answerSound'
import { createImageQuizQuestion } from '../utils/imageQuiz'
import { speakText, stopSpeaking } from '../utils/speech'

const question = ref(createImageQuizQuestion(vocabulary))
const selectedChoiceId = ref(null)
const correctAnswerCount = ref(0)
const feedback = ref('')
const audioNotice = ref('')
const isCorrect = computed(() => selectedChoiceId.value === question.value.target.id)

async function chooseImage(choice) {
  if (isCorrect.value) return

  selectedChoiceId.value = choice.id
  const isAnswerCorrect = choice.id === question.value.target.id
  audioNotice.value = ''
  if (isAnswerCorrect) {
    correctAnswerCount.value += 1
    feedback.value = 'Đúng rồi! Bé chọn thật giỏi! 🎉'
  } else {
    feedback.value = 'Chưa đúng, bé thử chọn hình khác nhé!'
  }

  try {
    if (!(await playAnswerSound(isAnswerCorrect))) {
      audioNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
    }
  } catch {
    audioNotice.value = 'Không phát được âm báo. Bé hãy kiểm tra âm lượng thiết bị nhé!'
  }
}

function nextQuestion() {
  question.value = createImageQuizQuestion(vocabulary, question.value.target.id)
  selectedChoiceId.value = null
  feedback.value = ''
  audioNotice.value = ''
}

function speakWord() {
  speakText(question.value.target.word, { lang: 'en-US', rate: 0.8 })
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="image-quiz-page">
    <div class="page-heading">
      <p class="eyebrow">TRÒ CHƠI NHÌN HÌNH ĐOÁN TỪ</p>
      <h1>Chọn hình đúng <span aria-hidden="true">🧩</span></h1>
      <p class="intro-copy">Đọc từ tiếng Anh rồi chọn hình có ý nghĩa phù hợp nhé!</p>
    </div>

    <article class="image-quiz-card">
      <div class="image-quiz-toolbar">
        <span class="image-quiz-score"><span aria-hidden="true">🌟</span> Bé chọn đúng {{ correctAnswerCount }} lần</span>
        <button class="button button-quiet" type="button" @click="nextQuestion">🎲 Từ khác</button>
      </div>

      <div class="image-quiz-prompt">
        <p class="eyebrow">HÃY TÌM HÌNH CÓ Ý NGHĨA NÀY</p>
        <div class="image-quiz-word-row">
          <h2>{{ question.target.word }}</h2>
          <button
            class="button button-sound image-quiz-sound"
            type="button"
            :aria-label="`Nghe từ ${question.target.word}`"
            @click="speakWord"
          >🔊</button>
        </div>
        <p class="image-quiz-translation">{{ question.target.translation }}</p>
      </div>

      <div class="image-quiz-options" role="group" aria-label="Chọn hình đúng">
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
          {{ feedback || 'Bé hãy chạm vào một hình nhé!' }}
        </p>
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
