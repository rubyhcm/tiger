<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import AudioRecorder from '../components/AudioRecorder.vue'
import { useProgress } from '../composables/useProgress'
import { sentences } from '../data/sentences'
import { vocabulary } from '../data/vocabulary'
import {
  askEnglishTutor,
  createInteractiveStory,
  getAdaptiveQuizWordIds,
  getSpeakingFeedback,
  transcribeAudio,
} from '../services/openrouter'
import { playAnswerSound } from '../utils/answerSound'
import { shuffleItems } from '../utils/imageQuiz'
import { speakSequence, speakText, stopSpeaking } from '../utils/speech'

const tools = [
  { id: 'tutor', label: 'Hỏi gia sư', icon: '💬' },
  { id: 'quiz', label: 'Ôn tập AI', icon: '🧠' },
  { id: 'story', label: 'Truyện AI', icon: '📖' },
  { id: 'speaking', label: 'Luyện nói câu', icon: '🎤' },
]
const activeTool = ref('tutor')
const { state } = useProgress()

const tutorMessages = ref([
  {
    role: 'assistant',
    content: 'Chào bé! Mình có thể giúp bé học từ vựng và câu tiếng Anh. Bé muốn hỏi gì nào? 😊',
  },
])
const tutorInput = ref('')
const tutorBusy = ref(false)
const tutorError = ref('')

async function sendTutorQuestion() {
  const question = tutorInput.value.trim()
  if (!question || tutorBusy.value) return
  if (question.length > 250) {
    tutorError.value = 'Câu hỏi ngắn dưới 250 ký tự thôi nhé!'
    return
  }
  tutorError.value = ''
  tutorInput.value = ''
  tutorMessages.value.push({ role: 'user', content: question })
  tutorBusy.value = true
  try {
    const reply = await askEnglishTutor(tutorMessages.value)
    tutorMessages.value.push({ role: 'assistant', content: reply })
  } catch (error) {
    tutorError.value = error.message || 'Chưa hỏi được gia sư AI. Bé thử lại nhé!'
  } finally {
    tutorBusy.value = false
  }
}

const adaptiveCandidates = computed(() => {
  const progressById = new Map()
  for (const attempt of state.value.attempts) {
    const record = progressById.get(attempt.wordId) ?? { mistakes: 0, practiced: 0 }
    record.practiced += 1
    if (!attempt.correct) record.mistakes += 1
    progressById.set(attempt.wordId, record)
  }
  const reviewIds = new Set(state.value.reviewList.map((item) => item.wordId))
  return vocabulary
    .map((word) => {
      const progress = progressById.get(word.id) ?? { mistakes: 0, practiced: 0 }
      return {
        ...word,
        ...progress,
        priority:
          progress.mistakes * 4 +
          (reviewIds.has(word.id) ? 8 : 0) +
          (progress.practiced === 0 ? 2 : 0),
      }
    })
    .sort((left, right) => right.priority - left.priority || left.id - right.id)
    .slice(0, 30)
})

const quizQuestions = ref([])
const quizIndex = ref(0)
const selectedQuizOptionId = ref(null)
const quizBusy = ref(false)
const quizError = ref('')
const quizSoundNotice = ref('')
const quizSpeechNotice = ref('')
const currentQuizQuestion = computed(() => quizQuestions.value[quizIndex.value])
const quizIsCorrect = computed(
  () => currentQuizQuestion.value?.target.id === selectedQuizOptionId.value,
)

function createAdaptiveQuestion(target) {
  const options = []
  const usedEmojis = new Set([target.emoji])
  for (const word of shuffleItems(vocabulary)) {
    if (word.id === target.id || usedEmojis.has(word.emoji)) continue
    options.push(word)
    usedEmojis.add(word.emoji)
    if (options.length === 3) break
  }
  if (options.length !== 3) throw new Error('Chưa tìm được đủ hình khác nhau cho câu hỏi.')
  return { target, options: shuffleItems([target, ...options]) }
}

