import test from 'node:test'
import assert from 'node:assert/strict'
import { vocabulary } from '../data/vocabulary.js'
import { createImageMatchingRound } from './imageMatching.js'

test('image matching creates four distinct word and illustration pairs', () => {
  const firstRound = createImageMatchingRound(vocabulary, [], () => 0)
  const secondRound = createImageMatchingRound(
    vocabulary,
    firstRound.pairs.map((word) => word.id),
    () => 0,
  )

  assert.equal(firstRound.words.length, 4)
  assert.equal(firstRound.images.length, 4)
  assert.equal(new Set(firstRound.pairs.map((word) => word.id)).size, 4)
  assert.equal(new Set(firstRound.pairs.map((word) => word.emoji)).size, 4)
  assert.deepEqual(
    new Set(firstRound.words.map((word) => word.id)),
    new Set(firstRound.pairs.map((word) => word.id)),
  )
  assert.deepEqual(
    new Set(firstRound.images.map((word) => word.id)),
    new Set(firstRound.pairs.map((word) => word.id)),
  )
  assert.equal(
    secondRound.pairs.some((word) => firstRound.pairs.some((previous) => previous.id === word.id)),
    false,
  )
})
