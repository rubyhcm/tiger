import { meetsPronunciationScore } from '../utils/textSimilarity.js'
import { vocabulary } from '../data/vocabulary.js'

const API_URL = 'https://openrouter.ai/api/v1'
const STT_MODELS = [
  'fish-audio/transcribe-2-pro:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
]
const AI_MODEL = 'openrouter/free'

function getApiKey() {
  return import.meta.env?.VITE_OPENROUTER_API_KEY?.trim()
}

function requireApiKey() {
  const key = getApiKey()
  if (!key) {
    throw new Error(
      'Chưa có khóa OpenRouter. Hãy thêm VITE_OPENROUTER_API_KEY vào app/.env.local rồi khởi động lại ứng dụng.',
    )
  }
  return key
}

async function readError(response) {
  const body = await response.json().catch(() => null)
  return body?.error?.message || `Yêu cầu thất bại (${response.status}).`
}

const completionCache = new Map()

export function readCompletionContent(result) {
  const choice = result?.choices?.[0]
  return {
    content: typeof choice?.message?.content === 'string' ? choice.message.content.trim() : '',
    finishReason: choice?.finish_reason,
    model: result?.model,
    refusal: choice?.message?.refusal,
  }
}

export function getCompletionRetry(completion, maxTokens) {
  if (completion.finishReason !== 'length') return null
  if (completion.model === 'liquid/lfm-3-1.7b:free') {
    return {
      model: completion.model,
      maxTokens: 8192,
      parameters: {},
    }
  }
  return maxTokens < 2048 ? { model: AI_MODEL, maxTokens: 2048, parameters: {} } : null
}

export function normalizeCompletionError(error) {
  if (error?.name !== 'TimeoutError' && error?.name !== 'AbortError') return error
  const timeoutError = new Error('Model miễn phí đang phản hồi chậm. Bé thử lại sau ít phút nhé!')
  timeoutError.name = 'OpenRouterTimeoutError'
  return timeoutError
}

