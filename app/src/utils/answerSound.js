let audioContext

function getAudioContext() {
  if (typeof window === 'undefined') return null

  const AudioContextConstructor = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContextConstructor) return null

  audioContext ??= new AudioContextConstructor()
  return audioContext
}

export async function playAnswerSound(isCorrect) {
  const context = getAudioContext()
  if (!context) return false

  if (context.state === 'suspended') await context.resume()

  const notes = isCorrect
    ? [
        { frequency: 659, delay: 0, duration: 0.2, type: 'sine' },
      { frequency: 880, delay: 0.22, duration: 0.2, type: 'sine' },
      ]
    : [
        { frequency: 185, delay: 0, duration: 0.08, type: 'sawtooth' },
        { frequency: 165, delay: 0.14, duration: 0.08, type: 'sawtooth' },
      ]
  const startTime = context.currentTime

  notes.forEach(({ frequency, delay, duration, type }) => {
    const noteStart = startTime + delay
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, noteStart)
    gain.gain.setValueAtTime(0.0001, noteStart)
    gain.gain.exponentialRampToValueAtTime(0.9, noteStart + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(noteStart)
    oscillator.stop(noteStart + duration + 0.01)
  })

  return true
}
