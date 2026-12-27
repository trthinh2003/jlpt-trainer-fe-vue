<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { computed, ref, useId } from 'vue'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { downloadBlob } from '@/shared/download'
import { catalogApi } from '../api/catalog.api'
import { catalog, type CatalogImportPreview, type CatalogImportResult, type CatalogKind } from '../types'

const props = defineProps<{ kind: CatalogKind }>()
const emit = defineEmits<{ imported: [CatalogImportResult]; forbidden: [] }>()
const fileInputId = useId()
const maxBytes = 5 * 1024 * 1024
const download = useRequest()
const upload = useRequest()
const fileInput = ref<HTMLInputElement | null>(null)
const file = ref<File | null>(null)
const preview = ref<CatalogImportPreview | null>(null)
const result = ref<CatalogImportResult | null>(null)
const summary = computed(() => result.value ?? preview.value)

function selectFile(event: Event): void {
  const input = event.target as HTMLInputElement
  const candidate = input.files?.item(0)
  file.value = null
  preview.value = null
  result.value = null
  upload.error = ''
  if (!candidate) return

  if (!candidate.name.toLowerCase().endsWith('.xlsx') || candidate.size === 0 || candidate.size > maxBytes) {
    upload.error = 'Chọn file .xlsx có dữ liệu và dung lượng tối đa 5 MB.'
    input.value = ''
    return
  }
  file.value = candidate
}

async function downloadTemplate(): Promise<void> {
  if (download.loading) return
  await download.run((signal) => catalogApi.getTemplate(props.kind, signal), (blob) => downloadBlob(blob, catalog[props.kind].template))
}

async function previewFile(): Promise<void> {
  const workbook = file.value
  if (!workbook || upload.loading) return
  preview.value = null
  result.value = null
  await upload.run((signal) => catalogApi.previewImport(props.kind, workbook, signal), (response) => { preview.value = response }, uploadFailed)
}

async function confirmImport(): Promise<void> {
  const workbook = file.value
  if (!workbook || !preview.value?.readyCount || upload.loading) return
  await upload.run((signal) => catalogApi.import(props.kind, workbook, signal), (response) => {
    result.value = response
    preview.value = null
    file.value = null
    if (fileInput.value) fileInput.value.value = ''
    emit('imported', response)
  }, uploadFailed)
}

function uploadFailed(cause: unknown): void {
  if (hasStatus(cause, 403)) emit('forbidden')
  else if (hasStatus(cause, 413)) upload.error = 'File vượt giới hạn tải lên.'
}
</script>

<template>
  <section class="create-panel import-panel">
    <header>
      <h2>{{ tr('Nhập') }} {{ catalog[kind].label.toLowerCase() }} {{ tr('từ Excel') }}</h2>
      <button class="text-button" type="button" :disabled="download.loading" @click="downloadTemplate">
        {{ download.loading ? tr('Đang tải mẫu…') : tr('Tải file mẫu') }}
      </button>
    </header>
    <p v-if="download.error" class="error" role="alert">{{ download.error }}</p>
    <form @submit.prevent="previewFile" :aria-busy="upload.loading">
      <div class="field">
        <label :for="fileInputId">{{ tr('File Excel (.xlsx, tối đa 5 MB)') }}</label>
        <input :id="fileInputId" ref="fileInput" type="file" accept=".xlsx" :disabled="upload.loading" @change="selectFile" />
        <p class="muted">{{ tr('Giữ tên cột ở dòng đầu và đặt dữ liệu trong trang tính đầu tiên.') }}</p>
      </div>
      <button class="primary-button" type="submit" :disabled="upload.loading || !file">
        {{ preview ? tr('Kiểm tra lại file') : tr('Xem trước') }}
      </button>
    </form>
    <p v-if="upload.error" class="error" role="alert">{{ upload.error }}</p>
    <AppLoading v-if="upload.loading" compact :label="preview ? tr('Đang nhập học liệu…') : tr('Đang kiểm tra file…')" />
    <div class="import-summary" v-if="summary">
      <p role="status">
        <template v-if="result">{{ tr('Đã nhập') }} <strong>{{ result.successCount }}</strong> / {{ result.totalRows }} {{ tr('dòng') }}</template>
        <template v-else-if="preview"><strong>{{ preview.readyCount }}</strong> / {{ preview.totalRows }} {{ tr('dòng sẵn sàng nhập') }}</template>
        · {{ summary.skippedDuplicateCount }} {{ tr('dòng trùng ·') }} {{ summary.errors.length }} {{ tr('dòng lỗi') }}
      </p>
      <div v-if="summary.errors.length" class="import-errors" tabindex="0" role="region" :aria-label="tr('Lỗi theo dòng Excel')">
        <table>
          <thead><tr><th scope="col">{{ tr('Dòng Excel') }}</th><th scope="col">{{ tr('Lỗi') }}</th></tr></thead>
          <tbody>
            <tr v-for="error in summary.errors" :key="error.rowNumber">
              <td>{{ error.rowNumber }}</td><td>{{ error.message }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="preview?.readyCount" class="import-confirmation">
        <p v-if="preview.skippedDuplicateCount || preview.errors.length" class="muted">{{ tr('Các dòng trùng và dòng lỗi sẽ được bỏ qua.') }}</p>
        <button class="primary-button" type="button" :disabled="upload.loading" @click="confirmImport">{{ tr('Xác nhận nhập') }}</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.import-panel header { display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 8px 16px; }
.import-panel h2 { margin: 0 0 12px; }
.import-panel input { max-width: 100%; }
.import-panel .field p { margin: 0; font-size: 0.85rem; }
.import-summary { margin-top: 16px; }
.import-confirmation { margin-top: 12px; }
.import-confirmation p { margin: 0 0 8px; }
.import-errors { max-height: 18rem; overflow: auto; }
.import-errors table { width: 100%; border-collapse: collapse; text-align: left; }
.import-errors th, .import-errors td { padding: 8px 10px; border-bottom: 1px solid #e1d8ca; }
.import-errors th { position: sticky; top: 0; background: #f1ede2; white-space: nowrap; }
.import-errors td { overflow-wrap: anywhere; }
</style>
