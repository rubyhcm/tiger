import test from 'node:test'
import assert from 'node:assert/strict'
import {
  parseAdaptiveWordIds,
  parseJsonObject,
  getCompletionRetry,
  parseAiVocabularyQuiz,
  parseAiSpeakingSentence,
  parseVietnameseSentenceTranslation,
  parseVietnameseWordTranslation,
  translateVietnameseWord,
  translateVietnameseSentence,
  cleanTranscription,
  normalizeCompletionError,
  parseRoleplayTurn,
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
  assert.deepEqual(
    getCompletionRetry(
      { finishReason: 'length', model: 'liquid/lfm-3-1.7b:free' },
      2048,
    ),
    { model: 'liquid/lfm-3-1.7b:free', maxTokens: 8192, parameters: {} },
  )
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

test('AI vocabulary quiz accepts five unique supplied words with Vietnamese clues', () => {
  const candidates = [
    { id: 1, word: 'cat', translation: 'con mèo' },
    { id: 2, word: 'dog', translation: 'con chó' },
    { id: 3, word: 'bird', translation: 'con chim' },
    { id: 4, word: 'fish', translation: 'con cá' },
    { id: 5, word: 'rabbit', translation: 'con thỏ' },
  ]
  const content = JSON.stringify({
    questions: candidates.map((word) => ({
      wordId: word.id,
      english: 'I see a ____ near the tall tree.',
      translation: 'Tôi nhìn thấy một con vật ở ngoài trời.',
    })),
  })

  const quiz = parseAiVocabularyQuiz(content, candidates, 'fill')
  assert.equal(quiz.length, 5)
  assert.equal(quiz[0].target.word, 'cat')
})

test('AI fill quiz converts the target word in a model sentence into a blank', () => {
  const candidates = [
    { id: 1, word: 'cat', translation: 'con mèo' },
    { id: 2, word: 'dog', translation: 'con chó' },
    { id: 3, word: 'bird', translation: 'con chim' },
    { id: 4, word: 'fish', translation: 'con cá' },
    { id: 5, word: 'rabbit', translation: 'con thỏ' },
  ]
  const content = JSON.stringify({
    questions: candidates.map((word) => ({
      wordId: word.id,
      english: `I see a ${word.word} near the tree.`,
      translation: 'Tôi nhìn thấy một con vật gần cái cây.',
    })),
  })

  const quiz = parseAiVocabularyQuiz(content, candidates, 'fill')
  assert.equal(quiz[0].english, 'I see a ____ near the tree.')
})

test('AI vocabulary quiz rejects leaked answers, duplicate IDs, and missing translations', () => {
  const candidates = [
    { id: 1, word: 'cat', translation: 'con mèo' },
    { id: 2, word: 'dog', translation: 'con chó' },
    { id: 3, word: 'bird', translation: 'con chim' },
    { id: 4, word: 'fish', translation: 'con cá' },
    { id: 5, word: 'rabbit', translation: 'con thỏ' },
  ]
  const questions = candidates.map(({ id }) => ({
    wordId: id,
    english: 'I see a ____ outside.',
    translation: 'Tôi nhìn thấy một con vật ở ngoài trời.',
  }))

  assert.throws(
    () =>
      parseAiVocabularyQuiz(
        JSON.stringify({ questions: [{ ...questions[0], english: 'I see a ____ (cat) outside.' }, ...questions.slice(1)] }),
        candidates,
        'fill',
      ),
    /chưa đúng định dạng/,
  )
  assert.throws(
    () =>
      parseAiVocabularyQuiz(
        JSON.stringify({ questions: [{ ...questions[0], english: 'The ball is blue.' }, ...questions.slice(1)] }),
        candidates,
        'fill',
      ),
    /Câu điền từ AI chưa đúng định dạng/,
  )
  assert.throws(
    () => parseAiVocabularyQuiz(JSON.stringify({ questions: [questions[0], ...questions.slice(0, 4)] }), candidates, 'fill'),
  )
  assert.throws(
    () =>
      parseAiVocabularyQuiz(
        JSON.stringify({ questions: questions.map((question, index) => index ? question : { ...question, translation: 'I see an animal.' }) }),
        candidates,
        'fill',
      ),
  )
})

test('roleplay parser requires short bilingual lines and two suggested replies', () => {
  const turn = {
    english: 'What would you like?',
    translation: 'Bé muốn uống gì?',
    suggestedReplies: [
      { english: 'I want some juice, please.', translation: 'Làm ơn cho cháu nước ép.' },
      { english: 'I want some milk, please.', translation: 'Làm ơn cho cháu sữa.' },
    ],
  }
  assert.deepEqual(parseRoleplayTurn(JSON.stringify(turn)), turn)
  assert.throws(() => parseRoleplayTurn(JSON.stringify({ ...turn, translation: 'What would you like?' })))
  assert.throws(() => parseRoleplayTurn(JSON.stringify({ ...turn, suggestedReplies: turn.suggestedReplies.slice(0, 1) })))
})

test('AI speaking sentence parser accepts a short bilingual sentence and rejects repeats', () => {
  const response = JSON.stringify({
    english: 'The cat is happy!',
    translation: 'Con mèo đang vui vẻ.',
  })

  assert.deepEqual(parseAiSpeakingSentence(response), {
    english: 'The cat is happy!',
    translation: 'Con mèo đang vui vẻ.',
  })
  assert.throws(
    () => parseAiSpeakingSentence(response, ['The cat is happy.']),
    /đã dùng/,
  )
})

test('Vietnamese sentence translation parser accepts a short English sentence', () => {
  assert.equal(
    parseVietnameseSentenceTranslation('{"english":"I want an apple."}'),
    'I want an apple.',
  )
  assert.throws(() => parseVietnameseSentenceTranslation('{"english":""}'))
})

test('Vietnamese word translation parser returns a short English word or phrase', () => {
  assert.equal(parseVietnameseWordTranslation('{"english":"cow"}'), 'cow')
  assert.equal(parseVietnameseWordTranslation('{"english":"Book."}'), 'book')
  assert.equal(parseVietnameseWordTranslation('{"english":"school bus"}'), 'school bus')
  assert.throws(() => parseVietnameseWordTranslation('{"english":"Con bò là cow"}'))
  assert.throws(() => parseVietnameseWordTranslation('{"english":"a very large cow"}'))
})

test('known vocabulary and common Vietnamese synonyms are translated without model ambiguity', async () => {
  assert.equal(await translateVietnameseWord('Con heo tiếng Anh là gì?'), 'pig')
  assert.equal(await translateVietnameseWord('Con bò tiếng Anh là gì?'), 'cow')
  assert.equal(await translateVietnameseWord('Quyển sách tiếng Anh là gì?'), 'book')
})

test('a Vietnamese vocabulary noun phrase is translated directly without model guessing', async () => {
  assert.equal(await translateVietnameseSentence('Con cáo.'), 'The fox.')
  assert.equal(await translateVietnameseSentence('Con heo'), 'The pig.')
})

test('transcription removes speaker markers from the recognized question', () => {
  assert.equal(
    cleanTranscription('<|speaker:0|> Con heo tiếng Anh là gì?'),
    'Con heo tiếng Anh là gì?',
  )
  assert.equal(cleanTranscription(null), '')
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
