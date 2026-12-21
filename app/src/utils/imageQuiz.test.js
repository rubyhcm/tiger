import test from 'node:test'
import assert from 'node:assert/strict'
import { vocabulary } from '../data/vocabulary.js'
import { createImageQuizQuestion } from './imageQuiz.js'

test('image quiz creates four choices with distinct illustrations and the correct answer', () => {
  const firstQuestion = createImageQuizQuestion(vocabulary, undefined, () => 0)
  const secondQuestion = createImageQuizQuestion(
    vocabulary,
    firstQuestion.target.id,
    () => 0,
  )

  assert.equal(firstQuestion.choices.length, 4)
  assert.equal(new Set(firstQuestion.choices.map((word) => word.emoji)).size, 4)
  assert.equal(
    firstQuestion.choices.filter((word) => word.id === firstQuestion.target.id).length,
    1,
  )
  assert.notEqual(secondQuestion.target.id, firstQuestion.target.id)
})

test('image quiz rejects a vocabulary set without four distinct illustrations', () => {
  const words = Array.from({ length: 4 }, (_, id) => ({ id, emoji: '🍎' }))

  assert.throws(() => createImageQuizQuestion(words), /four distinct illustrations/)
})
