<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, ref } from 'vue'
import { useCatalogPermission } from '@/features/catalog/composables/useCatalogPermission'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { JlptLevel } from '@/shared/types/api'
import { audioLessonsApi } from '../api/audio-lessons.api'
import type { AudioLesson, AudioLessonPage } from '../types'
import AudioLessonEditor from '../components/AudioLessonEditor.vue'
import AudioLessonPlayer from '../components/AudioLessonPlayer.vue'
import AudioTranslationEditor from '../components/AudioTranslationEditor.vue'

const levels = [JlptLevel.N5, JlptLevel.N4, JlptLevel.N3, JlptLevel.N2, JlptLevel.N1]
const { canManageCatalog, refreshAfterForbidden } = useCatalogPermission()
const filter = ref<JlptLevel | ''>('')
const result = ref<AudioLessonPage>()
const totalPages = computed(() => result.value ? Math.max(1, Math.ceil(result.value.totalCount / result.value.pageSize)) : 1)
const selected = ref<AudioLesson>()
const translating = ref<AudioLesson>()
const revision = ref(0)
const list = useRequest()
const removal = useRequest()
const feedback = ref('')
const showEditor = ref(false)
const uploading = ref(false)

function load(page = 1): Promise<void> {
  return list.run((signal) => audioLessonsApi.list(filter.value, page, signal), (data) => {
    const lastPage = Math.max(1, Math.ceil(data.totalCount / data.pageSize))
    if (page > lastPage) return load(lastPage)
    result.value = data
  })
}

function forbidden(): void {
  showEditor.value = false
  translating.value = undefined
  removal.error = 'Bạn không có quyền thay đổi kho học liệu.'
  refreshAfterForbidden()
  // Hidden lessons are only for managers.
  if (selected.value?.isHidden) selected.value = undefined
  void load(result.value?.pageNumber)
}

function removed(lesson: AudioLesson): Promise<void> {
  if (selected.value?.id === lesson.id) selected.value = undefined
  if (translating.value?.id === lesson.id) translating.value = undefined
  return load(result.value?.pageNumber)
}

function writeFailed(cause: unknown, lesson: AudioLesson): void {
  if (hasStatus(cause, 403)) forbidden()
  else if (hasStatus(cause, 404)) void removed(lesson)
}

function published(level: JlptLevel): void {
  showEditor.value = false
  feedback.value = tr('Đã đăng bài nghe.')
  filter.value = level
  void load()
}

function translated(): void {
  translating.value = undefined
  feedback.value = tr('Đã lưu lời tiếng Anh.')
  revision.value++
}

async function toggle(lesson: AudioLesson): Promise<void> {
  if (removal.loading || uploading.value) return
  const isHidden = !lesson.isHidden
  feedback.value = ''
  await removal.run((signal) => audioLessonsApi.setVisibility(lesson.id, isHidden, signal), () => {
    // The list may have been read again since.
    for (const shown of [selected.value, ...result.value?.items ?? []]) if (shown?.id === lesson.id) shown.isHidden = isHidden
    feedback.value = isHidden ? tr('Đã ẩn “{0}” với người học.', [lesson.title]) : tr('Người học đã thấy lại “{0}”.', [lesson.title])
  }, (cause) => writeFailed(cause, lesson))
}

async function unpublish(lesson: AudioLesson): Promise<void> {
  if (removal.loading || uploading.value || !window.confirm(tr('Gỡ bài nghe “{0}”?', [lesson.title]))) return
  feedback.value = ''
  await removal.run((signal) => audioLessonsApi.unpublish(lesson.id, signal), () => {
    feedback.value = tr('Đã gỡ bài nghe.')
    return removed(lesson)
  }, (cause) => writeFailed(cause, lesson))
}

void load()
</script>

