<script setup>
import { onBeforeUnmount, ref } from 'vue'
import AudioRecorder from '../components/AudioRecorder.vue'
import { transcribeAudio, translateVietnameseWord } from '../services/openrouter'
import { speakText, stopSpeaking } from '../utils/speech'

const question = ref('')
const englishWord = ref('')
const questionBusy = ref(false)
const questionError = ref('')
const speechNotice = ref('')

function clearAnswer() {
  stopSpeaking()
  englishWord.value = ''
  questionError.value = ''
  speechNotice.value = ''
}

function speakAnswer() {
  const didSpeak = speakText(englishWord.value, { lang: 'en-US', rate: 0.72 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc tiếng Anh.'
}

async function getAndSpeakAnswer(vietnameseQuestion) {
  englishWord.value = await translateVietnameseWord(vietnameseQuestion)
  speakAnswer()
}

async function submitQuestion() {
  const vietnameseQuestion = question.value.trim()
  if (!vietnameseQuestion || questionBusy.value) return

  questionBusy.value = true
  clearAnswer()
  try {
    await getAndSpeakAnswer(vietnameseQuestion)
  } catch (error) {
    questionError.value = error.message || 'Chưa tìm được từ tiếng Anh. Bé thử hỏi lại nhé!'
  } finally {
    questionBusy.value = false
  }
}

async function recognizeAndAnswer(blob) {
  if (questionBusy.value) return
  questionBusy.value = true
  clearAnswer()
  try {
    question.value = await transcribeAudio(blob, 'vi')
    await getAndSpeakAnswer(question.value)
  } catch (error) {
    questionError.value = error.message || 'Chưa nghe rõ câu hỏi. Bé thử nói lại nhé!'
  } finally {
    questionBusy.value = false
  }
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="ai-learning-page">
    <div class="page-heading">
      <p class="eyebrow">BÉ HỎI, AI TRẢ LỜI</p>
      <h1>Hỏi từ tiếng Anh <span aria-hidden="true">❓</span></h1>
      <p class="intro-copy">Bé hỏi bằng tiếng Việt, như “Con bò tiếng Anh là gì?”, rồi nghe từ tiếng Anh được phát âm.</p>
    </div>

    <section class="ai-panel" aria-label="Hỏi nghĩa từ bằng tiếng Việt">
      <AudioRecorder
        v-if="!questionBusy"
        recording-hint="Bé hỏi tên một đồ vật hoặc con vật bằng tiếng Việt nhé!"
        @recorded="recognizeAndAnswer"
        @error="questionError = $event"
      />
      <p v-if="questionBusy" class="ai-loading" role="status">Đang nghe và tìm từ tiếng Anh cho bé…</p>
      <form class="ai-form" @submit.prevent="submitQuestion">
        <label for="english-word-question">Bé muốn hỏi gì?</label>
        <input
          id="english-word-question"
          v-model="question"
          type="text"
          maxlength="180"
          autocomplete="off"
          placeholder="Ví dụ: Quyển sách tiếng Anh là gì?"
          :disabled="questionBusy"
          @input="clearAnswer"
        >
        <button
          class="button button-primary"
          type="submit"
          :disabled="questionBusy || !question.trim()"
        >{{ questionBusy ? 'Đang tìm từ…' : 'Hỏi và nghe 🔊' }}</button>
      </form>
      <p v-if="questionError" class="message message-error" role="alert">{{ questionError }}</p>
      <section v-if="englishWord" class="ai-speaking-result" aria-live="polite">
        <p><strong>Bé hỏi:</strong> {{ question }}</p>
        <p class="ai-sentence-english">{{ englishWord }}</p>
        <button class="button button-sound" type="button" @click="speakAnswer">
          🔊 Nghe lại từ tiếng Anh
        </button>
        <p v-if="speechNotice" class="message message-warning" role="status">{{ speechNotice }}</p>
      </section>
      <p class="ai-privacy-note">
        Câu hỏi và bản ghi được gửi đến dịch vụ AI để tìm từ và nhận diện giọng nói; ứng dụng không lưu câu hỏi hoặc âm thanh.
      </p>
    </section>
  </section>
</template>