async function startAdaptiveQuiz() {
  if (quizBusy.value) return
  quizBusy.value = true
  quizError.value = ''
  quizSoundNotice.value = ''
  quizSpeechNotice.value = ''
  quizQuestions.value = []
  quizIndex.value = 0
  selectedQuizOptionId.value = null
  try {
    const wordIds = await getAdaptiveQuizWordIds(adaptiveCandidates.value)
    const byId = new Map(vocabulary.map((word) => [word.id, word]))
    quizQuestions.value = wordIds.map((id) => {
      const target = byId.get(id)
      if (!target) throw new Error('Từ AI chọn không còn trong danh sách học.')
      return createAdaptiveQuestion(target)
    })
  } catch (error) {
    quizError.value = error.message || 'Chưa tạo được lượt ôn tập. Bé thử lại nhé!'
  } finally {
    quizBusy.value = false
  }
}

async function chooseQuizOption(word) {
  if (!currentQuizQuestion.value || quizIsCorrect.value) return
  selectedQuizOptionId.value = word.id
  const correct = word.id === currentQuizQuestion.value.target.id
  quizSoundNotice.value = ''
  try {
    if (!(await playAnswerSound(correct))) quizSoundNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
  } catch {
    quizSoundNotice.value = 'Không phát được âm báo. Bé kiểm tra âm lượng thiết bị nhé!'
  }
  if (correct) {
    speakText(currentQuizQuestion.value.target.word, { lang: 'en-US', rate: 0.8 })
  }
}

function nextQuizQuestion() {
  quizIndex.value += 1
  selectedQuizOptionId.value = null
  quizSoundNotice.value = ''
  quizSpeechNotice.value = ''
}

function speakAdaptiveQuestion() {
  const word = currentQuizQuestion.value?.target.word
  if (!word) return
  const didSpeak = speakSequence([
    { text: 'Chọn hình có nghĩa là', lang: 'vi-VN', rate: 0.9 },
    { text: word, lang: 'en-US', rate: 0.8 },
  ])
  quizSpeechNotice.value = didSpeak ? '' : 'Thiết bị này chưa hỗ trợ đọc câu hỏi thành tiếng.'
}

const storyTopics = [
  'động vật và tình bạn',
  'màu sắc và đồ chơi',
  'gia đình và một ngày vui',
  'thiên nhiên và thời tiết',
]
const selectedStoryTopic = ref(storyTopics[0])
const story = ref(null)
const storyCache = new Map()
const storyBusy = ref(false)
const storyError = ref('')
const storySceneIndex = ref(0)
const showingStoryQuestion = ref(false)
const storyAnswerId = ref('')
const storyFeedback = ref('')
const storySoundNotice = ref('')
const currentStoryScene = computed(() => story.value?.scenes[storySceneIndex.value])
const selectedStoryOption = computed(() =>
  story.value?.question.options.find((option) => option.id === storyAnswerId.value),
)

async function generateStory(forceNew = false) {
  if (storyBusy.value) return
  if (!forceNew && storyCache.has(selectedStoryTopic.value)) {
    story.value = storyCache.get(selectedStoryTopic.value)
    resetStoryReader()
    return
  }
  storyBusy.value = true
  storyError.value = ''
  story.value = null
  try {
    const generatedStory = await createInteractiveStory(selectedStoryTopic.value)
    generatedStory.question.options = generatedStory.question.options.map((option, index) => ({
      ...option,
      id: `${selectedStoryTopic.value}-${index}`,
    }))
    storyCache.set(selectedStoryTopic.value, generatedStory)
    story.value = generatedStory
    resetStoryReader()
    speakCurrentScene()
  } catch (error) {
    storyError.value = error.message || 'Chưa tạo được truyện. Bé thử lại nhé!'
  } finally {
    storyBusy.value = false
  }
}

function resetStoryReader() {
  storySceneIndex.value = 0
  showingStoryQuestion.value = false
  storyAnswerId.value = ''
  storyFeedback.value = ''
  storySoundNotice.value = ''
}

function changeStoryTopic(topic) {
  selectedStoryTopic.value = topic
  storyError.value = ''
  story.value = storyCache.get(topic) ?? null
  resetStoryReader()
}

