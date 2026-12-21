<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { stories } from '../data/stories'
import { playAnswerSound } from '../utils/answerSound'
import { speakText, stopSpeaking } from '../utils/speech'

const activeStoryId = ref('')
const sceneIndex = ref(0)
const showingQuestion = ref(false)
const selectedAnswerId = ref('')
const feedback = ref('')
const audioNotice = ref('')
const speechNotice = ref('')

const activeStory = computed(
  () => stories.find((story) => story.id === activeStoryId.value),
)
const currentScene = computed(() => activeStory.value?.scenes[sceneIndex.value])
const isCorrect = computed(() =>
  Boolean(activeStory.value?.question.options.find((option) => option.id === selectedAnswerId.value)?.correct),
)

function speakScene() {
  if (!currentScene.value) return
  const didSpeak = speakText(currentScene.value.english, { lang: 'en-US', rate: 0.8 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc truyện thành tiếng.'
}

function speakQuestion() {
  if (!activeStory.value) return
  const didSpeak = speakText(activeStory.value.question.prompt, { lang: 'en-US', rate: 0.8 })
  speechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc truyện thành tiếng.'
}

function chooseStory(storyId) {
  stopSpeaking()
  activeStoryId.value = storyId
  sceneIndex.value = 0
  showingQuestion.value = false
  selectedAnswerId.value = ''
  feedback.value = ''
  audioNotice.value = ''
  speechNotice.value = ''
  speakScene()
}

function returnToLibrary() {
  stopSpeaking()
  activeStoryId.value = ''
  sceneIndex.value = 0
  showingQuestion.value = false
  selectedAnswerId.value = ''
  feedback.value = ''
  audioNotice.value = ''
  speechNotice.value = ''
}

function previousScene() {
  if (!activeStory.value) return
  stopSpeaking()
  if (showingQuestion.value) {
    showingQuestion.value = false
    sceneIndex.value = activeStory.value.scenes.length - 1
  } else {
    sceneIndex.value = Math.max(0, sceneIndex.value - 1)
  }
  speakScene()
}

function nextScene() {
  if (!activeStory.value) return
  stopSpeaking()
  if (sceneIndex.value === activeStory.value.scenes.length - 1) {
    showingQuestion.value = true
    speakQuestion()
    return
  }
  sceneIndex.value += 1
  speakScene()
}

async function chooseAnswer(option) {
  if (isCorrect.value) return

  selectedAnswerId.value = option.id
  const isAnswerCorrect = option.correct
  feedback.value = isAnswerCorrect
    ? 'Đúng rồi! Bé nhớ câu chuyện thật giỏi! 🎉'
    : 'Chưa đúng, bé thử nhớ lại câu chuyện nhé!'
  audioNotice.value = ''

  try {
    if (!(await playAnswerSound(isAnswerCorrect))) {
      audioNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
    }
  } catch {
    audioNotice.value = 'Không phát được âm báo. Bé hãy kiểm tra âm lượng thiết bị nhé!'
  }
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="stories-page">
    <div class="page-heading">
      <p class="eyebrow">CÙNG BÉ ĐỌC TRUYỆN</p>
      <h1>Truyện tranh tương tác <span aria-hidden="true">📖</span></h1>
      <p class="intro-copy">Nghe câu chuyện tiếng Anh, xem nghĩa tiếng Việt rồi trả lời câu hỏi nhỏ nhé!</p>
    </div>

    <div v-if="!activeStory" class="story-library">
      <button
        v-for="story in stories"
        :key="story.id"
        class="story-cover-card"
        type="button"
        @click="chooseStory(story.id)"
      >
        <span class="story-cover-illustration" aria-hidden="true">{{ story.cover }}</span>
        <span class="story-cover-titles">
          <strong>{{ story.title }}</strong>
          <small>{{ story.titleTranslation }}</small>
        </span>
        <span class="story-cover-action">Đọc truyện →</span>
      </button>
    </div>

    <article v-else class="story-reader-card">
      <div class="story-reader-toolbar">
        <button class="button button-quiet" type="button" @click="returnToLibrary">← Danh sách truyện</button>
        <span class="story-reader-title">{{ activeStory.title }}</span>
      </div>

      <template v-if="!showingQuestion">
        <div class="story-scene">
          <div class="story-scene-topline">
            <span class="soft-pill">Trang {{ sceneIndex + 1 }} / {{ activeStory.scenes.length }}</span>
            <span class="story-scene-sparkle" aria-hidden="true">✨</span>
          </div>
          <div class="story-scene-illustration" aria-hidden="true">{{ currentScene.illustration }}</div>
          <p class="story-scene-english">{{ currentScene.english }}</p>
          <p class="story-scene-translation">{{ currentScene.translation }}</p>
          <button class="button button-sound" type="button" @click="speakScene">🔊 Nghe câu này</button>
          <p v-if="speechNotice" class="image-quiz-audio-notice">{{ speechNotice }}</p>
        </div>

        <div class="story-reader-actions">
          <button
            class="button button-quiet"
            type="button"
            :disabled="sceneIndex === 0"
            @click="previousScene"
          >← Trang trước</button>
          <button class="button button-primary" type="button" @click="nextScene">
            {{ sceneIndex === activeStory.scenes.length - 1 ? 'Câu hỏi nhỏ →' : 'Trang tiếp →' }}
          </button>
        </div>
      </template>

      <section v-else class="story-question" aria-labelledby="story-question-title">
        <p class="eyebrow">BÉ NHỚ CÂU CHUYỆN CHỨ?</p>
        <h2 id="story-question-title">{{ activeStory.question.prompt }}</h2>
        <p class="story-question-translation">{{ activeStory.question.promptTranslation }}</p>
        <button class="button button-sound" type="button" @click="speakQuestion">🔊 Nghe câu hỏi</button>
        <p v-if="speechNotice" class="image-quiz-audio-notice">{{ speechNotice }}</p>
        <div class="story-answer-grid" role="group" aria-label="Các câu trả lời">
          <button
            v-for="option in activeStory.question.options"
            :key="option.id"
            class="story-answer-option"
            :class="{
              'story-answer-wrong': selectedAnswerId === option.id && !isCorrect,
              'story-answer-correct': selectedAnswerId === option.id && isCorrect,
            }"
            type="button"
            :disabled="isCorrect"
            :aria-pressed="selectedAnswerId === option.id"
            @click="chooseAnswer(option)"
          >
            <span class="story-answer-emoji" aria-hidden="true">{{ option.emoji }}</span>
            <span class="story-answer-english">{{ option.word }}</span>
            <small>{{ option.translation }}</small>
          </button>
        </div>
        <div class="story-question-result" aria-live="polite" role="status">
          <p :class="{ 'image-quiz-result-success': isCorrect, 'image-quiz-result-error': selectedAnswerId && !isCorrect }">
            {{ feedback || 'Chọn câu trả lời đúng nhé!' }}
          </p>
          <p v-if="audioNotice" class="image-quiz-audio-notice">{{ audioNotice }}</p>
          <button v-if="isCorrect" class="button button-primary" type="button" @click="returnToLibrary">
            Chọn truyện khác
          </button>
        </div>
      </section>
    </article>
  </section>
</template>
