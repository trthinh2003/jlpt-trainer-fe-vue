<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { gloss } from '@/shared/i18n/meanings'
import { nextTick, onUnmounted, ref, watch } from 'vue'
import { vocabApi } from '@/features/vocab/api/vocab.api'
import type { Vocab } from '@/features/vocab/types'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import UploadProgress from '@/shared/components/UploadProgress.vue'
import { JlptLevel } from '@/shared/types/api'
import { audioLessonsApi } from '../api/audio-lessons.api'
import type { LyricLine } from '../types'
import AudioLyricPlayer from './AudioLyricPlayer.vue'

interface AudioPreview {
  audioUrl: string
  coverUrl?: string
  lyrics: LyricLine[]
}

const emit = defineEmits<{ published: [level: JlptLevel]; forbidden: []; busy: [value: boolean] }>()
const levels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]
const title = ref('')
const level = ref(JlptLevel.N5)
const lyrics = ref('')
const englishLyrics = ref('')
const lyricsField = ref<HTMLTextAreaElement>()
const audio = ref<File>()
const cover = ref<File>()
const query = ref('')
const results = ref<Vocab[]>([])
const selected = ref<Vocab[]>([])
const markWordId = ref('')
const markError = ref('')
const readingLyrics = ref(false)
const lyricsError = ref('')
const preview = ref<AudioPreview>()
const search = useRequest()
const check = useRequest()
const upload = useRequest()
const sent = ref(0)
let lyricReadVersion = 0
const maxLyrics = 28_000
const maxWords = 20
const maxAudioBytes = 25 * 1024 * 1024
const maxCoverBytes = 5 * 1024 * 1024

watch([audio, cover, lyrics, englishLyrics], closePreview, { flush: 'sync' })
watch(() => selected.value.map(word => word.id), (ids) => {
  if (!ids.includes(markWordId.value)) markWordId.value = ids[0] ?? ''
  markError.value = ''
  closePreview()
}, { flush: 'sync' })

watch(query, (value) => {
  const text = value.trim()
  results.value = []
  if (!text) return search.cancel()
  void search.run(async (signal) => {
    await new Promise((resolve) => setTimeout(resolve, 250))
    return vocabApi.getList({ search: text, pageSize: 8 }, signal)
  }, (found) => { results.value = found.items })
})

function fileFrom(event: Event): File | undefined {
  return event.target instanceof HTMLInputElement ? event.target.files?.[0] : undefined
}

function cancelLyricsRead(): void {
  lyricReadVersion++
  readingLyrics.value = false
  lyricsError.value = ''
  markError.value = ''
}

const wordMarker = /\[\[([^[\]|\r\n]+)\|([0-9a-f]{32})\]\]/giu

async function markLyricWord(): Promise<void> {
  const field = lyricsField.value
  if (!field || !markWordId.value) return
  const source = lyrics.value
  const start = field.selectionStart
  const end = field.selectionEnd
  const surface = source.slice(start, end)
  const lineStart = start === 0 ? 0 : source.lastIndexOf('\n', start - 1) + 1
  const timestamps = source.slice(lineStart).match(/^\s*(?:\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\])+/u)?.[0]
  const overlaps = [...source.matchAll(wordMarker)].some(match =>
    start < match.index + match[0].length && end > match.index)
  if (!surface.trim() || /[[\]|\r\n]/u.test(surface) || !timestamps ||
      start < lineStart + timestamps.length || overlaps) {
    markError.value = tr('Bôi đen phần lời Nhật cần gắn từ. Chọn trong một dòng và bỏ qua mốc thời gian.')
    field.focus()
    return
  }

  const text = surface.trim()
  const offset = start + surface.indexOf(text)
  const marker = `[[${text}|${markWordId.value.replaceAll('-', '')}]]`
  if (source.length - text.length + marker.length > maxLyrics) {
    markError.value = tr('Lời vượt quá 28.000 ký tự sau khi gắn từ.')
    return
  }
  markError.value = ''
  lyrics.value = source.slice(0, offset) + marker + source.slice(offset + text.length)
  await nextTick()
  field.focus()
  field.setSelectionRange(offset + marker.length, offset + marker.length)
}

function removeWord(index: number): void {
  const [word] = selected.value.splice(index, 1)
  if (!word) return
  const id = word.id.replaceAll('-', '').toLowerCase()
  lyrics.value = lyrics.value.replace(wordMarker, (marker, text: string, target: string) =>
    id === target.toLowerCase() ? text : marker)
}

async function importLyrics(event: Event, target: 'japanese' | 'english'): Promise<void> {
  cancelLyricsRead()
  const file = fileFrom(event)
  if (!file) return
  closePreview()
  const version = lyricReadVersion
  readingLyrics.value = true
  try {
    if (file.size > maxLyrics * 4) throw new Error()
    const text = await file.text()
    if (version !== lyricReadVersion) return
    if (text.length > maxLyrics) throw new Error()
    if (target === 'english') englishLyrics.value = text
    else lyrics.value = text
  } catch {
    if (version === lyricReadVersion) {
      lyricsError.value = tr('Không đọc được file LRC hoặc lời vượt quá 28.000 ký tự.')
    }
  } finally {
    if (version === lyricReadVersion) readingLyrics.value = false
  }
}

