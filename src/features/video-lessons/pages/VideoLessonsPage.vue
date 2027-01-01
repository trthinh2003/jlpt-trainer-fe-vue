<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, reactive, ref } from 'vue'
import { useCatalogPermission } from '@/features/catalog/composables/useCatalogPermission'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import UploadProgress from '@/shared/components/UploadProgress.vue'
import { JlptLevel } from '@/shared/types/api'
import { videoLessonsApi, type VideoLesson } from '../api/video-lessons.api'
import VideoLessonPlayer from '../components/VideoLessonPlayer.vue'

const levels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]
const { canManageCatalog, refreshAfterForbidden } = useCatalogPermission()
const filter = ref<JlptLevel | ''>('')
const result = ref<Awaited<ReturnType<typeof videoLessonsApi.list>>>()
const totalPages = computed(() => result.value ? Math.max(1, Math.ceil(result.value.totalCount / result.value.pageSize)) : 1)
const selected = ref<VideoLesson>()
const list = useRequest()
const write = useRequest()
const sent = ref<number>()
const feedback = ref('')
const showEditor = ref(false)
const draft = reactive({ title: '', description: '', level: JlptLevel.N5 })
const file = ref<File>()
const maxBytes = 50 * 1024 * 1024

function load(pageNumber = 1): Promise<void> {
  return list.run((signal) => videoLessonsApi.list(filter.value, pageNumber, signal), (page) => {
    const last = Math.max(1, Math.ceil(page.totalCount / page.pageSize))
    if (pageNumber > last) return load(last)
    result.value = page
  })
}

function selectFile(event: Event): void {
  const next = (event.target as HTMLInputElement).files?.[0]
  write.error = next && (next.size > maxBytes || next.size === 0) ? 'Chọn video có dung lượng từ 1 byte đến 50 MB.' : ''
  file.value = write.error ? undefined : next
}

function removed(lesson: VideoLesson): Promise<void> {
  if (selected.value?.id === lesson.id) selected.value = undefined
  return load(result.value?.pageNumber)
}

function writeFailed(cause: unknown, lesson?: VideoLesson): void {
  if (lesson && hasStatus(cause, 404)) void removed(lesson)
  if (!hasStatus(cause, 403)) return
  showEditor.value = false
  write.error = 'Bạn không có quyền thay đổi kho học liệu.'
  refreshAfterForbidden()
  // Hidden lessons are only for managers.
  if (selected.value?.isHidden) selected.value = undefined
  void load(result.value?.pageNumber)
}

async function publish(): Promise<void> {
  const upload = file.value
  const title = draft.title.trim()
  if (!upload || !title || write.loading) return
  feedback.value = ''
  sent.value = 0
  await write.run((signal) => videoLessonsApi.publish({ ...draft, title }, upload, signal, (share) => { sent.value = share }), () => {
    feedback.value = tr('Đã đăng bài học.')
    filter.value = draft.level
    showEditor.value = false
    file.value = undefined
    Object.assign(draft, { title: '', description: '' })
    return load()
  }, writeFailed)
  sent.value = undefined
}

async function toggle(lesson: VideoLesson): Promise<void> {
  if (write.loading) return
  const isHidden = !lesson.isHidden
  feedback.value = ''
  await write.run((signal) => videoLessonsApi.setVisibility(lesson.id, isHidden, signal), () => {
    // The list may have been read again since.
    for (const shown of [selected.value, ...result.value?.items ?? []]) if (shown?.id === lesson.id) shown.isHidden = isHidden
    feedback.value = isHidden ? tr('Đã ẩn “{0}” với người học.', [lesson.title]) : tr('Người học đã thấy lại “{0}”.', [lesson.title])
  }, (cause) => writeFailed(cause, lesson))
}

async function unpublish(lesson: VideoLesson): Promise<void> {
  if (write.loading || !window.confirm(tr('Gỡ bài học “{0}”?', [lesson.title]))) return
  feedback.value = ''
  await write.run((signal) => videoLessonsApi.unpublish(lesson.id, signal), () => {
    feedback.value = tr('Đã gỡ bài học.')
    return removed(lesson)
  }, (cause) => writeFailed(cause, lesson))
}

void load()
</script>

