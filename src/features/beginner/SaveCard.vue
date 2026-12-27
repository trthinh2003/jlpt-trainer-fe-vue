<script setup lang="ts">
import { ref } from 'vue'
import { catalogApi } from '@/features/catalog/api/catalog.api'
import { reviewApi } from '@/features/review/api/review.api'
import { vocabApi } from '@/features/vocab/api/vocab.api'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import { tr } from '@/shared/i18n'
import { CardType, JlptLevel } from '@/shared/types/api'
import type { StudyItem } from './lessons'

const props = defineProps<{ item: StudyItem }>()
const request = useRequest()
const saved = ref(false)
const level = JlptLevel.N5

// Catalog IDs vary by environment. Never add the first partial search result.
async function findReference() {
  const { pattern, text, reading } = props.item
  if (pattern) {
    const page = await catalogApi.getList('grammar', { level, page: 1, search: pattern })
    const matches = page.items.filter(row => row.level === level && row.title === pattern)
    if (page.totalPages === 1 && matches.length === 1) return { type: CardType.Grammar, id: matches[0].id }
  } else {
    const page = await vocabApi.getList({ level, search: text })
    const row = page.items.find(v => v.level === level && v.word === text && v.reading === reading)
    if (row) return { type: CardType.Vocab, id: row.id }
  }
}

function save() {
  if (request.loading || saved.value) return
  // The signal is not used, so a card is still added after its lesson is left.
  void request.run(async () => {
    const match = await findReference()
    if (!match) return false
    try {
      await reviewApi.add(match.type, match.id)
    } catch (cause) {
      if (!hasStatus(cause, 409)) throw cause
    }
    return true
  }, found => {
    if (found) saved.value = true
    else request.error = 'Chưa tìm được thẻ khớp trong kho N5.'
  })
}
</script>

<template>
  <div class="save">
    <span v-if="saved" role="status">✓ {{ tr('Đã có trong bộ ôn') }}</span>
    <button v-else type="button" :disabled="request.loading" @click="save"
      :aria-label="tr('Thêm {0} vào bộ ôn', [item.pattern ?? item.text])">
      {{ request.loading ? tr('Đang lưu…') : '+ ' + tr('Thêm vào bộ ôn') }}
    </button>
    <p v-if="request.error" class="error" role="alert">{{ request.error }}</p>
  </div>
</template>

<style scoped>
.save { margin-top: auto; color: #146252; font-size: .875rem; font-weight: 700; }
button { min-height: 44px; padding: 4px; border: 0; background: transparent; color: inherit; }
button:hover { text-decoration: underline; }
p { margin: 0; }
</style>
