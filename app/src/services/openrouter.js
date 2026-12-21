import { meetsPronunciationScore } from '../utils/textSimilarity'

const API_URL = 'https://openrouter.ai/api/v1'
const STT_MODELS = [
  'fish-audio/transcribe-2-pro:free',
  'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
]
const AI_MODEL = 'openrouter/free'

function getApiKey() {
  return import.meta.env.VITE_OPENROUTER_API_KEY?.trim()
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
  const key = getApiKey()
  const isCorrect = meetsPronunciationScore(similarity)
  const fallback = isCorrect
    ? `Tuyệt vời! Bé đã nói từ “${targetWord}” rất tốt. Cùng học từ tiếp theo nhé!`
    : `Bé đã cố gắng rất giỏi! Từ này là “${targetWord}”. Bé nghe lại và thử nói chậm hơn nhé!`
  if (!key) return fallback

  const response = await fetch(`${API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      temperature: 0.6,
      max_tokens: 100,
      messages: [
        {
          role: 'system',
          content:
            'Bạn là giáo viên tiếng Anh dịu dàng cho trẻ 4-5 tuổi. Trả lời bằng tiếng Việt, tối đa 2 câu ngắn, luôn động viên trước và đưa một gợi ý phát âm dễ làm. Không chẩn đoán trẻ.',
        },
        {
          role: 'user',
          content: `Từ mẫu: "${targetWord}". Bé nói được: "${transcription}". Độ giống: ${Math.round(similarity * 100)}%. Hãy động viên bé.`,
        },
      ],
    }),
    signal: AbortSignal.timeout(20_000),
  })

  if (!response.ok) throw new Error(await readError(response))
  const result = await response.json()
  const feedback = result.choices?.[0]?.message?.content?.trim()
  return feedback || fallback
}