<template>
  <main class="content audio-lessons">
    <header class="page-heading">
      <h1>{{ tr('Học qua audio') }}</h1>
      <button v-if="canManageCatalog" type="button" class="primary-button" :aria-expanded="showEditor"
        :disabled="uploading || removal.loading" @click="showEditor = !showEditor; removal.error = ''; feedback = ''">
        {{ showEditor ? tr('Đóng form') : tr('Đăng bài nghe') }}
      </button>
    </header>
    <AudioLessonEditor v-if="showEditor && canManageCatalog" @published="published" @forbidden="forbidden"
      @busy="uploading = $event" />
    <p v-if="removal.error" class="error" role="alert">{{ removal.error }}</p>
    <p v-if="feedback" class="muted" role="status">{{ feedback }}</p>
    <AudioTranslationEditor v-if="translating && canManageCatalog" :key="translating.id" :lesson="translating"
      @saved="translated" @closed="translating = undefined" @forbidden="forbidden" />
    <AudioLessonPlayer v-if="selected" :key="`${selected.id}-${revision}`" :lesson="selected" />
    <div class="toolbar">
      <label for="audio-filter">{{ tr('Cấp JLPT') }}</label>
      <select id="audio-filter" v-model.number="filter" :disabled="removal.loading" @change="load()">
        <option value="">{{ tr('Tất cả') }}</option>
        <option v-for="level in levels" :key="level" :value="level">N{{ level }}</option>
      </select>
    </div>
    <AppLoading v-if="list.loading" compact :label="tr('Đang tải danh sách bài nghe…')" />
    <p v-else-if="list.error" class="error" role="alert">
      {{ list.error }}
      <button type="button" class="text-button" @click="load()">{{ tr('Thử lại') }}</button>
    </p>
    <p v-else-if="result?.items.length === 0" class="muted status">{{ tr('Chưa có bài nghe ở cấp này.') }}</p>
    <div v-else-if="result" class="vocab-list">
      <article v-for="lesson in result.items" :key="lesson.id" class="vocab-card lesson">
        <div class="word-line"><h2>{{ lesson.title }}</h2><span class="level-badge">N{{ lesson.level }}</span><span v-if="lesson.isHidden" class="level-badge hidden-lesson">{{ tr('Đang ẩn') }}</span></div>
        <div class="actions">
          <button type="button" class="primary-button" :aria-label="tr('Nghe {0}', [lesson.title])"
            :disabled="selected?.id === lesson.id" @click="selected = lesson">{{ tr('Nghe bài') }}</button>
          <button v-if="canManageCatalog" type="button" class="text-button" :aria-label="tr('Lời tiếng Anh của {0}', [lesson.title])"
            :aria-expanded="translating?.id === lesson.id" @click="translating = lesson; feedback = ''">{{ tr('Lời tiếng Anh') }}</button>
          <button v-if="canManageCatalog" type="button" class="text-button" :aria-label="lesson.isHidden ? tr('Hiện {0}', [lesson.title]) : tr('Ẩn {0}', [lesson.title])"
            :disabled="uploading || removal.loading" @click="toggle(lesson)">{{ lesson.isHidden ? tr('Hiện bài') : tr('Ẩn bài') }}</button>
          <button v-if="canManageCatalog" type="button" class="text-button danger" :aria-label="tr('Gỡ {0}', [lesson.title])"
            :disabled="uploading || removal.loading" @click="unpublish(lesson)">{{ tr('Gỡ bài') }}</button>
        </div>
      </article>
      <nav v-if="totalPages > 1" class="pagination" :aria-label="tr('Phân trang bài nghe')">
        <button type="button" :disabled="removal.loading || result.pageNumber === 1" @click="load(result.pageNumber - 1)">{{ tr('Trước') }}</button>
        <span>{{ tr('Trang') }} {{ result.pageNumber }} / {{ totalPages }}</span>
        <button type="button" :disabled="removal.loading || result.pageNumber === totalPages" @click="load(result.pageNumber + 1)">{{ tr('Sau') }}</button>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.lesson { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.lesson h2 { overflow-wrap: anywhere; }
.actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 12px; }
@media (max-width: 620px) {
  .audio-lessons .page-heading { margin-bottom: 20px; }
  .audio-lessons .page-heading h1 { font-size: 1.75rem; }
  .lesson { padding: 12px 14px; }
  .lesson h2 { font-size: 1.125rem; }
  .actions button { min-height: 44px; }
}
</style>
