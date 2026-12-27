<script setup lang="ts">
import { gloss, promptLabel } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import KanjiDrawingPanel from '@/features/kanji-drawing/components/KanjiDrawingPanel.vue'
import KanjiPracticePanel from '@/features/kanji-drawing/components/KanjiPracticePanel.vue'
import { ApiError, getErrorMessage } from '@/shared/api/http'
import AppLoading from '@/shared/components/AppLoading.vue'
import JapaneseExample from '@/shared/components/JapaneseExample.vue'
import KanjiReadings from '@/shared/components/KanjiReadings.vue'
import { catalogApi } from '../api/catalog.api'
import CatalogImportPanel from '../components/CatalogImportPanel.vue'
import CatalogNavigation from '../components/CatalogNavigation.vue'
import CatalogReviewAction from '../components/CatalogReviewAction.vue'
import CatalogReviewPanel from '../components/CatalogReviewPanel.vue'
import { useCatalogLevel } from '../composables/useCatalogLevel'
import { useCatalogList } from '../composables/useCatalogList'
import { useCatalogPermission } from '../composables/useCatalogPermission'
import { useCatalogReview } from '../composables/useCatalogReview'
import { catalog, type CatalogBrowseItem, type CatalogImportResult } from '../types'

const props = defineProps<{ kind: 'kanji' | 'grammar' }>()
const metadata = computed(() => catalog[props.kind])
const { levels, level } = useCatalogLevel()
const searchLabel = computed(() => props.kind === 'kanji' ? tr('Tìm chữ, cách đọc hoặc nghĩa') : tr('Tìm mẫu câu hoặc nghĩa'))
const { searchInput, search, page, result, loading, listError, canSelectPage, setSearch, clearSearch, load } =
  useCatalogList(level, (filters, signal) => catalogApi.getList(props.kind, filters, signal), () => props.kind)
const actionError = ref('')
const showImport = ref(false)
const showDrawing = ref(false)
const practicingId = ref<string>()
const editing = ref<CatalogBrowseItem | null>(null)
const editorInput = ref<HTMLInputElement | null>(null)
const editError = ref('')
const saving = ref(false)
const review = useCatalogReview({
  cardType: () => metadata.value.cardType,
  visibleIds: () => result.value?.items.map(item => item.id) ?? [],
  canSelectPage: () => canSelectPage.value,
  onMissing: () => { void load() },
})
const { canManageCatalog, permissionError, loadCatalogPermission, refreshAfterForbidden } = useCatalogPermission()
let editRequest: AbortController | undefined
let practiceTrigger: HTMLButtonElement | undefined

function handleForbidden(): void {
  showImport.value = false
  editing.value = null
  actionError.value = tr('Bạn không có quyền thay đổi kho học liệu.')
  refreshAfterForbidden()
}

async function edit(item: CatalogBrowseItem): Promise<void> {
  editing.value = { ...item, content: { ...item.content } }
  editError.value = ''
  await nextTick()
  editorInput.value?.focus()
}

async function save(): Promise<void> {
  const item = editing.value
  if (!item || !canManageCatalog.value || saving.value) return
  const meaning = item.content.meaning.trim()
  if (!meaning) {
    editError.value = tr('Nhập nghĩa của học liệu.')
    return
  }
  const request = new AbortController()
  editRequest = request
  saving.value = true
  editError.value = ''

  try {
    await catalogApi.updateContent(item.id, { ...item.content, meaning }, request.signal)
    if (!request.signal.aborted) {
      editing.value = null
      void load()
    }
  } catch (error) {
    if (request.signal.aborted) return
    if (error instanceof ApiError && error.status === 403) handleForbidden()
    else editError.value = getErrorMessage(error)
  } finally {
    if (editRequest === request) saving.value = false
  }
}

function chooseDrawnKanji(character: string): void {
  level.value = ''
  page.value = 1
  setSearch(character)
  showDrawing.value = false
}

function togglePractice(itemId: string, event: MouseEvent): void {
  if (practicingId.value === itemId) {
    closePractice()
    return
  }
  practiceTrigger = event.currentTarget as HTMLButtonElement
  practicingId.value = itemId
}