function speakCurrentScene() {
  if (currentStoryScene.value) {
    speakText(currentStoryScene.value.english, { lang: 'en-US', rate: 0.82 })
  }
}

function nextStoryScene() {
  if (!story.value) return
  if (storySceneIndex.value < story.value.scenes.length - 1) {
    storySceneIndex.value += 1
    speakCurrentScene()
  } else {
    showingStoryQuestion.value = true
    speakText(story.value.question.prompt, { lang: 'en-US', rate: 0.82 })
  }
}

async function chooseStoryAnswer(option) {
  if (selectedStoryOption.value?.correct) return
  storyAnswerId.value = option.id
  storyFeedback.value = option.correct
    ? 'Chính xác! Bé nhớ truyện thật giỏi! 🎉'
    : 'Chưa đúng, bé thử nhớ lại câu chuyện nhé!'
  storySoundNotice.value = ''
  try {
    if (!(await playAnswerSound(option.correct))) {
      storySoundNotice.value = 'Thiết bị này chưa hỗ trợ âm báo.'
    }
  } catch {
    storySoundNotice.value = 'Không phát được âm báo. Bé kiểm tra âm lượng thiết bị nhé!'
  }
}

const currentSentence = ref(sentences[0])
const audioBlob = ref(null)
const spokenTranscript = ref('')
const speakingFeedback = ref(null)
const speakingBusy = ref(false)
const speakingError = ref('')

function chooseNewSentence() {
  const alternatives = sentences.filter((sentence) => sentence.id !== currentSentence.value.id)
  currentSentence.value = alternatives[Math.floor(Math.random() * alternatives.length)]
  audioBlob.value = null
  spokenTranscript.value = ''
  speakingFeedback.value = null
  speakingError.value = ''
}

function onSentenceRecording(blob) {
  audioBlob.value = blob
  spokenTranscript.value = ''
  speakingFeedback.value = null
  speakingError.value = ''
}

async function checkSpokenSentence() {
  if (speakingBusy.value) return
  speakingBusy.value = true
  speakingError.value = ''
  speakingFeedback.value = null
  try {
    let transcript = spokenTranscript.value.trim()
    if (!transcript && audioBlob.value) transcript = await transcribeAudio(audioBlob.value)
    if (!transcript) {
      speakingError.value = 'Bé hãy ghi âm hoặc nhập câu bé vừa nói nhé!'
      return
    }
    spokenTranscript.value = transcript
    speakingFeedback.value = await getSpeakingFeedback(currentSentence.value.english, transcript)
  } catch (error) {
    speakingError.value = error.message || 'Chưa kiểm tra được câu nói. Bé thử lại nhé!'
  } finally {
    speakingBusy.value = false
  }
}

onBeforeUnmount(stopSpeaking)
</script>