<template>
  <main class="content">
    <header class="page-heading">
      <h1>{{ tr('Bài học video') }}</h1>
      <button v-if="canManageCatalog" class="primary-button" type="button" :disabled="write.loading"
        :aria-expanded="showEditor" @click="showEditor = !showEditor; file = undefined; write.error = ''">
        {{ showEditor ? tr('Đóng form') : tr('Đăng video') }}
      </button>
    </header>

    <form v-if="showEditor && canManageCatalog" class="create-panel" @submit.prevent="publish">
      <div class="form-grid">
        <div class="field">
          <label for="video-title">{{ tr('Tiêu đề') }}</label>
          <input id="video-title" v-model="draft.title" required maxlength="150" :disabled="write.loading" />
        </div>
        <div class="field">
          <label for="video-level">{{ tr('Cấp JLPT') }}</label>
          <select id="video-level" v-model.number="draft.level" :disabled="write.loading">
            <option v-for="level in levels" :key="level" :value="level">N{{ level }}</option>
          </select>
        </div>
        <div class="field">
          <label for="video-description">{{ tr('Mô tả') }}</label>
          <textarea id="video-description" v-model="draft.description" rows="3" maxlength="1000" :disabled="write.loading" />
        </div>
        <div class="field">
          <label for="video-file">{{ tr('Video MP4, tối đa 50 MB') }}</label>
          <input id="video-file" type="file" accept=".mp4,video/mp4" required :disabled="write.loading" @change="selectFile" />
          <small class="muted">{{ tr('Ưu tiên MP4 với video H.264 và âm thanh AAC.') }}</small>
        </div>
      </div>
      <UploadProgress v-if="sent !== undefined" :share="sent" />
      <button class="primary-button" type="submit" :disabled="write.loading || !file || !draft.title.trim()">{{ tr('Xuất bản') }}</button>
    </form>
    <p v-if="write.error" class="error" role="alert">{{ write.error }}</p>
    <p v-if="feedback" class="muted" role="status">{{ feedback }}</p>

    <VideoLessonPlayer v-if="selected" :key="selected.id" :lesson="selected" />

    <div class="toolbar">
      <label for="lessons-filter">{{ tr('Cấp JLPT') }}</label>
      <select id="lessons-filter" v-model.number="filter" :disabled="write.loading" @change="load()">
        <option value="">{{ tr('Tất cả') }}</option>
        <option v-for="level in levels" :key="level" :value="level">N{{ level }}</option>
      </select>
    </div>
    <AppLoading v-if="list.loading" compact :label="tr('Đang tải bài học…')" />
    <p v-else-if="list.error" class="error" role="alert">
      {{ list.error }}
      <button class="text-button" type="button" @click="load()">{{ tr('Thử lại') }}</button>
    </p>
    <p v-else-if="result?.items.length === 0" class="muted status">{{ tr('Chưa có bài học video ở cấp này.') }}</p>
    <div v-else-if="result" class="vocab-list">
      <article v-for="lesson in result.items" :key="lesson.id" class="vocab-card lesson-item">
        <div>
          <div class="word-line"><h2>{{ lesson.title }}</h2><span class="level-badge">N{{ lesson.level }}</span><span v-if="lesson.isHidden" class="level-badge hidden-lesson">{{ tr('Đang ẩn') }}</span></div>
          <p v-if="lesson.description" class="muted lesson-description">{{ lesson.description }}</p>
        </div>
        <div class="lesson-actions">
          <button class="primary-button" type="button" :aria-label="`Xem ${lesson.title}`"
            :disabled="selected?.id === lesson.id" @click="selected = lesson">{{ tr('Xem video') }}</button>
          <button v-if="canManageCatalog" class="text-button" type="button" :disabled="write.loading"
            :aria-label="lesson.isHidden ? tr('Hiện {0}', [lesson.title]) : tr('Ẩn {0}', [lesson.title])" @click="toggle(lesson)">{{ lesson.isHidden ? tr('Hiện bài') : tr('Ẩn bài') }}</button>
          <button v-if="canManageCatalog" class="text-button danger" type="button" :disabled="write.loading"
            :aria-label="tr('Gỡ {0}', [lesson.title])" @click="unpublish(lesson)">{{ tr('Gỡ bài') }}</button>
        </div>
      </article>
      <nav v-if="totalPages > 1" class="pagination" :aria-label="tr('Phân trang bài học')">
        <button type="button" :disabled="write.loading || result.pageNumber === 1" @click="load(result.pageNumber - 1)">{{ tr('Trước') }}</button>
        <span>{{ tr('Trang') }} {{ result.pageNumber }} / {{ totalPages }}</span>
        <button type="button" :disabled="write.loading || result.pageNumber === totalPages" @click="load(result.pageNumber + 1)">{{ tr('Sau') }}</button>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.lesson-item { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.lesson-item h2, .lesson-description { overflow-wrap: anywhere; }
.lesson-description { margin: 6px 0 0; white-space: pre-wrap; }
.lesson-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
textarea { width: 100%; resize: vertical; border: 1px solid #d5caba; border-radius: 8px; padding: 8px 12px; font: inherit; }
input[type="file"] { width: 100%; }
</style>
