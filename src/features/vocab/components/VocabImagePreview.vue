<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref, watch } from 'vue'
import { useRequest } from '@/shared/api/useRequest'
import { vocabApi } from '../api/vocab.api'

const props = defineProps<{ vocabId: string; word: string }>()
const url = ref('')
const image = useRequest()

function load(): Promise<void> {
  url.value = ''
  return image.run((signal) => vocabApi.getImage(props.vocabId, signal), (found) => { url.value = found?.url ?? '' })
}

function imageFailed(): void {
  url.value = ''
  image.error = 'Chưa tải được ảnh.'
}

watch(() => props.vocabId, load, { immediate: true })
</script>

<template>
  <p v-if="image.loading" class="muted image-status" role="status">{{ tr('Đang tải ảnh minh họa…') }}</p>
  <p v-else-if="image.error" class="muted image-status" role="status">
    {{ tr('Chưa tải được ảnh.') }}
    <button type="button" class="text-button" @click="load">{{ tr('Tải lại ảnh') }}</button>
  </p>
  <img v-else-if="url" :src="url" :alt="tr('Ảnh minh họa cho {0}', [word])"
    class="vocab-image" referrerpolicy="no-referrer" decoding="async" @error="imageFailed" />
</template>

<style scoped>
.vocab-image {
  display: block;
  width: auto;
  max-width: 100%;
  max-height: 15rem;
  margin: 12px auto 0;
  border-radius: 12px;
  object-fit: contain;
}
.image-status { margin: 8px 0 0; font-size: .875rem; }
</style>
