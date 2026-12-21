import test from 'node:test'
import assert from 'node:assert/strict'
import { vocabulary, vocabularyCategories } from './vocabulary.js'

test('vocabulary contains at least 700 unique, grouped entries', () => {
  assert.ok(vocabulary.length >= 700)
  assert.equal(new Set(vocabulary.map((item) => item.id)).size, vocabulary.length)
  assert.equal(new Set(vocabulary.map((item) => item.word.toLowerCase())).size, vocabulary.length)
  assert.ok(vocabularyCategories.length >= 10)

  for (const item of vocabulary) {
    assert.ok(item.word)
    assert.ok(item.translation)
    assert.ok(item.emoji)
    assert.ok(vocabularyCategories.includes(item.category))
  }
})

test('legacy vocabulary IDs remain stable for saved progress', () => {
  const ids = new Set(vocabulary.map(({ id }) => id))

  for (let id = 1; id <= 20; id += 1) {
    assert.ok(ids.has(id), `missing legacy vocabulary ID ${id}`)
  }
})

test('illustrations distinguish common words across vocabulary groups', () => {
  const illustrations = new Map(vocabulary.map(({ word, emoji }) => [word, emoji]))
  const expected = new Map([
    ['watermelon', '🍉'],
    ['rabbit', '🐰'],
    ['carrot', '🥕'],
    ['bicycle', '🚲'],
    ['pencil', '✏️'],
    ['doctor', '🩺'],
    ['airplane', '✈️'],
  ])

  for (const [word, emoji] of expected) {
    assert.equal(illustrations.get(word), emoji)
  }
})
