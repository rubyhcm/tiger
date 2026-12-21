import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatScoreAnnouncement,
  isSpeechSynthesisAvailable,
  speakSequence,
  speakText,
} from './speech.js'

test('speech helper reports unsupported environments', () => {
  assert.equal(isSpeechSynthesisAvailable(), false)
  assert.equal(speakText('Xin chào'), false)
})

test('score announcement speaks only the ten-point score', () => {
  assert.equal(formatScoreAnnouncement(8.5), 'Bé được 8.5 trên 10 điểm.')
})

test('speech helper speaks using a matching language voice', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const previousUtterance = Object.getOwnPropertyDescriptor(globalThis, 'SpeechSynthesisUtterance')
  let spoken
  let cancelled = false

  class Utterance {
    constructor(text) {
      this.text = text
    }
  }

  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: Utterance,
  })
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      speechSynthesis: {
        cancel() {
          cancelled = true
        },
        getVoices: () => [{ lang: 'en-US' }, { lang: 'vi-VN' }],
        speak(utterance) {
          spoken = utterance
        },
      },
    },
  })

  try {
    assert.equal(speakText('Bé làm tốt lắm! 👏🏼🇻🇳1️⃣', { lang: 'vi-VN', rate: 0.9 }), true)
    assert.equal(cancelled, true)
    assert.equal(spoken.text, 'Bé làm tốt lắm!')
    assert.equal(spoken.lang, 'vi-VN')
    assert.equal(spoken.voice.lang, 'vi-VN')
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
    if (previousUtterance) {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', previousUtterance)
    } else {
      delete globalThis.SpeechSynthesisUtterance
    }
  }
})

test('speech sequence queues each phrase with its own language voice', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const previousUtterance = Object.getOwnPropertyDescriptor(globalThis, 'SpeechSynthesisUtterance')
  const spoken = []

  class Utterance {
    constructor(text) {
      this.text = text
    }
  }

  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: Utterance,
  })
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      speechSynthesis: {
        cancel() {},
        getVoices: () => [{ lang: 'en-US' }, { lang: 'vi-VN' }],
        speak(utterance) {
          spoken.push(utterance)
        },
      },
    },
  })

  try {
    assert.equal(
      speakSequence([
        { text: 'Chọn hình có nghĩa là', lang: 'vi-VN' },
        { text: 'sun', lang: 'en-US' },
      ]),
      true,
    )
    assert.deepEqual(
      spoken.map(({ text, lang, voice }) => ({ text, lang, voice: voice.lang })),
      [
        { text: 'Chọn hình có nghĩa là', lang: 'vi-VN', voice: 'vi-VN' },
        { text: 'sun', lang: 'en-US', voice: 'en-US' },
      ],
    )
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
    if (previousUtterance) {
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', previousUtterance)
    } else {
      delete globalThis.SpeechSynthesisUtterance
    }
  }
})
