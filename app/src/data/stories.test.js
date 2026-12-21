import test from 'node:test'
import assert from 'node:assert/strict'
import { stories } from './stories.js'

test('stories contain illustrated bilingual scenes and one clear answer per question', () => {
  assert.ok(stories.length >= 3)

  for (const story of stories) {
    assert.ok(story.scenes.length >= 4)
    for (const scene of story.scenes) {
      assert.ok(scene.english)
      assert.ok(scene.translation)
      assert.ok(scene.illustration)
    }

    assert.equal(story.question.options.filter((option) => option.correct).length, 1)
    assert.equal(new Set(story.question.options.map((option) => option.id)).size, 3)
    assert.ok(story.question.options.every((option) => option.emoji && option.translation))
  }
})
