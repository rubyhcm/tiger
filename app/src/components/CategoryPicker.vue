<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  words: { type: Array, required: true },
  categories: { type: Array, required: true },
  label: { type: String, default: 'Chọn chủ đề' },
})

const emit = defineEmits(['update:modelValue'])
const dialog = ref(null)
const isOpen = ref(false)

const choices = computed(() => {
  const wordsByCategory = new Map()
  for (const word of props.words) {
    const words = wordsByCategory.get(word.category) ?? []
    words.push(word)
    wordsByCategory.set(word.category, words)
  }

  return [
    { value: '', label: 'Tất cả nhóm', icon: '🌈', count: props.words.length },
    ...props.categories.flatMap((name) => {
      const words = wordsByCategory.get(name)
      return words?.length
        ? [{ value: name, label: name, icon: words[0].emoji, count: words.length }]
        : []
    }),
  ]
})

const selectedChoice = computed(
  () => choices.value.find((choice) => choice.value === props.modelValue) ?? choices.value[0],
)

function openPicker() {
  if (!dialog.value || dialog.value.open) return
  dialog.value.showModal()
  isOpen.value = true
}

function closePicker() {
  if (dialog.value?.open) dialog.value.close()
}

function selectCategory(category) {
  emit('update:modelValue', category)
  closePicker()
}
</script>

<template>
  <div class="category-picker">
    <span class="category-picker-label">{{ label }}</span>
    <button
      class="category-picker-trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="openPicker"
    >
      <span class="category-trigger-icon" aria-hidden="true">{{ selectedChoice.icon }}</span>
      <span class="category-trigger-copy">
        <strong>{{ selectedChoice.label }}</strong>
        <small>{{ selectedChoice.count }} từ</small>
      </span>
      <span class="category-trigger-chevron" aria-hidden="true">⌄</span>
    </button>
    <dialog
      ref="dialog"
      class="category-picker-dialog"
      aria-labelledby="category-dialog-title"
      aria-describedby="category-dialog-description"
      @close="isOpen = false"
      @click.self="closePicker"
    >
      <div class="category-dialog-heading">
        <div>
          <p class="eyebrow">BÉ MUỐN KHÁM PHÁ GÌ?</p>
          <h2 id="category-dialog-title">Chọn chủ đề</h2>
        </div>
        <button
          class="category-dialog-close"
          type="button"
          aria-label="Đóng danh sách chủ đề"
          @click="closePicker"
        >×</button>
      </div>
      <p id="category-dialog-description" class="category-dialog-description">
        Chạm vào hình để chọn nhóm từ bé muốn học nhé!
      </p>
      <div class="category-option-grid">
        <button
          v-for="choice in choices"
          :key="choice.value || 'all'"
          class="category-option"
          :class="{ 'category-option-selected': modelValue === choice.value }"
          type="button"
          :aria-pressed="modelValue === choice.value"
          @click="selectCategory(choice.value)"
        >
          <span class="category-option-icon" aria-hidden="true">{{ choice.icon }}</span>
          <span class="category-option-copy">
            <strong>{{ choice.label }}</strong>
            <small>{{ choice.count }} từ</small>
          </span>
          <span v-if="modelValue === choice.value" class="category-option-check" aria-hidden="true">✓</span>
        </button>
      </div>
    </dialog>
  </div>
</template>
