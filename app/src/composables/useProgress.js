import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import { v4 as uuid } from 'uuid'
import { meetsPronunciationScore } from '../utils/textSimilarity'

const STORAGE_KEY = 'be-hoc-tieng-anh:v1'

function createInitialState() {
  const now = Date.now()
  return {
    user: {
      id: uuid(),
      name: 'Bé',
      age: 5,
      createdAt: now,
      totalScore: 0,
      streak: 0,
      lastPracticeDate: null,
      syncStatus: 'local',
    },
    attempts: [],
    reviewList: [],
    settings: { language: 'vi', voiceSpeed: 0.85, soundEffects: true },
    _meta: { version: '1.0.0', lastSyncAt: null, pendingChanges: 0 },
  }
}

const state = useStorage(STORAGE_KEY, createInitialState(), undefined, {
  mergeDefaults: true,
})

const learnedWordCount = computed(() => {
  const learned = new Set(
    state.value.attempts.filter((attempt) => attempt.correct).map((attempt) => attempt.wordId),
  )
  return learned.size
})

const correctAttemptCount = computed(
  () => state.value.attempts.filter((attempt) => attempt.correct).length,
)

function addAttempt({ word, transcription, similarity, feedback }) {
  const correct = meetsPronunciationScore(similarity)
  const attempt = {
    id: uuid(),
    userId: state.value.user.id,
    wordId: word.id,
    word: word.word,
    transcription,
    similarity,
    correct,
    feedback,
    audioUrl: null,
    timestamp: Date.now(),
    syncStatus: 'local',
  }
  state.value.attempts.unshift(attempt)
  state.value.user.totalScore += correct ? 10 : 2
  state.value._meta.pendingChanges += 1

  const review = state.value.reviewList.find((item) => item.wordId === word.id)
  if (correct) {
    if (review) {
      review.correctStreak = (review.correctStreak ?? 0) + 1
      review.lastAttemptAt = attempt.timestamp
      if (review.correctStreak >= 2) {
        state.value.reviewList = state.value.reviewList.filter((item) => item.wordId !== word.id)
      }
    }
  } else if (review) {
    review.attempts += 1
    review.correctStreak = 0
    review.lastAttemptAt = attempt.timestamp
  } else {
    state.value.reviewList.push({
      wordId: word.id,
      addedAt: attempt.timestamp,
      attempts: 1,
      correctStreak: 0,
      lastAttemptAt: attempt.timestamp,
    })
  }

  const today = new Date(attempt.timestamp).toISOString().slice(0, 10)
  const previousDay = new Date(attempt.timestamp - 86_400_000).toISOString().slice(0, 10)
  if (state.value.user.lastPracticeDate !== today) {
    state.value.user.streak =
      state.value.user.lastPracticeDate === previousDay ? state.value.user.streak + 1 : 1
    state.value.user.lastPracticeDate = today
  }
  return attempt
}

function clearProgress() {
  state.value = createInitialState()
}

export function useProgress() {
  return {
    state,
    learnedWordCount,
    correctAttemptCount,
    addAttempt,
    clearProgress,
  }
}
