export function shuffleItems(items, random = Math.random) {
  const shuffledItems = [...items]
  for (let index = shuffledItems.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const item = shuffledItems[index]
    shuffledItems[index] = shuffledItems[swapIndex]
    shuffledItems[swapIndex] = item
  }
  return shuffledItems
}

export function createImageQuizQuestion(words, previousWordId, random = Math.random) {
  if (!Array.isArray(words) || words.length < 4) {
    throw new RangeError('Image quiz needs at least four vocabulary words')
  }

  const candidates = words.filter((word) => word.id !== previousWordId)
  if (!candidates.length) {
    throw new RangeError('Image quiz needs another word for the next question')
  }
  const target = candidates[Math.floor(random() * candidates.length)]
  const distractors = new Map()

  for (const word of shuffleItems(words, random)) {
    if (word.id === target.id || word.emoji === target.emoji || distractors.has(word.emoji)) continue
    distractors.set(word.emoji, word)
    if (distractors.size === 3) break
  }

  if (distractors.size < 3) {
    throw new RangeError('Image quiz needs four distinct illustrations')
  }

  return {
    target,
    choices: shuffleItems([target, ...distractors.values()], random),
  }
}
