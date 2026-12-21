import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateLevenshteinDistance,
  getSimilarityScore,
  isPronunciationCorrect,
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