<template>
  <section class="ai-learning-page">
    <div class="page-heading">
      <p class="eyebrow">CÙNG BÉ KHÁM PHÁ AI</p>
      <h1>Góc học tập thông minh <span aria-hidden="true">✨</span></h1>
      <p class="intro-copy">Gia sư, trò chơi và truyện được tạo riêng cho hành trình học của bé.</p>
    </div>

    <div class="ai-tool-tabs" role="group" aria-label="Các hoạt động AI">
      <button
        v-for="tool in tools"
        :key="tool.id"
        class="ai-tool-tab"
        :class="{ 'ai-tool-tab-active': activeTool === tool.id }"
        type="button"
        :aria-pressed="activeTool === tool.id"
        @click="activeTool = tool.id"
      >
        <span aria-hidden="true">{{ tool.icon }}</span>
        {{ tool.label }}
      </button>
    </div>

    <section v-if="activeTool === 'tutor'" class="ai-panel" aria-label="Gia sư AI">
      <div class="ai-panel-heading">
        <div>
          <p class="eyebrow">HỎI ĐÁP TIẾNG ANH</p>
          <h2>Gia sư AI của bé 💬</h2>
        </div>
        <span class="ai-panel-illustration" aria-hidden="true">🦊</span>
      </div>
      <div class="tutor-messages" aria-live="polite">
        <article
          v-for="(message, index) in tutorMessages"
          :key="index"
          class="tutor-message"
          :class="`tutor-message-${message.role}`"
        >
          <strong>{{ message.role === 'assistant' ? 'Gia sư' : 'Bé' }}</strong>
          <p>{{ message.content }}</p>
        </article>
        <p v-if="tutorBusy" class="ai-loading" role="status">Gia sư đang nghĩ câu trả lời…</p>
      </div>
      <form class="ai-form" @submit.prevent="sendTutorQuestion">
        <label for="ai-tutor-question">Bé muốn hỏi gì về tiếng Anh?</label>
        <textarea
          id="ai-tutor-question"
          v-model="tutorInput"
          maxlength="250"
          rows="2"
          placeholder="Ví dụ: Từ “happy” nghĩa là gì?"
          :disabled="tutorBusy"
        />
        <div class="ai-form-footer">
          <small>{{ tutorInput.length }}/250 · Chỉ hỏi về bài học tiếng Anh nhé.</small>
          <button class="button button-primary" type="submit" :disabled="tutorBusy || !tutorInput.trim()">
            {{ tutorBusy ? 'Đang hỏi…' : 'Hỏi gia sư ✨' }}
          </button>
        </div>
      </form>
      <p v-if="tutorError" class="message message-error" role="alert">{{ tutorError }}</p>
      <p class="ai-privacy-note">Không nhập tên đầy đủ, địa chỉ, số điện thoại hoặc thông tin riêng tư của bé.</p>
    </section>

    <section v-else-if="activeTool === 'quiz'" class="ai-panel" aria-label="Ôn tập cá nhân hóa">
      <div class="ai-panel-heading">
        <div>
          <p class="eyebrow">AI CHỌN TỪ CẦN LUYỆN</p>
          <h2>Thử thách dành riêng cho bé 🧠</h2>
        </div>
        <span class="ai-panel-illustration" aria-hidden="true">🎯</span>
      </div>
      <p class="ai-description">
        AI xem những từ bé từng luyện và ưu tiên từ bé hay nhầm. Lịch sử học được xử lý ngay trên thiết bị; AI chỉ nhận danh sách từ cần chọn.
      </p>
      <button
        v-if="!quizQuestions.length"
        class="button button-primary"
        type="button"
        :disabled="quizBusy"
        @click="startAdaptiveQuiz"
      >
        {{ quizBusy ? 'Đang chọn từ…' : 'Tạo lượt ôn tập ✨' }}
      </button>
      <p v-if="quizError" class="message message-error" role="alert">{{ quizError }}</p>
      <div v-if="currentQuizQuestion" class="adaptive-quiz">
        <div class="adaptive-quiz-top">
          <span class="soft-pill">Câu {{ quizIndex + 1 }} / {{ quizQuestions.length }}</span>
          <span class="soft-pill">{{ currentQuizQuestion.target.category }}</span>
        </div>
        <div class="ai-quiz-question-heading">
          <h3>Chọn hình có nghĩa là <strong>{{ currentQuizQuestion.target.word }}</strong></h3>
          <button
            class="button button-sound ai-quiz-speak"
            type="button"
            :aria-label="`Nghe câu hỏi: Chọn hình có nghĩa là ${currentQuizQuestion.target.word}`"
            @click="speakAdaptiveQuestion"
          >🔊 Nghe câu hỏi</button>
        </div>
        <p v-if="quizSpeechNotice" class="ai-speech-notice" role="status">{{ quizSpeechNotice }}</p>
        <p class="ai-quiz-translation">Bé chọn hình đúng nhé!</p>
        <div class="ai-quiz-options" role="group" aria-label="Chọn hình minh họa">
          <button
            v-for="option in currentQuizQuestion.options"
            :key="option.id"
            class="ai-quiz-option"
            :class="{
              'ai-quiz-option-correct': selectedQuizOptionId === option.id && quizIsCorrect,
              'ai-quiz-option-wrong': selectedQuizOptionId === option.id && !quizIsCorrect,
            }"
            type="button"
            :aria-pressed="selectedQuizOptionId === option.id"
            :disabled="quizIsCorrect"
            @click="chooseQuizOption(option)"
          >
            <span aria-hidden="true">{{ option.emoji }}</span>
          </button>
        </div>
        <div class="ai-quiz-feedback" aria-live="polite" role="status">
          <p v-if="selectedQuizOptionId && quizIsCorrect" class="ai-success">
            Đúng rồi! {{ currentQuizQuestion.target.translation }} 🎉
          </p>
          <p v-else-if="selectedQuizOptionId" class="ai-try-again">Chưa đúng, bé thử chọn hình khác nhé!</p>
          <p v-if="quizSoundNotice" class="message message-warning">{{ quizSoundNotice }}</p>
          <button
            v-if="quizIsCorrect && quizIndex < quizQuestions.length - 1"
            class="button button-primary"
            type="button"
            @click="nextQuizQuestion"
          >Câu tiếp theo →</button>
          <button
            v-else-if="quizIsCorrect"
            class="button button-primary"
            type="button"
            @click="startAdaptiveQuiz"
          >Chơi lại lượt này 🔁</button>
        </div>
      </div>
    </section>

    <section v-else-if="activeTool === 'story'" class="ai-panel" aria-label="Truyện tương tác AI">
      <div class="ai-panel-heading">
        <div>
          <p class="eyebrow">MỖI LẦN MỘT CÂU CHUYỆN MỚI</p>
          <h2>Truyện tranh của bé 📖</h2>
        </div>
        <span class="ai-panel-illustration" aria-hidden="true">🐻</span>
      </div>
      <template v-if="!story">
        <p class="ai-description">Chọn chủ đề an toàn, AI sẽ viết truyện tiếng Anh ngắn kèm nghĩa và câu hỏi nhỏ.</p>
        <p class="ai-privacy-note">Người lớn hãy cùng bé đọc và trò chuyện về câu chuyện do AI tạo nhé.</p>
        <div class="ai-topic-list" role="group" aria-label="Chọn chủ đề truyện">
          <button
            v-for="topic in storyTopics"
            :key="topic"
            class="ai-topic-button"
            :class="{ 'ai-topic-button-active': selectedStoryTopic === topic }"
            type="button"
            :aria-pressed="selectedStoryTopic === topic"
            @click="changeStoryTopic(topic)"
          >{{ topic }}</button>
        </div>
        <button class="button button-primary" type="button" :disabled="storyBusy" @click="generateStory">
          {{ storyBusy ? 'Đang viết truyện…' : 'Kể truyện cho bé ✨' }}
        </button>
        <p v-if="storyBusy" class="ai-loading" role="status">Bạn nhỏ đang nghĩ ra một câu chuyện thật vui…</p>
        <p v-if="storyError" class="message message-error" role="alert">{{ storyError }}</p>
      </template>
      <article v-else class="ai-story-reader">
        <div class="story-reader-toolbar">
          <div>
            <strong>{{ story.title }}</strong>
            <small>{{ story.titleTranslation }}</small>
          </div>
          <button class="button button-quiet" type="button" @click="story = null; resetStoryReader()">Chọn chủ đề khác</button>
        </div>
        <template v-if="!showingStoryQuestion">
          <div class="ai-story-scene">
            <span class="soft-pill">Trang {{ storySceneIndex + 1 }} / {{ story.scenes.length }}</span>
            <span class="ai-story-illustration" aria-label="Hình minh họa">{{ currentStoryScene.illustration }}</span>
            <p class="ai-story-english">{{ currentStoryScene.english }}</p>
            <p class="ai-story-translation">{{ currentStoryScene.translation }}</p>
            <button class="button button-sound" type="button" @click="speakCurrentScene">🔊 Nghe câu chuyện</button>
          </div>
          <div class="ai-story-actions">
            <button
              class="button button-primary"
              type="button"
              @click="nextStoryScene"
            >{{ storySceneIndex === story.scenes.length - 1 ? 'Câu hỏi nhỏ →' : 'Trang tiếp →' }}</button>
          </div>
        </template>
        <section v-else class="ai-story-question">
          <h3>{{ story.question.prompt }}</h3>
          <p>{{ story.question.promptTranslation }}</p>
          <div class="ai-story-options" role="group" aria-label="Câu trả lời cho truyện">
            <button
              v-for="option in story.question.options"
              :key="option.id"
              class="ai-story-option"
              :class="{
                'ai-story-option-correct': storyAnswerId === option.id && option.correct,
                'ai-story-option-wrong': storyAnswerId === option.id && !option.correct,
              }"
              type="button"
              :disabled="selectedStoryOption?.correct"
              :aria-pressed="storyAnswerId === option.id"
              @click="chooseStoryAnswer(option)"
            >
              <span aria-hidden="true">{{ option.emoji }}</span>
              <strong>{{ option.word }}</strong>
              <small>{{ option.translation }}</small>
            </button>
          </div>
          <p v-if="storyFeedback" class="ai-success" role="status">{{ storyFeedback }}</p>
          <p v-if="storySoundNotice" class="message message-warning">{{ storySoundNotice }}</p>
          <button
            v-if="selectedStoryOption?.correct"
            class="button button-primary"
            type="button"
            @click="generateStory(true)"
          >Tạo truyện mới 🌟</button>
        </section>
      </article>
    </section>

    <section v-else class="ai-panel" aria-label="Luyện nói câu với AI">
      <div class="ai-panel-heading">
        <div>
          <p class="eyebrow">NGHE VÀ NÓI THEO</p>
          <h2>Bé luyện nói cả câu 🎤</h2>
        </div>
        <span class="ai-panel-illustration" aria-hidden="true">🦜</span>
      </div>
      <div class="ai-sentence-card">
        <p class="ai-sentence-english">{{ currentSentence.english }}</p>
        <p class="ai-sentence-translation">{{ currentSentence.translation }}</p>
        <div class="ai-sentence-actions">
          <button
            class="button button-sound"
            type="button"
            @click="speakText(currentSentence.english, { lang: 'en-US', rate: 0.8 })"
          >🔊 Nghe câu mẫu</button>
          <button class="button button-quiet" type="button" @click="chooseNewSentence">Đổi câu khác ↻</button>
        </div>
      </div>
      <AudioRecorder @recorded="onSentenceRecording" @error="speakingError = $event" />
      <div class="ai-form">
        <label for="ai-spoken-sentence">Hoặc người lớn nhập câu bé vừa nói</label>
        <input
          id="ai-spoken-sentence"
          v-model="spokenTranscript"
          type="text"
          maxlength="180"
          autocomplete="off"
          placeholder="Ví dụ: The cat is happy."
          :disabled="speakingBusy"
        >
        <button
          class="button button-primary"
          type="button"
          :disabled="speakingBusy"
          @click="checkSpokenSentence"
        >{{ speakingBusy ? 'Đang kiểm tra…' : 'Nhận góp ý từ AI ✨' }}</button>
      </div>
      <p class="ai-privacy-note">Nếu gửi bản ghi, âm thanh được dùng để nhận dạng câu. AI chỉ góp ý từ phần văn bản máy nghe được, không chấm giọng hay âm sắc.</p>
      <p v-if="speakingError" class="message message-error" role="alert">{{ speakingError }}</p>
      <section v-if="speakingFeedback" class="ai-speaking-result" aria-live="polite">
        <p class="ai-success">{{ speakingFeedback.praise }}</p>
        <p v-if="speakingFeedback.correction"><strong>Mình cùng sửa nhé:</strong> {{ speakingFeedback.correction }}</p>
        <p><strong>Mẹo nhỏ:</strong> {{ speakingFeedback.tip }}</p>
        <p class="spoken-result">Máy nghe được: “{{ spokenTranscript }}”</p>
      </section>
    </section>
  </section>
</template>
