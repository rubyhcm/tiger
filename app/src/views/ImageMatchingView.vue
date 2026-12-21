<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { vocabulary } from '../data/vocabulary'
import { playAnswerSound } from '../utils/answerSound'
import { createImageMatchingRound } from '../utils/imageMatching'
import { speakSequence, stopSpeaking } from '../utils/speech'

const round = ref(createImageMatchingRound(vocabulary))
const matchedIds = ref([])
const selectedWordId = ref(null)
const wrongPair = ref(null)
const correctPairCount = ref(0)
const feedback = ref('Chọn một từ rồi tìm hình phù hợp nhé!')
const audioNotice = ref('')
const speechNotice = ref('')
const isRoundComplete = computed(() => matchedIds.value.length === round.value.pairs.length)

function speakWord(word) {
  const didSpeak = speakSequence([
    { text: word.word, lang: 'en-US', rate: 0.8 },
    { text: word.translation, lang: 'vi-VN', rate: 0.9 },
  ])
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc từ tiếng Anh và nghĩa tiếng Việt.'
}

function selectWord(word) {
  if (isRoundComplete.value || matchedIds.value.includes(word.id)) return

  selectedWordId.value = word.id
  wrongPair.value = null
  audioNotice.value = ''
  feedback.value = 'Bây giờ bé chạm vào hình tương ứng nhé!'
  speakWord(word)
}

async function selectImage(image) {
  if (isRoundComplete.value) return
  audioNotice.value = ''
  if (selectedWordId.value === null) {
    feedback.value = 'Bé hãy chọn một từ trước nhé!'
  } else {
    const isMatch = selectedWordId.value === image.id
    if (isMatch) {
      matchedIds.value = [...matchedIds.value, image.id]
      correctPairCount.value += 1
      selectedWordId.value = null
      wrongPair.value = null
      feedback.value = isRoundComplete.value
        ? 'Tuyệt vời! Bé đã ghép đúng cả bốn cặp! 🎉'
        : 'Đúng rồi! Cùng ghép cặp tiếp theo nào!'
    } else {
      wrongPair.value = { wordId: selectedWordId.value, imageId: image.id }
      selectedWordId.value = null
      feedback.value = 'Chưa khớp rồi, bé thử ghép lại nhé!'
    }

    try {
      if (!(await playAnswerSound(isMatch))) {
        audioNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
      }
    } catch {
      audioNotice.value = 'Không phát được âm báo. Bé hãy kiểm tra âm lượng thiết bị nhé!'
    }
  }

  speakWord(image)
}

function startNextRound() {
  round.value = createImageMatchingRound(
    vocabulary,
    round.value.pairs.map((word) => word.id),
  )
  matchedIds.value = []
  selectedWordId.value = null
  wrongPair.value = null
  feedback.value = 'Chọn một từ rồi tìm hình phù hợp nhé!'
  audioNotice.value = ''
  speechNotice.value = ''
  stopSpeaking()
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="image-matching-page">
    <div class="page-heading">
      <p class="eyebrow">TRÒ CHƠI GHÉP CẶP</p>
      <h1>Ghép từ với hình <span aria-hidden="true">🧩</span></h1>
      <p class="intro-copy">Chạm vào từ hoặc hình để nghe nghĩa tiếng Việt. Sau đó ghép từ với hình tương ứng nhé!</p>
    </div>

    <article class="image-matching-card">
      <div class="matching-toolbar">
        <span class="image-quiz-score"><span aria-hidden="true">🌟</span> Bé ghép đúng {{ correctPairCount }} cặp</span>
        <button class="button button-quiet" type="button" @click="startNextRound">🎲 Bộ từ khác</button>
      </div>

      <div class="matching-board">
        <section class="matching-column" aria-labelledby="matching-words-title">
          <h2 id="matching-words-title"><span aria-hidden="true">🔤</span> Từ tiếng Anh</h2>
          <div class="matching-word-list" role="group" aria-label="Danh sách từ cần ghép">
            <button
              v-for="word in round.words"
              :key="word.id"
              class="matching-word"
              :class="{
                'matching-option-selected': selectedWordId === word.id,
                'matching-option-wrong': wrongPair?.wordId === word.id,
                'matching-option-matched': matchedIds.includes(word.id),
              }"
              type="button"
              :disabled="matchedIds.includes(word.id) || isRoundComplete"
              :aria-pressed="selectedWordId === word.id"
              @click="selectWord(word)"
            >
              <span>{{ word.word }}</span>
              <span v-if="matchedIds.includes(word.id)" class="matching-check" aria-hidden="true">✓</span>
            </button>
          </div>
        </section>

        <section class="matching-column" aria-labelledby="matching-images-title">
          <h2 id="matching-images-title"><span aria-hidden="true">🖼️</span> Hình minh họa</h2>
          <div class="matching-image-grid" role="group" aria-label="Danh sách hình cần ghép">
            <button
              v-for="image in round.images"
              :key="image.id"
              class="matching-image"
              :class="{
                'matching-option-wrong': wrongPair?.imageId === image.id,
                'matching-option-matched': matchedIds.includes(image.id),
              }"
              type="button"
              :disabled="matchedIds.includes(image.id) || isRoundComplete"
              :aria-label="`Chọn hình ${image.translation}`"
              :aria-pressed="matchedIds.includes(image.id)"
              @click="selectImage(image)"
            >
              <span class="matching-emoji" aria-hidden="true">{{ image.emoji }}</span>
              <span v-if="matchedIds.includes(image.id)" class="matching-check" aria-hidden="true">✓</span>
            </button>
          </div>
        </section>
      </div>

      <div class="matching-result" aria-live="polite" role="status">
        <p :class="{ 'image-quiz-result-success': isRoundComplete, 'image-quiz-result-error': wrongPair }">
          {{ feedback }}
        </p>
        <p v-if="audioNotice" class="image-quiz-audio-notice">{{ audioNotice }}</p>
        <p v-if="speechNotice" class="image-quiz-audio-notice">{{ speechNotice }}</p>
        <button
          v-if="isRoundComplete"
          class="button button-primary image-quiz-next"
          type="button"
          @click="startNextRound"
        >Chơi tiếp →</button>
      </div>
    </article>
  </section>
</template>
