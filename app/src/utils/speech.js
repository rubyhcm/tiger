export function isSpeechSynthesisAvailable() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  )
}

export function formatScoreAnnouncement(score) {
  return `Bé được ${score} trên 10 điểm.`
}

function createUtterance(text, { lang = 'vi-VN', rate = 0.9, pitch = 1 } = {}, synthesis) {
  const spokenText = removeEmoji(text)
  if (!spokenText) return null

  const utterance = new SpeechSynthesisUtterance(spokenText)
  utterance.lang = lang
  utterance.rate = rate
  utterance.pitch = pitch
  const language = lang.split('-')[0].toLowerCase()
  const voice = synthesis
    .getVoices()
    .find((candidate) => candidate.lang?.toLowerCase().startsWith(language))
  if (voice) utterance.voice = voice
  return utterance
}

export function speakText(text, options = {}) {
  if (!text || !isSpeechSynthesisAvailable()) return false

  const synthesis = window.speechSynthesis
  const utterance = createUtterance(text, options, synthesis)
  if (!utterance) return false

  synthesis.cancel()
  synthesis.speak(utterance)
  return true
}

export function speakSequence(segments) {
  if (!Array.isArray(segments) || !isSpeechSynthesisAvailable()) return false

  const synthesis = window.speechSynthesis
  const utterances = segments
    .filter((segment) => segment?.text)
    .map(({ text, ...options }) => createUtterance(text, options, synthesis))
    .filter(Boolean)
  if (!utterances.length) return false

  synthesis.cancel()
  utterances.forEach((utterance) => synthesis.speak(utterance))
  return true
}

export function stopSpeaking() {
  if (isSpeechSynthesisAvailable()) window.speechSynthesis.cancel()
}

function removeEmoji(text) {
  return String(text)
    .replace(/(?:[#*0-9]\uFE0F?\u20E3)/gu, ' ')
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0E\uFE0F\u200D\u20E3]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}
