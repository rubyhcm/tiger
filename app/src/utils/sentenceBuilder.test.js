import test from 'node:test'
import assert from 'node:assert/strict'
import { sentences } from '../data/sentences.js'
import {
  createSentenceQuestion,
  isSentenceOrderCorrect,
} from './sentenceBuilder.js'

test('sentence builder shuffles unique word tiles while preserving the answer order', () => {
  const question = createSentenceQuestion(sentences, undefined, () => 0)

  assert.notDeepEqual(
    question.tiles.map((tile) => tile.id),
    question.answerTiles.map((tile) => tile.id),
  )
  assert.equal(new Set(question.tiles.map((tile) => tile.id)).size, question.answerTiles.length)
  assert.equal(
    isSentenceOrderCorrect(
      question.answerTiles,
      question.answerTiles.map((tile) => tile.id),
    ),
    true,
  )
  assert.equal(
    isSentenceOrderCorrect(
      question.answerTiles,
      question.tiles.map((tile) => tile.id),
    ),
    false,
  )
})

test('sentence builder chooses a different sentence for the next round', () => {
  const firstQuestion = createSentenceQuestion(sentences, undefined, () => 0)
  const nextQuestion = createSentenceQuestion(sentences, firstQuestion.sentence.id, () => 0)

  assert.notEqual(nextQuestion.sentence.id, firstQuestion.sentence.id)
})

test('sentence builder rejects empty and single-word sentence sets', () => {
  assert.throws(() => createSentenceQuestion([]), /at least one sentence/)
  assert.throws(
    () => createSentenceQuestion([{ id: 'one-word', english: 'Hello' }]),
    /at least two words/,
  )
})
