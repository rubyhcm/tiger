import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateLevenshteinDistance,
  formatScoreOnTen,
  getSimilarityScore,
  isPronunciationCorrect,
  meetsPronunciationScore,
} from './textSimilarity.js'

test('similarity ignores case, surrounding spaces, and transcript punctuation', () => {
  assert.equal(getSimilarityScore(' Apple. ', 'apple'), 1)
  assert.equal(isPronunciationCorrect('CAT!', 'cat'), true)
})

test('distance and score cover differences and empty input', () => {
  assert.equal(calculateLevenshteinDistance('cat', 'cut'), 1)
  assert.equal(getSimilarityScore('', ''), 1)
  assert.equal(getSimilarityScore('', 'dog'), 0)
  assert.equal(isPronunciationCorrect('dog', 'cat'), false)
})

test('pronunciation scores are formatted on a ten-point scale', () => {
  assert.equal(formatScoreOnTen(getSimilarityScore('cat', 'cat')), 10)
  assert.equal(formatScoreOnTen(0.85), 9.1)
  assert.equal(formatScoreOnTen(2 / 3), 8)
  assert.equal(formatScoreOnTen(0.5), 6.8)
  assert.equal(formatScoreOnTen(getSimilarityScore('no no', 'cat')), 0)
  assert.equal(meetsPronunciationScore(2 / 3), true)
  assert.equal(meetsPronunciationScore(0.5), false)
  assert.equal(isPronunciationCorrect('cut', 'cat'), true)
})
