import { createImageQuizQuestion, shuffleItems } from './imageQuiz.js'

export function createImageMatchingRound(words, previousWordIds = [], random = Math.random) {
  const previousIds = new Set(previousWordIds)
  const unusedWords = words.filter((word) => !previousIds.has(word.id))
  const candidates =
    new Set(unusedWords.map((word) => word.emoji)).size >= 4 ? unusedWords : words
  const pairs = createImageQuizQuestion(candidates, undefined, random).choices

  return {
    pairs,
    words: shuffleItems(pairs, random),
    images: shuffleItems(pairs, random),
  }
}
