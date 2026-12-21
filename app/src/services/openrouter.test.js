import test from 'node:test'
import assert from 'node:assert/strict'
import {
  parseAdaptiveWordIds,
  parseJsonObject,
  getCompletionRetry,
  normalizeCompletionError,
  readCompletionContent,
  validateAiStory,
} from './openrouter.js'

test('completion parser never treats private reasoning as the user-facing answer', () => {
  const completion = readCompletionContent({
    choices: [
      {
        finish_reason: 'length',
        message: { content: null, reasoning: 'private reasoning must not be shown' },
      },
    ],
    model: 'liquid/lfm-3-1.7b:free',
  })

  assert.equal(completion.content, '')
  assert.equal(completion.finishReason, 'length')
  assert.deepEqual(getCompletionRetry(completion, 512), {
    model: 'liquid/lfm-3-1.7b:free',
    maxTokens: 8192,
    parameters: {},
  })
})

test('truncated responses from other models retry through the free model router', () => {
  const retry = getCompletionRetry(
    { finishReason: 'length', model: 'some-provider/some-model' },
    512,
  )

  assert.deepEqual(retry, {
    model: 'openrouter/free',
    maxTokens: 2048,
    parameters: {},
  })
  assert.equal(getCompletionRetry({ finishReason: 'stop' }, 512), null)
})

test('slow OpenRouter requests become a friendly timeout message', () => {
  const timeout = new Error('signal timed out')
  timeout.name = 'TimeoutError'

  const normalized = normalizeCompletionError(timeout)
  assert.equal(normalized.name, 'OpenRouterTimeoutError')
  assert.match(normalized.message, /đang phản hồi chậm/)
  assert.equal(normalizeCompletionError(new Error('network failed')).message, 'network failed')
})

test('AI JSON parser reads an object even when the model adds a code fence', () => {
  assert.deepEqual(parseJsonObject('```json\n{"wordIds":[1,2]}\n```'), { wordIds: [1, 2] })
})

test('adaptive quiz accepts five unique IDs from the supplied vocabulary only', () => {
  assert.deepEqual(
    parseAdaptiveWordIds('{"wordIds":[5,4,3,2,1]}', [1, 2, 3, 4, 5, 6]),
    [5, 4, 3, 2, 1],
  )
})

test('adaptive quiz rejects duplicate, unknown, and incomplete selections', () => {
  assert.throws(() => parseAdaptiveWordIds('{"wordIds":[1,1,2,3,4]}', [1, 2, 3, 4, 5]))
  assert.throws(() => parseAdaptiveWordIds('{"wordIds":[1,2,3,4,99]}', [1, 2, 3, 4, 5]))
  assert.throws(() => parseAdaptiveWordIds('{"wordIds":[1,2]}', [1, 2, 3, 4, 5]))
})

test('AI story validator requires four bilingual scenes and exactly one correct answer', () => {
  const story = {
    title: 'The Happy Cat',
    titleTranslation: 'Chú mèo vui vẻ',
    scenes: Array.from({ length: 4 }, (_, index) => ({
      english: `The cat sees ${index + 1}.`,
      translation: `Mèo nhìn thấy ${index + 1}.`,
      illustration: '🐱',
    })),
    question: {
      prompt: 'What does the cat see?',
      promptTranslation: 'Mèo nhìn thấy gì?',
      options: [
        { word: 'a ball', translation: 'quả bóng', emoji: '⚽', correct: true },
        { word: 'a book', translation: 'quyển sách', emoji: '📚', correct: false },
        { word: 'a tree', translation: 'cái cây', emoji: '🌳', correct: false },
      ],
    },
  }

  assert.equal(validateAiStory(story), story)
  assert.throws(
    () =>
      validateAiStory({
        ...story,
        scenes: story.scenes.map((scene, index) =>
          index === 0 ? { ...scene, translation: 'The cat is happy.' } : scene,
        ),
      }),
    /chưa tạo đủ bản dịch tiếng Việt/,
  )
  assert.throws(() =>
    validateAiStory({
      ...story,
      question: {
        ...story.question,
        options: story.question.options.map((option) => ({ ...option, correct: true })),
      },
    }),
  )
})
