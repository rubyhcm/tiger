import { meetsPronunciationScore } from '../utils/textSimilarity.js'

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

export async function transcribeAudio(audioBlob) {
  const key = requireApiKey()
  let lastError = 'Không thể nhận diện giọng nói.'

  for (const model of STT_MODELS) {
    const form = new FormData()
    form.append('file', audioBlob, 'recording.webm')
    form.append('model', model)
    form.append('language', 'en')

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
      const text = result.text?.trim()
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