function closePreview(): void {
  check.cancel()
  if (!preview.value) return
  URL.revokeObjectURL(preview.value.audioUrl)
  if (preview.value.coverUrl) URL.revokeObjectURL(preview.value.coverUrl)
  preview.value = undefined
}

function mediaTooLarge(audioFile: File, coverFile?: File): boolean {
  return audioFile.size > maxAudioBytes || (coverFile?.size ?? 0) > maxCoverBytes
}

async function showPreview(): Promise<void> {
  const audioFile = audio.value
  const coverFile = cover.value
  if (!audioFile || !lyrics.value.trim() || readingLyrics.value || check.loading || upload.loading) return
  closePreview()
  if (mediaTooLarge(audioFile, coverFile)) {
    check.error = 'Audio tối đa 25 MB và ảnh bìa tối đa 5 MB.'
    return
  }

  await check.run((signal) => audioLessonsApi.previewLyrics(lyrics.value, englishLyrics.value, selected.value.map(word => word.id), signal), (timeline) => {
    preview.value = {
      audioUrl: URL.createObjectURL(audioFile),
      coverUrl: coverFile ? URL.createObjectURL(coverFile) : undefined,
      lyrics: timeline,
    }
  }, (cause) => { if (hasStatus(cause, 403)) emit('forbidden') })
}

async function publish(): Promise<void> {
  if (upload.loading || readingLyrics.value || !audio.value || !cover.value) return
  if (mediaTooLarge(audio.value, cover.value)) {
    upload.error = 'Audio tối đa 25 MB và ảnh bìa tối đa 5 MB.'
    return
  }
  if (!selected.value.length) {
    upload.error = 'Chọn ít nhất một mục từ để ôn sau khi nghe.'
    return
  }

  closePreview()
  const body = new FormData()
  body.set('title', title.value.trim())
  body.set('level', String(level.value))
  body.set('lyrics', lyrics.value)
  body.set('englishLyrics', englishLyrics.value)
  body.set('audio', audio.value)
  body.set('cover', cover.value)
  selected.value.forEach(word => body.append('vocabIds', word.id))
  emit('busy', true)
  sent.value = 0
  await upload.run((signal) => audioLessonsApi.publish(body, signal, (share) => { sent.value = share }), () => {
    // The page closes this form next, and a closed form can no longer emit.
    emit('busy', false)
    emit('published', level.value)
  }, (cause) => {
    emit('busy', false)
    if (hasStatus(cause, 403)) emit('forbidden')
  })
}

onUnmounted(() => {
  cancelLyricsRead()
  closePreview()
})
</script>

