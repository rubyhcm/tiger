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

export function speakText(text, { lang = 'vi-VN', rate = 0.9, pitch = 1 } = {}) {
  if (!text || !isSpeechSynthesisAvailable()) return false

  const synthesis = window.speechSynthesis
  synthesis.cancel()
  const spokenText = removeEmoji(text)
  if (!spokenText) return false

  const utterance = new SpeechSynthesisUtterance(spokenText)
  utterance.lang = lang
  utterance.rate = rate
  utterance.pitch = pitch
  const language = lang.split('-')[0].toLowerCase()
  const voice = synthesis
    .getVoices()
    .find((candidate) => candidate.lang?.toLowerCase().startsWith(language))
  if (voice) utterance.voice = voice
  synthesis.speak(utterance)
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
