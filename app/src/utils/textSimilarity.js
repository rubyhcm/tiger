export function calculateLevenshteinDistance(first, second) {
  const left = normalize(first)
  const right = normalize(second)
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index)

  for (let row = 1; row <= left.length; row += 1) {
    let diagonal = previous[0]
    previous[0] = row

    for (let column = 1; column <= right.length; column += 1) {
      const above = previous[column]
      previous[column] = Math.min(
        previous[column] + 1,
        previous[column - 1] + 1,
        diagonal + (left[row - 1] === right[column - 1] ? 0 : 1),
      )
      diagonal = above
    }
  }

  return previous[right.length]
}

export function getSimilarityScore(first, second) {
  const left = normalize(first)
  const right = normalize(second)
  const longest = Math.max(left.length, right.length)
  if (longest === 0) return 1
  return 1 - calculateLevenshteinDistance(left, right) / longest
}

export function isPronunciationCorrect(transcription, target, passingScore = 8) {
  return meetsPronunciationScore(getSimilarityScore(transcription, target), passingScore)
}

export function formatScoreOnTen(similarity) {
  const clampedSimilarity = Math.max(0, Math.min(1, similarity))
  return Number((10 * clampedSimilarity ** 0.55).toFixed(1))
}

export function meetsPronunciationScore(similarity, passingScore = 8) {
  return formatScoreOnTen(similarity) >= passingScore
}

function normalize(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu, '')
}