<template>
  <form class="create-panel" @submit.prevent="publish">
    <fieldset :disabled="upload.loading">
      <div class="form-grid">
        <div class="field">
          <label for="audio-title">{{ tr('Tiêu đề') }}</label>
          <input id="audio-title" v-model="title" required maxlength="150" />
        </div>
        <div class="field">
          <label for="audio-level">{{ tr('Cấp JLPT') }}</label>
          <select id="audio-level" v-model.number="level">
            <option v-for="item in levels" :key="item" :value="item">N{{ item }}</option>
          </select>
        </div>
        <div class="field">
          <label for="audio-file">{{ tr('Audio MP3 hoặc WAV, tối đa 25 MB') }}</label>
          <input id="audio-file" type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" required @change="audio = fileFrom($event)" />
        </div>
        <div class="field">
          <label for="audio-cover">{{ tr('Ảnh bìa JPEG, PNG hoặc WebP, tối đa 5 MB') }}</label>
          <input id="audio-cover" type="file" accept="image/jpeg,image/png,image/webp" required @change="cover = fileFrom($event)" />
        </div>
      </div>
      <div class="field">
        <label for="audio-lrc">{{ tr('Nạp lời từ file .lrc') }}</label>
        <input id="audio-lrc" type="file" accept=".lrc,.txt,text/plain" @change="importLyrics($event, 'japanese')" />
        <label for="audio-lyrics">{{ tr('Lời Nhật có mốc thời gian') }}</label>
        <textarea id="audio-lyrics" ref="lyricsField" v-model="lyrics" rows="5" :maxlength="maxLyrics" required @input="cancelLyricsRead"
          placeholder="[00:05.20]おはよう。" />
        <small class="muted">{{ tr('Đặt dòng tiếng Nhật trước. Romaji và bản dịch có thể dùng cùng mốc thời gian ở các dòng kế tiếp.') }}</small>
        <p v-if="readingLyrics" class="muted" role="status">{{ tr('Đang đọc file LRC…') }}</p>
        <p v-if="lyricsError" class="error" role="alert">{{ lyricsError }}</p>
        <label for="audio-english-lrc">{{ tr('Nạp lời Anh từ file .lrc') }}</label>
        <input id="audio-english-lrc" type="file" accept=".lrc,.txt,text/plain" @change="importLyrics($event, 'english')" />
        <label for="audio-english">{{ tr('Lời tiếng Anh, không bắt buộc') }}</label>
        <textarea id="audio-english" v-model="englishLyrics" rows="3" :maxlength="maxLyrics" @input="cancelLyricsRead"
          placeholder="[00:05.20]Good morning." />
        <small class="muted">{{ tr('Dùng đúng mốc thời gian của lời Nhật. Người đọc nghĩa tiếng Anh sẽ thấy lời này thay cho bản dịch tiếng Việt.') }}</small>
        <div v-if="selected.length" class="mark-lyric">
          <small class="muted">{{ tr('Bôi đen chữ trong một dòng lời Nhật, rồi gắn với từ đã chọn.') }}</small>
          <div class="mark-lyric-actions">
            <label for="audio-lyric-word">{{ tr('Từ gắn vào lời') }}</label>
            <select id="audio-lyric-word" v-model="markWordId">
              <option v-for="word in selected" :key="word.id" :value="word.id">{{ word.word }}（{{ word.reading }}）</option>
            </select>
            <button type="button" class="text-button" :disabled="readingLyrics" @click="markLyricWord">{{ tr('Gắn vào lời') }}</button>
          </div>
          <p v-if="markError" class="error" role="alert">{{ markError }}</p>
        </div>
        <div class="preview-actions">
          <button type="button" class="text-button" aria-controls="audio-lyrics-preview"
            :aria-expanded="Boolean(preview)"
            :disabled="!audio || !lyrics.trim() || readingLyrics || check.loading || (Boolean(preview) && !check.error)"
            @click="showPreview">{{ tr('Xem trước lời') }}</button>
          <button v-if="preview" type="button" class="text-button" @click="closePreview">{{ tr('Đóng xem trước') }}</button>
        </div>
        <div id="audio-lyrics-preview" class="lyrics-preview">
          <AppLoading v-if="check.loading" compact :label="tr('Đang kiểm tra mốc lời…')" />
          <p v-if="check.error" class="error" role="alert">{{ check.error }}</p>
          <AudioLyricPlayer v-if="preview" :title="title.trim() || tr('Bài nghe xem trước')"
            :audio-url="preview.audioUrl" :cover-url="preview.coverUrl" :lyrics="preview.lyrics"
            @failed="check.error = 'Không phát được file audio đã chọn. Hãy kiểm tra hoặc chọn file khác.'" />
        </div>
      </div>
      <div class="field">
        <label for="audio-word-search">{{ tr('Tìm từ vựng để ôn sau khi nghe') }}</label>
        <input id="audio-word-search" v-model="query" type="search" maxlength="100" />
        <p v-if="search.error" class="error" role="alert">{{ search.error }}</p>
        <p v-else-if="search.loading" class="muted" role="status">{{ tr('Đang tìm…') }}</p>
        <p v-else-if="query.trim() && !results.length" class="muted">{{ tr('Không tìm thấy từ.') }}</p>
        <ul v-if="results.length" class="word-picker">
          <li v-for="word in results" :key="word.id">
            <span><b lang="ja">{{ word.word }}</b> · {{ gloss(word.meaning, word.word) }}</span>
            <button type="button" class="text-button" :aria-label="tr('Chọn {0}', [word.word])"
              :disabled="selected.length === maxWords || selected.some(item => item.id === word.id)" @click="selected.push(word)">{{ tr('Chọn') }}</button>
          </li>
        </ul>
        <ul v-if="selected.length" class="word-picker selected-words" :aria-label="tr('Từ đã chọn')">
          <li v-for="(word, index) in selected" :key="word.id">
            <span lang="ja">{{ word.word }}</span>
            <button type="button" class="text-button" :aria-label="tr('Bỏ {0}', [word.word])" @click="removeWord(index)">{{ tr('Bỏ') }}</button>
          </li>
        </ul>
      </div>
    </fieldset>
    <p v-if="upload.error" class="error" role="alert">{{ upload.error }}</p>
    <UploadProgress v-if="upload.loading" :share="sent" />
    <button type="submit" class="primary-button" :disabled="upload.loading || readingLyrics">{{ tr('Xuất bản') }}</button>
  </form>
</template>

<style scoped>
fieldset { padding: 0; margin: 0; border: 0; min-width: 0; }
input[type=file], textarea { width: 100%; }
textarea { resize: vertical; border: 1px solid #d5caba; border-radius: 8px; padding: 8px 12px; font: inherit; }
.preview-actions { display: flex; flex-wrap: wrap; gap: 4px 14px; }
.mark-lyric-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px; }
.lyrics-preview { min-width: 0; }
.word-picker { padding: 0; margin: 4px 0; list-style: none; }
.word-picker li { display: flex; justify-content: space-between; align-items: center; gap: 8px; overflow-wrap: anywhere; }
.selected-words { display: flex; flex-wrap: wrap; gap: 8px; }
.selected-words li { padding: 0 8px; border-radius: 8px; background: #ebe4d7; }
</style>
