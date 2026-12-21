import { shuffleItems } from './imageQuiz.js'

export function createSentenceQuestion(sentences, previousSentenceId, random = Math.random) {
  if (!Array.isArray(sentences) || !sentences.length) {
    throw new RangeError('Sentence builder needs at least one sentence')
  }

  const candidates = sentences.filter((sentence) => sentence.id !== previousSentenceId)
  if (!candidates.length) {
    throw new RangeError('Sentence builder needs another sentence')
  }

  const sentence = candidates[Math.floor(random() * candidates.length)]
  const words = sentence.english.trim().split(/\s+/)
  if (words.length < 2) {
    throw new RangeError('Sentence builder needs at least two words per sentence')
  }

  const answerTiles = words.map((text, id) => ({ id, text }))
  const tiles = shuffleItems(answerTiles, random)
  if (tiles.every((tile, index) => tile.id === answerTiles[index].id)) {
    const firstTile = tiles[0]
    tiles[0] = tiles[1]
    tiles[1] = firstTile
  }

  return { sentence, answerTiles, tiles }
}

export function isSentenceOrderCorrect(answerTiles, selectedIds) {
  return (
    answerTiles.length === selectedIds.length &&
    answerTiles.every((tile, index) => tile.id === selectedIds[index])
  )
}
