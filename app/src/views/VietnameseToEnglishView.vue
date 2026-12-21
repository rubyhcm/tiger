<script setup>
import { onBeforeUnmount, ref } from 'vue'
import AudioRecorder from '../components/AudioRecorder.vue'
import { translateVietnameseSentence, transcribeAudio } from '../services/openrouter'
import { speakText, stopSpeaking } from '../utils/speech'

const vietnameseText = ref('')
const translatedEnglish = ref('')
const vietnameseAudioBusy = ref(false)
const vietnameseTranslationBusy = ref(false)
const vietnameseError = ref('')
const vietnameseSpeechNotice = ref('')

async function recognizeVietnameseAudio(blob) {
  if (vietnameseAudioBusy.value) return
  vietnameseAudioBusy.value = true
  vietnameseError.value = ''
  vietnameseText.value = ''
  translatedEnglish.value = ''
  vietnameseSpeechNotice.value = ''
  try {
    vietnameseText.value = await transcribeAudio(blob, 'vi')
  } catch (error) {
    vietnameseError.value = error.message || 'Chưa nghe rõ câu tiếng Việt. Bé thử nói lại nhé!'
  } finally {
    vietnameseAudioBusy.value = false
  }
}

function clearVietnameseTranslation() {
  translatedEnglish.value = ''
  vietnameseSpeechNotice.value = ''
  vietnameseError.value = ''
}

function speakTranslatedSentence() {
  const didSpeak = speakText(translatedEnglish.value, { lang: 'en-US', rate: 0.72 })
  vietnameseSpeechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc câu tiếng Anh.'
}

async function translateAndSpeak() {
  const sentence = vietnameseText.value.trim()
  if (!sentence || vietnameseTranslationBusy.value) return
  vietnameseTranslationBusy.value = true
  vietnameseError.value = ''
  translatedEnglish.value = ''
  vietnameseSpeechNotice.value = ''
  try {
    translatedEnglish.value = await translateVietnameseSentence(sentence)
    speakTranslatedSentence()
  } catch (error) {
    vietnameseError.value = error.message || 'Chưa dịch được câu. Bé thử lại nhé!'
  } finally {
    vietnameseTranslationBusy.value = false
  }
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="ai-learning-page">
    <div class="page-heading">
      <p class="eyebrow">LUYỆN NÓI CÙNG AI</p>
      <h1>Nói Việt, nghe Anh <span aria-hidden="true">🗣️</span></h1>
      <p class="intro-copy">Bé nói một câu tiếng Việt, AI dịch sang tiếng Anh và đọc chậm để bé nghe rồi nói theo.</p>
    </div>

    <section class="ai-panel" aria-label="Nói tiếng Việt, nghe tiếng Anh">
      <AudioRecorder
        v-if="!vietnameseAudioBusy && !vietnameseTranslationBusy"
        recording-hint="Bé nói chậm một câu tiếng Việt nhé!"
        @recorded="recognizeVietnameseAudio"
        @error="vietnameseError = $event"
      />
      <p v-if="vietnameseAudioBusy" class="ai-loading" role="status">Đang nghe câu tiếng Việt của bé…</p>
      <form class="ai-form" @submit.prevent="translateAndSpeak">
        <label for="vietnamese-sentence">Câu tiếng Việt (bé có thể sửa nếu máy nghe chưa đúng)</label>
        <textarea
          id="vietnamese-sentence"
          v-model="vietnameseText"
          maxlength="250"
          rows="3"
          placeholder="Ví dụ: Con muốn ăn một quả táo."
          :disabled="vietnameseAudioBusy || vietnameseTranslationBusy"
          @input="clearVietnameseTranslation"
        />
        <div class="ai-form-footer">
          <small>{{ vietnameseText.length }}/250 · Không nói thông tin riêng tư của bé.</small>
          <button
            class="button button-primary"
            type="submit"
            :disabled="vietnameseAudioBusy || vietnameseTranslationBusy || !vietnameseText.trim()"
          >{{ vietnameseTranslationBusy ? 'Đang dịch…' : 'Dịch và đọc tiếng Anh 🔊' }}</button>
        </div>
      </form>
      <p v-if="vietnameseTranslationBusy" class="ai-loading" role="status">AI đang dịch câu cho bé…</p>
      <p v-if="vietnameseError" class="message message-error" role="alert">{{ vietnameseError }}</p>
      <section v-if="translatedEnglish" class="ai-speaking-result" aria-live="polite">
        <p><strong>Câu bé nói:</strong> {{ vietnameseText }}</p>
        <p class="ai-sentence-english">{{ translatedEnglish }}</p>
        <button class="button button-sound" type="button" @click="speakTranslatedSentence">
          🔊 Nghe lại câu tiếng Anh
        </button>
        <p v-if="vietnameseSpeechNotice" class="message message-warning" role="status">{{ vietnameseSpeechNotice }}</p>
      </section>
      <p class="ai-privacy-note">
        Bản ghi được gửi đến dịch vụ nhận diện tiếng nói miễn phí để lấy câu tiếng Việt; ứng dụng không lưu âm thanh.
      </p>
    </section>
  </section>
</template>
