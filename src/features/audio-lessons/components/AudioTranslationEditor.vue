<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from 'vue'
import { tr } from '@/shared/i18n'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { audioLessonsApi } from '../api/audio-lessons.api'
import { readLrc, toLrc } from '../lyrics'
import type { AudioLesson } from '../types'

const props = defineProps<{ lesson: AudioLesson }>()
const emit = defineEmits<{ saved: []; closed: []; forbidden: [] }>()
const lines = ref<{ startMs: number; original: string[]; english: string }[]>([])
const message = ref('')
const heading = useTemplateRef('heading')
const loading = useRequest()
const saving = useRequest()

function load(): Promise<void> {
  return loading.run(signal => audioLessonsApi.playback(props.lesson.id, signal), ({ lyrics }) => {
    lines.value = lyrics.filter(line => /[\p{L}\p{N}]/u.test(line.text))
      .map(line => ({ startMs: line.startMs, original: line.text.split('\n'), english: line.english ?? '' }))
  })
}

async function readFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const found = readLrc(await file.text())
  const matched = lines.value.filter(line => found.has(line.startMs))
  for (const line of matched) line.english = found.get(line.startMs)!
  message.value = tr('Đã nạp {0} / {1} câu theo mốc thời gian. Bấm Lưu để áp dụng.', [String(matched.length), String(lines.value.length)])
}

async function save(): Promise<void> {
  message.value = ''
  await saving.run(signal => audioLessonsApi.translate(props.lesson.id, toLrc(lines.value), signal), () => emit('saved'),
    (cause) => { if (hasStatus(cause, 403)) emit('forbidden') })
}
// The button sits in a list that can be far below this form.
onMounted(() => heading.value?.focus())
void load()
</script>

<template>
  <form class="create-panel translation" :aria-label="tr('Lời tiếng Anh của {0}', [lesson.title])" @submit.prevent="save">
    <h2 ref="heading" tabindex="-1">{{ tr('Lời tiếng Anh của {0}', [lesson.title]) }}</h2>
    <p class="muted">{{ tr('Nhập bản dịch cho từng câu. Câu để trống vẫn hiện bản dịch có sẵn.') }}</p>
    <AppLoading v-if="loading.loading" compact :label="tr('Đang tải lời…')" />
    <p v-if="loading.error" class="error" role="alert">
      {{ loading.error }} <button type="button" class="text-button" @click="load">{{ tr('Thử lại') }}</button>
    </p>
    <template v-if="lines.length">
      <div class="field">
        <label for="english-lrc">{{ tr('Nạp lời Anh từ file .lrc') }}</label>
        <input id="english-lrc" type="file" accept=".lrc,.txt,text/plain" :disabled="saving.loading" @change="readFile" />
      </div>
      <p v-if="message" class="muted" role="status">{{ message }}</p>
      <ol>
        <li v-for="(line, i) in lines" :key="line.startMs">
          <label :for="`english-line-${i}`">
            <b lang="ja">{{ line.original[0] }}</b>
            <small v-if="line.original.length > 1" class="muted">{{ line.original.at(-1) }}</small>
          </label>
          <input :id="`english-line-${i}`" v-model="line.english" lang="en" maxlength="500" :disabled="saving.loading" />
        </li>
      </ol>
    </template>
    <p v-if="saving.error" class="error" role="alert">{{ saving.error }}</p>
    <div class="actions">
      <button type="submit" class="primary-button" :disabled="!lines.length || saving.loading">{{ saving.loading ? tr('Đang lưu…') : tr('Lưu') }}</button>
      <button type="button" class="text-button" :disabled="saving.loading" @click="emit('closed')">{{ tr('Hủy') }}</button>
    </div>
  </form>
</template>

<style scoped>
h2 { margin: 0; overflow-wrap: anywhere; scroll-margin-top: 130px; outline: none; }
ol { list-style: none; padding: 0; margin: 12px 0; display: grid; gap: 14px; }
li { display: grid; gap: 4px; min-width: 0; }
label { display: grid; gap: 2px; overflow-wrap: anywhere; }
input { width: 100%; min-width: 0; padding: 8px 12px; font-size: 16px; border: 1px solid #d5caba; border-radius: 8px; }
.actions { display: flex; gap: 12px; align-items: center; }
</style>
