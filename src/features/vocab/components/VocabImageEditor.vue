<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref, useId } from 'vue'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import { vocabApi } from '../api/vocab.api'
import type { Vocab } from '../types'
import VocabImagePreview from './VocabImagePreview.vue'

const props = defineProps<{ vocab: Vocab }>()
const emit = defineEmits<{ updated: [hasImage: boolean]; forbidden: [] }>()
const fieldId = useId()
const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File>()
const image = useRequest()
const feedback = ref('')
const revision = ref(0)
const maxBytes = 5 * 1024 * 1024

function selectFile(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0]
  feedback.value = ''
  image.error = file && (file.size === 0 || file.size > maxBytes) ? 'Chọn ảnh có dung lượng từ 1 byte đến 5 MB.' : ''
  selectedFile.value = image.error ? undefined : file
}

async function changeImage(file: File | null): Promise<void> {
  if (image.loading) return
  feedback.value = ''
  await image.run((signal) => file ? vocabApi.uploadImage(props.vocab.id, file, signal) : vocabApi.removeImage(props.vocab.id, signal), () => {
    feedback.value = file ? tr('Đã lưu ảnh minh họa.') : tr('Đã gỡ ảnh minh họa.')
    selectedFile.value = undefined
    if (fileInput.value) fileInput.value.value = ''
    revision.value += 1
    emit('updated', file !== null)
  }, (cause) => { if (hasStatus(cause, 403)) emit('forbidden') })
}
</script>

<template>
  <section class="create-panel" :aria-labelledby="`${fieldId}-heading`">
    <h2 :id="`${fieldId}-heading`">{{ tr('Ảnh minh họa ·') }} <span lang="ja">{{ vocab.word }}</span></h2>
    <VocabImagePreview v-if="vocab.hasImage" :key="revision" :vocab-id="vocab.id" :word="vocab.word" />
    <div class="field">
      <label :for="fieldId">{{ tr('Chọn ảnh JPEG, PNG hoặc WebP, tối đa 5 MB') }}</label>
      <input :id="fieldId" ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp"
        :disabled="image.loading" @change="selectFile" />
    </div>
    <div class="image-actions">
      <button type="button" class="primary-button" :disabled="image.loading || !selectedFile"
        @click="selectedFile && changeImage(selectedFile)">
        {{ image.loading ? tr('Đang lưu…') : tr('Lưu ảnh') }}
      </button>
      <button v-if="vocab.hasImage" type="button" class="text-button danger" :disabled="image.loading" @click="changeImage(null)">
        {{ tr('Gỡ ảnh') }}
      </button>
    </div>
    <p v-if="image.error" class="error" role="alert">{{ image.error }}</p>
    <p v-if="feedback" class="muted" role="status">{{ feedback }}</p>
  </section>
</template>

<style scoped>
.field { margin-top: 12px; }
.field input { width: 100%; }
.image-actions { display: flex; flex-wrap: wrap; gap: 8px 12px; }
</style>