function closePractice(): void {
  practicingId.value = undefined
  practiceTrigger?.focus()
  practiceTrigger = undefined
}

function refreshAfterImport(summary: CatalogImportResult): void {
  if (summary.successCount > 0) void load()
}

watch(() => props.kind, () => {
  showImport.value = false
  showDrawing.value = false
  editing.value = null
  editRequest?.abort()
  saving.value = false
  actionError.value = ''
})
watch([() => props.kind, level, search, page], () => {
  practicingId.value = undefined
  practiceTrigger = undefined
})
onUnmounted(() => editRequest?.abort())
</script>

<template>
  <main class="content">
    <header class="page-heading">
      <h1>{{ kind === 'kanji' ? tr('Kho kanji') : tr('Kho ngữ pháp') }}</h1>
      <button v-if="canManageCatalog" class="primary-button" type="button" :aria-expanded="showImport"
        @click="showImport = !showImport">{{ showImport ? tr('Đóng nhập Excel') : tr('Nhập Excel') }}</button>
    </header>
    <CatalogNavigation />
    <CatalogImportPanel v-if="canManageCatalog" v-show="showImport" :key="kind" :kind="kind"
      @imported="refreshAfterImport" @forbidden="handleForbidden" />
    <form v-if="canManageCatalog && editing" class="create-panel" @submit.prevent="save">
      <h2>{{ tr('Sửa') }} <span lang="ja">{{ editing.title }}</span></h2>
      <div class="form-grid">
        <div class="field">
          <label for="catalog-meaning">{{ tr('Nghĩa') }}</label>
          <input id="catalog-meaning" ref="editorInput" v-model="editing.content.meaning" required maxlength="500" :disabled="saving" />
        </div>
        <template v-if="editing.content.kind === 'kanji'">
          <div class="field">
            <label for="catalog-onyomi">{{ tr('Âm On') }}</label>
            <input id="catalog-onyomi" v-model="editing.content.onYomi" lang="ja" maxlength="200" :disabled="saving" />
          </div>
          <div class="field">
            <label for="catalog-kunyomi">{{ tr('Âm Kun') }}</label>
            <input id="catalog-kunyomi" v-model="editing.content.kunYomi" lang="ja" maxlength="200" :disabled="saving" />
          </div>
        </template>
        <template v-else>
          <div class="field">
            <label for="catalog-example">{{ tr('Ví dụ tiếng Nhật') }}</label>
            <input id="catalog-example" v-model="editing.content.exampleSentence" lang="ja" :disabled="saving" />
          </div>
          <div class="field">
            <label for="catalog-example-meaning">{{ tr('Nghĩa ví dụ') }}</label>
            <input id="catalog-example-meaning" v-model="editing.content.exampleSentenceMeaning" :disabled="saving" />
          </div>
        </template>
      </div>
      <p v-if="editError" class="error" role="alert">{{ editError }}</p>
      <div class="catalog-actions">
        <button class="primary-button" type="submit" :disabled="saving">{{ saving ? tr('Đang lưu…') : tr('Lưu') }}</button>
        <button class="text-button" type="button" :disabled="saving" @click="editing = null">{{ tr('Hủy') }}</button>
      </div>
    </form>
    <div class="field search-field">
      <label for="catalog-search">{{ searchLabel }}</label>
      <div class="search-controls">
        <input id="catalog-search" v-model="searchInput" type="search" maxlength="100" />
        <button v-if="kind === 'kanji'" class="text-button" type="button" aria-controls="kanji-drawing-panel"
          :aria-expanded="showDrawing" @click="showDrawing = !showDrawing">{{ showDrawing ? tr('Đóng ô vẽ') : tr('Vẽ Kanji') }}</button>
        <button v-if="searchInput" class="text-button" type="button" @click="clearSearch">{{ tr('Xóa tìm kiếm') }}</button>
      </div>
    </div>
    <KanjiDrawingPanel v-if="kind === 'kanji' && showDrawing" @choose="chooseDrawnKanji" />
    <div class="toolbar">
      <label for="catalog-level">{{ tr('Cấp độ') }}</label>
      <select id="catalog-level" v-model.number="level">
        <option value="">{{ tr('Tất cả') }}</option>
        <option v-for="item in levels" :key="item" :value="item">N{{ item }}</option>
      </select>
      <span v-if="result" class="result-count">{{ result.totalCount }} {{ tr('mục') }}</span>
    </div>
    <CatalogReviewPanel :kind="kind" :review="review" />
    <p v-if="permissionError" class="muted" role="status">
      {{ tr('Chưa tải được quyền quản lý kho.') }}
      <button class="text-button" type="button" @click="loadCatalogPermission">{{ tr('Thử lại') }}</button>
    </p>
    <p v-if="actionError" class="error" role="alert">{{ actionError }}</p>
    <p v-if="listError" class="error" role="alert">
      {{ listError }} <button class="text-button" type="button" @click="load">{{ tr('Tải lại danh sách') }}</button>
    </p>
    <AppLoading v-if="loading" :compact="result !== null" :label="tr('Đang tải học liệu…')" />
    <p v-if="!loading && !listError && result?.items.length === 0" class="muted status">
      {{ search ? tr('Không tìm thấy học liệu phù hợp.') : tr('Chưa có học liệu ở cấp độ này.') }}
    </p>
    <div v-if="result" class="vocab-list" :aria-busy="loading">
      <article v-for="item in result.items" :key="item.id" class="vocab-card">
        <div class="catalog-item">
          <div>
            <div class="word-line"><h2 lang="ja">{{ promptLabel(item.title) }}</h2><span class="level-badge">N{{ item.level }}</span></div>
            <KanjiReadings v-if="item.content.kind === 'kanji'" :character="item.title"
              :on-yomi="item.content.onYomi" :kun-yomi="item.content.kunYomi" />
            <p v-if="item.detail" class="muted">{{ item.detail }}</p>
            <p class="meaning">{{ gloss(item.content.meaning, item.title) }}</p>
            <JapaneseExample v-if="item.content.kind === 'grammar' && item.content.exampleSentence"
              :sentence="item.content.exampleSentence" :translation="item.content.exampleSentenceMeaning" />
          </div>
          <div class="catalog-actions">
            <button v-if="item.content.kind === 'kanji'" class="text-button" type="button"
              :aria-label="tr('Luyện viết {0}', [item.title])" :aria-expanded="practicingId === item.id"
              :aria-controls="practicingId === item.id ? 'kanji-practice-panel' : undefined"
              @click="togglePractice(item.id, $event)">{{ tr('Luyện viết') }}</button>
            <CatalogReviewAction :review="review" :item-id="item.id" :title="item.title" />
            <button v-if="canManageCatalog" class="text-button" type="button"
              :aria-label="tr('Sửa {0}', [item.title])" :disabled="saving || editing?.id === item.id" @click="edit(item)">{{ tr('Sửa') }}</button>
          </div>
        </div>
        <KanjiPracticePanel v-if="item.content.kind === 'kanji' && practicingId === item.id"
          id="kanji-practice-panel" :character="item.title" :meaning="gloss(item.content.meaning, item.title)"
          :on-yomi="item.content.onYomi" :kun-yomi="item.content.kunYomi" @close="closePractice" />
      </article>
    </div>
    <nav v-if="result && result.totalPages > 1" class="pagination" :aria-label="tr('Phân trang học liệu')">
      <button type="button" :disabled="page <= 1 || loading" @click="page -= 1">{{ tr('Trước') }}</button>
      <span>{{ tr('Trang') }} {{ result.pageNumber }} / {{ result.totalPages }}</span>
      <button type="button" :disabled="page >= result.totalPages || loading" @click="page += 1">{{ tr('Sau') }}</button>
    </nav>
  </main>
</template>

<style scoped>
.catalog-item { display: flex; align-items: start; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; }
.catalog-item h2 { overflow-wrap: anywhere; }
.catalog-item p { overflow-wrap: anywhere; }
.catalog-actions, .search-controls { display: flex; align-items: center; gap: 12px; }
.catalog-actions { flex-wrap: wrap; }
.search-field { max-width: 540px; }
.search-controls { flex-wrap: wrap; }
.search-controls input { flex: 1 1 180px; min-width: 0; }
.search-controls button { flex-shrink: 0; }
</style>
