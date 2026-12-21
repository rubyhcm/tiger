<script setup>
import { ref } from 'vue'

defineProps({
  word: { type: Object, required: true },
  index: { type: Number, default: 0 },
  total: { type: Number, default: 1 },
})

const emit = defineEmits(['previous', 'next', 'shuffle'])
const showingTranslation = ref(false)

function speak(word) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-US'
  utterance.rate = 0.82
  window.speechSynthesis.speak(utterance)
}
</script>

<template>
  <article class="flash-card" :class="{ 'flash-card-flipped': showingTranslation }">
    <button
      class="flash-card-face"
      type="button"
      :aria-label="showingTranslation ? 'Hiện từ tiếng Anh' : 'Hiện nghĩa tiếng Việt'"
      @click="showingTranslation = !showingTranslation"
    >
      <span class="flash-category">{{ word.category }}</span>
      <span class="flash-emoji" aria-hidden="true">{{ word.emoji }}</span>
      <strong class="flash-word">{{ showingTranslation ? word.translation : word.word }}</strong>
      <span class="flash-translation">{{ showingTranslation ? word.word : 'Chạm để xem nghĩa' }}</span>
    </button>
    <div class="flash-card-actions">
      <button class="button button-quiet" type="button" @click="emit('previous')">← Trước</button>
      <button class="button button-sound" type="button" @click="speak(word.word)">
        🔊 Nghe từ
      </button>
      <button class="button button-quiet" type="button" @click="emit('next')">Tiếp →</button>
    </div>
    <div class="flash-card-bottom">
      <span>{{ index + 1 }} / {{ total }}</span>
      <button class="text-button" type="button" @click="emit('shuffle')">🔀 Xáo từ</button>
    </div>
  </article>
</template>
