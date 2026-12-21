<script setup>
import { onBeforeUnmount, ref } from 'vue'

const emit = defineEmits(['recorded', 'error'])
const isRecording = ref(false)
const recordingError = ref('')
const previewUrl = ref('')
let recorder
let stream
let chunks = []
let timer
const seconds = ref(0)

async function startRecording() {
  recordingError.value = ''
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    recordingError.value = 'Trình duyệt này chưa hỗ trợ ghi âm. Bé thử dùng Chrome hoặc Safari mới nhé!'
    return
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    recorder = new MediaRecorder(stream)
    chunks = []
    seconds.value = 0
    recorder.addEventListener('dataavailable', (event) => {
      if (event.data.size) chunks.push(event.data)
    })
    recorder.addEventListener('stop', () => {
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' })
      if (!blob.size) {
        emit('error', 'Mình chưa thu được âm thanh. Bé thử nói gần micro hơn nhé!')
        return
      }
      if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
      previewUrl.value = URL.createObjectURL(blob)
      emit('recorded', blob)
    }, { once: true })
    recorder.start()
    isRecording.value = true
    timer = window.setInterval(() => {
      seconds.value += 1
      if (seconds.value >= 10) stopRecording()
    }, 1000)
  } catch (error) {
    recordingError.value =
      error.name === 'NotAllowedError'
        ? 'Micro chưa được cho phép. Người lớn giúp bé bật quyền dùng micro nhé!'
        : 'Chưa mở được micro. Bé thử lại nhé!'
  }
}

function stopRecording() {
  if (timer) window.clearInterval(timer)
  timer = undefined
  if (recorder?.state === 'recording') recorder.stop()
  isRecording.value = false
  stream?.getTracks().forEach((track) => track.stop())
  stream = undefined
}

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
  if (recorder?.state === 'recording') recorder.stop()
  stream?.getTracks().forEach((track) => track.stop())
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
})
</script>

<template>
  <section class="recorder">
    <button
      class="record-button"
      :class="{ 'record-button-active': isRecording }"
      type="button"
      :aria-pressed="isRecording"
      @click="isRecording ? stopRecording() : startRecording()"
    >
      <span>{{ isRecording ? '⏹️' : '🎙️' }}</span>
      <strong>{{ isRecording ? `Đang nghe… ${seconds}s` : 'Bấm để nói' }}</strong>
    </button>
    <p class="helper-text">
      {{ isRecording ? 'Bé nói từ tiếng Anh thật to nhé!' : 'Nói trong tối đa 10 giây' }}
    </p>
    <audio v-if="previewUrl" class="audio-preview" :src="previewUrl" controls aria-label="Nghe lại giọng nói" />
    <p v-if="recordingError" class="message message-error" role="alert">{{ recordingError }}</p>
  </section>
</template>