async function requestCompletion(
  messages,
  {
    maxTokens = 180,
    temperature = 0.4,
    cache = false,
    model = AI_MODEL,
    parameters = {},
    timeoutMs = 30_000,
  } = {},
) {
  const initialMaxTokens = Math.max(maxTokens, 512)
  const cacheKey = JSON.stringify({
    messages,
    maxTokens: initialMaxTokens,
    temperature,
    model,
    parameters,
  })
  if (cache && completionCache.has(cacheKey)) return completionCache.get(cacheKey)

  async function send(maxTokensForAttempt, model = AI_MODEL, parameters = {}) {
    let response
    try {
      response = await fetch(`${API_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${requireApiKey()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature,
          max_tokens: maxTokensForAttempt,
          messages,
          ...parameters,
        }),
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      throw normalizeCompletionError(error)
    }
    if (!response.ok) throw new Error(await readError(response))
    return response.json()
  }

  let completion = readCompletionContent(await send(initialMaxTokens, model, parameters))
  const retry = getCompletionRetry(completion, initialMaxTokens)
  if (retry) {
    try {
      completion = readCompletionContent(await send(retry.maxTokens, retry.model, retry.parameters))
    } catch (error) {
      if (retry.model !== AI_MODEL && error.name !== 'OpenRouterTimeoutError') {
        completion = readCompletionContent(await send(2048))
      } else {
        throw error
      }
    }
  }
  if (completion.refusal) {
    throw new Error('Gia sư chưa thể trả lời nội dung này. Bé hãy hỏi về tiếng Anh nhé!')
  }
  if (completion.finishReason === 'length') {
    throw new Error('Câu trả lời bị cắt vì model hết giới hạn token. Bé thử hỏi ngắn gọn hơn nhé!')
  }
  if (!completion.content) throw new Error('AI chưa gửi được câu trả lời. Bé thử lại nhé!')

  if (cache) {
    if (completionCache.size >= 80) {
      completionCache.delete(completionCache.keys().next().value)
    }
    completionCache.set(cacheKey, completion.content)
  }
  return completion.content
}

export function parseJsonObject(content) {
  const start = content.indexOf('{')
  const end = content.lastIndexOf('}')
  if (start < 0 || end < start) throw new Error('AI trả về nội dung chưa đúng định dạng. Bé thử lại nhé!')

  try {
    const parsed = JSON.parse(content.slice(start, end + 1))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
    return parsed
  } catch {
    throw new Error('AI trả về nội dung chưa đúng định dạng. Bé thử lại nhé!')
  }
}

export function parseAdaptiveWordIds(content, availableIds) {
  const payload = parseJsonObject(content)
  const expectedCount = Math.min(5, new Set(availableIds).size)
  if (!Array.isArray(payload.wordIds) || payload.wordIds.length !== expectedCount) {
    throw new Error('AI chưa tạo đủ từ cho lượt chơi. Bé thử lại nhé!')
  }

  const allowedIds = new Set(availableIds)
  const ids = payload.wordIds.map(Number)
  if (
    ids.some((id) => !Number.isInteger(id) || !allowedIds.has(id)) ||
    new Set(ids).size !== ids.length
  ) {
    throw new Error('AI chọn từ ngoài danh sách học. Bé thử tạo lượt mới nhé!')
  }
  return ids
}

function isShortText(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= maxLength
}

function hasVietnameseDiacritics(value) {
  return /[a-z]\p{M}/iu.test(value.normalize('NFD'))
}

class AiStoryTranslationError extends Error {}

export function validateAiStory(story) {
  const validShape =
    isShortText(story.title, 70) &&
    isShortText(story.titleTranslation, 100) &&
    Array.isArray(story.scenes) &&
    story.scenes.length === 4 &&
    story.scenes.every(
      (scene) =>
        isShortText(scene.english, 150) &&
        isShortText(scene.translation, 180) &&
        isShortText(scene.illustration, 20),
    ) &&
    isShortText(story.question?.prompt, 120) &&
    isShortText(story.question?.promptTranslation, 160) &&
    Array.isArray(story.question?.options) &&
    story.question.options.length === 3 &&
    story.question.options.every(
      (option) =>
        isShortText(option.word, 60) &&
        isShortText(option.translation, 80) &&
        isShortText(option.emoji, 12) &&
        typeof option.correct === 'boolean',
    ) &&
    new Set(story.question.options.map((option) => option.word.trim().toLowerCase())).size === 3 &&
    new Set(story.question.options.map((option) => option.emoji.trim())).size === 3 &&
    story.question.options.filter((option) => option.correct).length === 1

  if (!validShape) throw new Error('Truyện AI chưa đúng định dạng an toàn. Bé thử tạo lại nhé!')

  const translations = [
    story.titleTranslation,
    ...story.scenes.map((scene) => scene.translation),
    story.question.promptTranslation,
    ...story.question.options.map((option) => option.translation),
  ]
  if (!translations.every(hasVietnameseDiacritics)) {
    throw new AiStoryTranslationError('AI chưa tạo đủ bản dịch tiếng Việt cho truyện.')
  }
  return story
}

export function parseAiVocabularyQuiz(content, candidates, mode) {
  const payload = parseJsonObject(content)
  if (!['riddle', 'fill'].includes(mode) || !Array.isArray(payload.questions) || payload.questions.length !== 5) {
    throw new Error('AI chưa tạo đủ 5 câu hỏi hợp lệ. Bé thử tạo lại nhé!')
  }

  const wordsById = new Map(candidates.map((word) => [word.id, word]))
  const seenIds = new Set()
  const questions = payload.questions.map((question) => {
    const wordId = Number(question.wordId)
    const target = wordsById.get(wordId)
    if (
      !target ||
      seenIds.has(wordId) ||
      !isShortText(question.english, 180) ||
      !isShortText(question.translation, 180) ||
      !hasVietnameseDiacritics(question.translation)
    ) {
      throw new Error('AI tạo câu hỏi chưa đúng định dạng. Bé thử tạo lại nhé!')
    }

    let english = question.english.trim()
    if (mode === 'fill') {
      const escapedWord = target.word.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
      const answerPattern = new RegExp(`\\b${escapedWord}\\b`, 'iu')
      const blankCount = english.match(/_{3,}/gu)?.length ?? 0

      if (blankCount === 0) {
        const answerMatches = english.match(new RegExp(`\\b${escapedWord}\\b`, 'giu')) ?? []
        if (answerMatches.length !== 1) {
          throw new Error('Câu điền từ AI chưa đúng định dạng. Bé thử tạo lại nhé!')
        }
        english = english.replace(answerPattern, '____')
      } else if (blankCount !== 1 || answerPattern.test(english)) {
        throw new Error('Câu điền từ AI chưa đúng định dạng. Bé thử tạo lại nhé!')
      }
    }
    seenIds.add(wordId)
    return { target, english, translation: question.translation.trim() }
  })

  return questions
}

export function parseRoleplayTurn(content) {
  const turn = parseJsonObject(content)
  const valid =
    isShortText(turn.english, 120) &&
    isShortText(turn.translation, 160) &&
    hasVietnameseDiacritics(turn.translation) &&
    Array.isArray(turn.suggestedReplies) &&
    turn.suggestedReplies.length === 2 &&
    turn.suggestedReplies.every(
      (reply) =>
        isShortText(reply.english, 100) &&
        isShortText(reply.translation, 140) &&
        hasVietnameseDiacritics(reply.translation),
    )

  if (!valid) throw new Error('AI chưa tạo được câu hội thoại song ngữ. Bé thử lại nhé!')
  return turn
}

function normalizeSpeakingSentence(sentence) {
  return sentence
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

class DuplicateAiSpeakingSentenceError extends Error {
  constructor(sentence) {
    super('AI vừa tạo lại câu đã dùng. Bé thử câu khác nhé!')
    this.sentence = sentence
  }
}

export function parseAiSpeakingSentence(content, usedSentences = []) {
  const sentence = parseJsonObject(content)
  const english = typeof sentence.english === 'string' ? sentence.english.trim() : ''
  const translation = typeof sentence.translation === 'string' ? sentence.translation.trim() : ''
  const wordCount = english ? english.split(/\s+/u).length : 0

  if (
    !isShortText(english, 120) ||
    wordCount < 2 ||
    wordCount > 14 ||
    !isShortText(translation, 180) ||
    !hasVietnameseDiacritics(translation)
  ) {
    throw new Error('AI chưa tạo được câu luyện nói song ngữ ngắn. Bé thử lại nhé!')
  }

  const normalizedSentence = normalizeSpeakingSentence(english)
  if (
    usedSentences.some(
      (usedSentence) =>
        typeof usedSentence === 'string' &&
        normalizeSpeakingSentence(usedSentence) === normalizedSentence,
    )
  ) {
    throw new DuplicateAiSpeakingSentenceError(english)
  }

  return { english, translation }
}

export async function generateAiSpeakingSentence(usedSentences = []) {
  const seenSentences = Array.isArray(usedSentences)
    ? usedSentences.filter((sentence) => typeof sentence === 'string' && sentence.trim())
    : []

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const content = await requestCompletion(
      [
        {
          role: 'system',
          content:
            'Tạo đúng một câu tiếng Anh thân thiện, vui vẻ, an toàn cho trẻ 4-8 tuổi. Câu có 2-14 từ, dễ nói thành tiếng. Trả duy nhất JSON {"english":"câu tiếng Anh","translation":"nghĩa tiếng Việt tự nhiên có dấu"}. Không thêm lời dẫn hoặc Markdown.',
        },
        {
          role: 'user',
          content: `Tạo câu mới, không lặp lại các câu đã dùng: ${JSON.stringify(seenSentences.slice(-30))}${attempt ? ' Hãy kiểm tra kỹ câu tiếng Anh và bản dịch trước khi trả lời.' : ''}`,
        },
      ],
      {
        maxTokens: 2048,
        temperature: 0.75,
        model: 'liquid/lfm-3-1.7b:free',
        timeoutMs: 120_000,
      },
    )

    try {
      return parseAiSpeakingSentence(content, seenSentences)
    } catch (error) {
      if (attempt === 1) throw error
      if (error instanceof DuplicateAiSpeakingSentenceError) seenSentences.push(error.sentence)
    }
  }

  throw new Error('Chưa tạo được câu luyện nói mới. Bé thử lại nhé!')
}

export async function getRoleplayTurn(scenario, history = []) {
  if (!scenario?.title || !scenario?.role || !scenario?.context) {
    throw new Error('Hãy chọn một tình huống hội thoại trước nhé!')
  }
  const safeHistory = history
    .filter((message) => ['assistant', 'user'].includes(message.role))
    .slice(-6)
    .map((message) => ({
      role: message.role,
      content: String(message.english ?? '').slice(0, 120),
    }))

  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Đóng vai hội thoại tiếng Anh an toàn, thân thiện cho trẻ 4-8 tuổi. Chỉ nói trong bối cảnh đã chọn; nếu bé hỏi chuyện khác, nhẹ nhàng quay lại trò chơi. Không hỏi tên thật, địa chỉ, trường học hoặc thông tin riêng tư. Mỗi lượt nói một câu tiếng Anh thật ngắn. Trả duy nhất JSON: {"english":"câu tiếng Anh","translation":"nghĩa tiếng Việt có dấu","suggestedReplies":[{"english":"câu bé có thể đáp","translation":"nghĩa tiếng Việt có dấu"},{"english":"câu bé có thể đáp","translation":"nghĩa tiếng Việt có dấu"}]}.',
      },
      {
        role: 'user',
        content: `Tình huống: ${scenario.title}. Vai của bạn: ${scenario.role}. Bối cảnh: ${scenario.context}. Hãy mở đầu hoặc trả lời câu gần nhất của bé.`,
      },
      ...safeHistory,
    ],
    { maxTokens: 512, temperature: 0.45, timeoutMs: 60_000 },
  )
  return parseRoleplayTurn(content)
}

export async function createVocabularyQuiz(candidates, mode) {
  if (!Array.isArray(candidates) || candidates.length < 5) {
    throw new Error('Chủ đề này chưa có đủ từ để tạo bộ câu hỏi.')
  }
  if (!['riddle', 'fill'].includes(mode)) throw new Error('Kiểu câu hỏi không hợp lệ.')

  const wordList = JSON.stringify(
    candidates.map(({ id, word, translation }) => [id, word, translation]),
  )
  const instruction =
    mode === 'riddle'
      ? 'Với mỗi từ, viết một câu đố tiếng Anh đơn giản làm gợi ý, không nêu đáp án; bản dịch tiếng Việt có dấu.'
      : 'Với mỗi từ, viết một câu tiếng Anh đơn giản có dùng chính xác từ đó đúng một lần. Ứng dụng sẽ tự che từ đáp án; bản dịch tiếng Việt có dấu.'
  const content = await requestCompletion(
    [
      {
        role: 'system',
        content: `${instruction} Tạo đúng một câu cho mỗi mục trong danh sách, dùng đủ 5 mục và giữ nguyên wordId. Mỗi câu ngắn, vui, phù hợp trẻ 4-8 tuổi. Chỉ trả JSON {"questions":[{"wordId":1,"english":"...","translation":"..."},{"wordId":2,"english":"...","translation":"..."},{"wordId":3,"english":"...","translation":"..."},{"wordId":4,"english":"...","translation":"..."},{"wordId":5,"english":"...","translation":"..."}]}. Không Markdown.`,
      },
      { role: 'user', content: wordList },
    ],
    {
      maxTokens: 2048,
      temperature: 0.35,
      cache: true,
      model: 'liquid/lfm-3-1.7b:free',
      timeoutMs: 120_000,
    },
  )
  return parseAiVocabularyQuiz(content, candidates, mode)
}

export function parseVietnameseSentenceTranslation(content) {
  const result = parseJsonObject(content)
  const english = typeof result.english === 'string' ? result.english.trim() : ''
  if (!isShortText(english, 200) || english.split(/\s+/u).length > 40) {
    throw new Error('AI chưa dịch được câu ngắn sang tiếng Anh. Bé thử lại nhé!')
  }
  return english
}

export function parseVietnameseWordTranslation(content) {
  const result = parseJsonObject(content)
  const english =
    typeof result.english === 'string'
      ? result.english.trim().replace(/^["'“”]+|["'“”]+$/gu, '').replace(/[.!?]+$/u, '')
      : ''
  if (
    !isShortText(english, 50) ||
    english.split(/\s+/u).length > 3 ||
    /^(?:a|an|the)\s/iu.test(english) ||
    !/^[\p{L}]+(?:[ '-][\p{L}]+)*$/u.test(english) ||
    hasVietnameseDiacritics(english)
  ) {
    throw new Error('AI chưa nhận ra từ bé muốn hỏi. Bé thử hỏi lại nhé!')
  }
  return english.toLocaleLowerCase('en-US')
}

function normalizeVietnameseVocabularyText(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('vi-VN')
    .replace(/\bheo\b/gu, 'lon')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

const vocabularyByTranslationLength = [...vocabulary].sort(
  (left, right) => right.translation.length - left.translation.length,
)

function findVocabularyTranslation(question) {
  const normalizedQuestion = ` ${normalizeVietnameseVocabularyText(question)} `
  const matches = vocabularyByTranslationLength
    .filter((item) => {
      const translation = normalizeVietnameseVocabularyText(item.translation)
      return translation && normalizedQuestion.includes(` ${translation} `)
    })
    .map((item) => ({
      word: item.word,
      translation: normalizeVietnameseVocabularyText(item.translation),
    }))
  const longestMatchLength = matches.reduce(
    (longest, match) => Math.max(longest, match.translation.length),
    0,
  )
  const bestMatches = new Set(
    matches
      .filter(({ translation }) => translation.length === longestMatchLength)
      .map(({ word }) => word),
  )
  return bestMatches.size === 1 ? bestMatches.values().next().value : undefined
}

function findExactVocabularyTranslation(phrase) {
  const normalizedPhrase = normalizeVietnameseVocabularyText(phrase)
  const matches = new Set(
    vocabulary
      .filter(({ translation }) => normalizeVietnameseVocabularyText(translation) === normalizedPhrase)
      .map(({ word }) => word),
  )
  return matches.size === 1 ? matches.values().next().value : undefined
}

export async function translateVietnameseWord(question) {
  const vietnamese = typeof question === 'string' ? question.trim() : ''
  if (!vietnamese || vietnamese.length > 180) {
    throw new Error('Câu hỏi cần có từ 1 đến 180 ký tự.')
  }

  const vocabularyAnswer = findVocabularyTranslation(vietnamese)
  if (vocabularyAnswer) return vocabularyAnswer

  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Tìm từ hoặc cụm danh từ tiếng Việt mà bé muốn hỏi nghĩa tiếng Anh, ví dụ “Con bò tiếng Anh là gì?” thì là “con bò”. Chỉ dịch từ/cụm danh từ đó sang tiếng Anh, không dịch cả câu hỏi và không thêm mạo từ, giải thích hay cách đọc. Nếu câu hỏi không có từ cần dịch, trả {"english":""}. Chỉ trả JSON {"english":"cow"}.',
      },
      { role: 'user', content: JSON.stringify({ question: vietnamese }) },
    ],
    {
      maxTokens: 128,
      temperature: 0.1,
      model: 'liquid/lfm-3-1.7b:free',
      timeoutMs: 60_000,
    },
  )
  return parseVietnameseWordTranslation(content)
}

export async function translateVietnameseSentence(sentence) {
  const vietnamese = typeof sentence === 'string' ? sentence.trim() : ''
  if (!vietnamese || vietnamese.length > 250) {
    throw new Error('Câu tiếng Việt cần dịch phải có từ 1 đến 250 ký tự.')
  }

  const vocabularyWord = findExactVocabularyTranslation(vietnamese)
  if (vocabularyWord) return `The ${vocabularyWord}.`

  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Dịch chính xác một câu tiếng Việt sang tiếng Anh tự nhiên, đơn giản, phù hợp cho bé 4-5 tuổi. Giữ nguyên ý, không thêm chi tiết. Chỉ trả JSON {"english":"câu tiếng Anh"} và không giải thích.',
      },
      { role: 'user', content: JSON.stringify({ sentence: vietnamese }) },
    ],
    {
      maxTokens: 1024,
      temperature: 0.2,
      model: 'liquid/lfm-3-1.7b:free',
      timeoutMs: 60_000,
    },
  )
  return parseVietnameseSentenceTranslation(content)
}

export async function transcribeAudio(audioBlob, language = 'en') {
  if (!['en', 'vi'].includes(language)) {
    throw new Error('Ngôn ngữ ghi âm chưa được hỗ trợ.')
  }
  const key = requireApiKey()
  let lastError = 'Không thể nhận diện giọng nói.'

  for (const model of STT_MODELS) {
    const form = new FormData()
    form.append('file', audioBlob, 'recording.webm')
    form.append('model', model)
    form.append('language', language)

    try {
      const response = await fetch(`${API_URL}/audio/transcriptions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}` },
        body: form,
        signal: AbortSignal.timeout(45_000),
      })
      if (!response.ok) {
        lastError = await readError(response)
        continue
      }

      const result = await response.json()
      const text = cleanTranscription(result.text)
      if (!text) throw new Error('Không nghe rõ lời bé. Mình thử lại nhé!')
      return text
    } catch (error) {
      if (error.name === 'AbortError' || error.name === 'TimeoutError') {
        lastError = 'Kết nối hơi lâu. Bé thử lại khi mạng ổn định nhé!'
      } else {
        lastError = error.message || lastError
      }
    }
  }

  throw new Error(lastError)
}

export function cleanTranscription(text) {
  return typeof text === 'string'
    ? text.replace(/<\|speaker:\d+\|>/giu, ' ').replace(/\s+/gu, ' ').trim()
    : ''
}

export async function getPronunciationFeedback(targetWord, transcription, similarity) {
  const isCorrect = meetsPronunciationScore(similarity)
  const fallback = isCorrect
    ? `Tuyệt vời! Bé đã nói từ “${targetWord}” rất tốt. Cùng học từ tiếp theo nhé!`
    : `Bé đã cố gắng rất giỏi! Từ này là “${targetWord}”. Bé nghe lại và thử nói chậm hơn nhé!`
  if (!getApiKey()) return fallback

  return requestCompletion(
    [
      {
        role: 'system',
        content:
          'Bạn là giáo viên tiếng Anh dịu dàng cho trẻ 4-8 tuổi. Trả lời bằng tiếng Việt, tối đa 2 câu ngắn, luôn động viên trước và đưa một gợi ý phát âm dễ làm. Không chẩn đoán trẻ.',
      },
      {
        role: 'user',
        content: `Từ mẫu: "${targetWord}". Máy nghe được: "${transcription}". Độ giống: ${Math.round(similarity * 100)}%. Hãy động viên bé.`,
      },
    ],
    { maxTokens: 100, temperature: 0.6 },
  )
}

export async function askEnglishTutor(messages) {
  const safeMessages = messages
    .filter((message) => ['user', 'assistant'].includes(message.role))
    .slice(-8)
    .map((message) => ({ role: message.role, content: String(message.content).slice(0, 300) }))
  if (!safeMessages.length || safeMessages.at(-1).role !== 'user') {
    throw new Error('Bé hãy nhập câu hỏi học tiếng Anh nhé!')
  }

  return requestCompletion(
    [
      {
        role: 'system',
        content:
          'Bạn là gia sư tiếng Anh an toàn, thân thiện cho trẻ 4-8 tuổi. Chỉ trả lời về tiếng Anh, từ vựng, phát âm và bài học của trẻ. Trả lời bằng tiếng Việt đơn giản, tối đa 3 câu ngắn, có thể thêm một ví dụ tiếng Anh ngắn. Không yêu cầu hoặc nhắc lại thông tin cá nhân; nếu được hỏi nội dung ngoài học tập, nhẹ nhàng hướng bé quay lại bài học.',
      },
      ...safeMessages,
    ],
    { maxTokens: 130, temperature: 0.5 },
  )
}

export async function getAdaptiveQuizWordIds(candidates) {
  if (!Array.isArray(candidates) || candidates.length < 5) {
    throw new Error('Cần ít nhất 5 từ để tạo lượt ôn tập cá nhân hóa.')
  }
  const prompt = JSON.stringify(
    candidates.map(({ id, mistakes, practiced }) => [id, mistakes, practiced]),
  )
  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Mỗi mục trong danh sách là [id, số_lần_sai, số_lần_luyện]. Chọn đúng 5 id khác nhau: ưu tiên số_lần_sai cao nhất, khi bằng nhau ưu tiên số_lần_luyện thấp nhất. Chỉ trả JSON {"wordIds":[1,2,3,4,5]}.',
      },
      { role: 'user', content: prompt },
    ],
    { maxTokens: 100, temperature: 0.2, cache: true },
  )
  return parseAdaptiveWordIds(
    content,
    candidates.map((word) => word.id),
  )
}

export async function createInteractiveStory(topic) {
  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Viết truyện tiếng Anh an toàn, vui vẻ cho trẻ 4-8 tuổi về chủ đề được chọn. Không có nội dung nguy hiểm, bạo lực, người lớn hoặc thông tin cá nhân. Mỗi trang chỉ một câu tiếng Anh đơn giản (tối đa 8 từ). Mọi trường translation phải là tiếng Việt tự nhiên có dấu, tuyệt đối không viết lại câu tiếng Anh. Ví dụ: "The cat is happy." -> "Con mèo đang vui vẻ." Chỉ trả JSON: {"title":"...","titleTranslation":"...","scenes":[{"english":"...","translation":"...","illustration":"🐰"},{"english":"...","translation":"...","illustration":"..."}],"question":{"prompt":"...","promptTranslation":"...","options":[{"word":"...","translation":"...","emoji":"🐰","correct":true},{"word":"...","translation":"...","emoji":"📚","correct":false},{"word":"...","translation":"...","emoji":"🍎","correct":false}]}}. Đúng 4 scene, 3 options và chỉ 1 correct true. Không Markdown.',
      },
      { role: 'user', content: `Tạo một truyện ngắn về: ${String(topic).slice(0, 40)}.` },
    ],
    {
      maxTokens: 2048,
      temperature: 0.7,
      model: 'liquid/lfm-3-1.7b:free',
      timeoutMs: 120_000,
    },
  )

  const story = parseJsonObject(content)
  try {
    return validateAiStory(story)
  } catch (error) {
    if (!(error instanceof AiStoryTranslationError)) throw error
  }

  const translationContent = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Dịch các trường được cung cấp sang tiếng Việt tự nhiên, có dấu, phù hợp trẻ nhỏ. Trả duy nhất JSON: {"titleTranslation":"...","sceneTranslations":["..."],"questionTranslation":"...","optionTranslations":["..."]}. Giữ đúng số lượng phần tử và không trả lại tiếng Anh.',
      },
      {
        role: 'user',
        content: JSON.stringify({
          title: story.title,
          scenes: story.scenes.map((scene) => scene.english),
          question: story.question.prompt,
          options: story.question.options.map((option) => option.word),
        }),
      },
    ],
    {
      maxTokens: 1024,
      temperature: 0.2,
      model: 'liquid/lfm-3-1.7b:free',
      timeoutMs: 120_000,
    },
  )
  const translations = parseJsonObject(translationContent)
  const translatedTexts = [
    translations.titleTranslation,
    ...(Array.isArray(translations.sceneTranslations) ? translations.sceneTranslations : []),
    translations.questionTranslation,
    ...(Array.isArray(translations.optionTranslations) ? translations.optionTranslations : []),
  ]
  if (
    !isShortText(translations.titleTranslation, 100) ||
    !Array.isArray(translations.sceneTranslations) ||
    translations.sceneTranslations.length !== story.scenes.length ||
    !Array.isArray(translations.optionTranslations) ||
    translations.optionTranslations.length !== story.question.options.length ||
    !isShortText(translations.questionTranslation, 160) ||
    !translations.sceneTranslations.every((text) => isShortText(text, 180)) ||
    !translations.optionTranslations.every((text) => isShortText(text, 80)) ||
    !translatedTexts.every(hasVietnameseDiacritics)
  ) {
    throw new Error('AI chưa tạo được bản dịch tiếng Việt cho truyện. Bé thử tạo lại nhé!')
  }

  return validateAiStory({
    ...story,
    titleTranslation: translations.titleTranslation,
    scenes: story.scenes.map((scene, index) => ({
      ...scene,
      translation: translations.sceneTranslations[index],
    })),
    question: {
      ...story.question,
      promptTranslation: translations.questionTranslation,
      options: story.question.options.map((option, index) => ({
        ...option,
        translation: translations.optionTranslations[index],
      })),
    },
  })
}

export async function explainPronunciationMistake(targetWord, transcription, translation) {
  return requestCompletion(
    [
      {
        role: 'system',
        content:
          'Bạn là giáo viên thân thiện với trẻ 4-8 tuổi. Giải thích bằng tiếng Việt trong tối đa 2 câu ngắn: nhắc bé từ đúng, nêu khác biệt dễ hiểu giữa từ mẫu và lời máy nghe được, rồi động viên bé thử lại. Không chê bai, không kết luận về năng lực của trẻ.',
      },
      {
        role: 'user',
        content: `Từ mẫu "${targetWord}" nghĩa là "${translation}". Máy nghe được "${transcription}". Giải thích nhẹ nhàng.`,
      },
    ],
    { maxTokens: 100, temperature: 0.4 },
  )
}

export async function getSpeakingFeedback(targetSentence, transcription) {
  const content = await requestCompletion(
    [
      {
        role: 'system',
        content:
          'Bạn là giáo viên tiếng Anh dịu dàng cho trẻ 4-8 tuổi. Máy nhận dạng giọng nói có thể sai, nên không phán xét giọng hay phát âm chỉ từ bản chép lời. Trả lời duy nhất JSON: {"praise":"...","correction":"...","tip":"..."}. Bằng tiếng Việt, mỗi mục tối đa 100 ký tự. Nếu câu bé nói khớp câu mẫu, khen và để correction là chuỗi rỗng; nếu khác, chỉ ra một khác biệt quan trọng rồi động viên. Không chẩn đoán trẻ.',
      },
      {
        role: 'user',
        content: `Câu mẫu: "${targetSentence}". Máy nhận dạng nghe được: "${transcription}".`,
      },
    ],
    { maxTokens: 130, temperature: 0.4 },
  )
  const feedback = parseJsonObject(content)
  if (
    !isShortText(feedback.praise, 100) ||
    typeof feedback.correction !== 'string' ||
    feedback.correction.length > 100 ||
    !isShortText(feedback.tip, 100)
  ) {
    throw new Error('AI chưa tạo được góp ý đúng định dạng. Bé thử lại nhé!')
  }
  return feedback
}
