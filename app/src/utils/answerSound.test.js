import test from 'node:test'
import assert from 'node:assert/strict'
import { playAnswerSound } from './answerSound.js'

test('answer sound uses a correct chime and a two-pulse wrong-answer buzzer', async () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const frequencies = []
  const waveforms = []
  const peakGains = []
  let resumeCount = 0

  class AudioContextMock {
    currentTime = 1
    state = 'suspended'
    destination = {}

    async resume() {
      this.state = 'running'
      resumeCount += 1
    }

    createOscillator() {
      const oscillator = {
        frequency: {
          setValueAtTime: (frequency) => frequencies.push(frequency),
        },
        connect() {},
        start() {},
        stop() {},
      }
      Object.defineProperty(oscillator, 'type', {
        set: (type) => waveforms.push(type),
      })
      return oscillator
    }

    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          exponentialRampToValueAtTime: (gain) => peakGains.push(gain),
        },
        connect() {},
      }
    }
  }

  try {
    delete globalThis.window
    assert.equal(await playAnswerSound(true), false)

    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { AudioContext: AudioContextMock },
    })
    assert.equal(await playAnswerSound(true), true)
    assert.equal(await playAnswerSound(false), true)
    assert.deepEqual(frequencies, [659, 880, 185, 165])
    assert.deepEqual(waveforms, ['sine', 'sine', 'sawtooth', 'sawtooth'])
    assert.deepEqual(peakGains.filter((gain) => gain > 0.0001), [0.9, 0.9, 0.9, 0.9])
    assert.equal(resumeCount, 1)
  } finally {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
  }
})
