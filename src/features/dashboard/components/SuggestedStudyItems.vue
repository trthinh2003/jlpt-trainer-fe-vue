<script setup lang="ts">
import { gloss, promptLabel } from '@/shared/i18n/meanings'
import { tr } from '@/shared/i18n'
import { onUnmounted, ref } from 'vue'
import CatalogReviewAction from '@/features/catalog/components/CatalogReviewAction.vue'
import { useCatalogReview } from '@/features/catalog/composables/useCatalogReview'
import { placementCatalogs } from '@/features/onboarding/studyCatalogs'
import type { PlacementCatalogRoute, StudyDestination } from '@/features/onboarding/types'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { CardType } from '@/shared/types/api'
import { dashboardApi } from '../api/dashboard.api'
import type { StudyRecommendation } from '../types'

const props = defineProps<{ destination: StudyDestination }>()
const cardTypes: Record<PlacementCatalogRoute, CardType> = {
  vocabs: CardType.Vocab,
  kanjis: CardType.Kanji,
  grammar: CardType.Grammar,
}
const items = ref<StudyRecommendation[]>([])
const loading = ref(false)
const loadFailed = ref(false)
let activeRequest: AbortController | undefined

const review = useCatalogReview({
  cardType: () => cardTypes[props.destination.route],
  visibleIds: () => items.value.map(item => item.id),
  canSelectPage: () => false,
  onMissing: () => void loadRecommendations(),
})
const { error: saveError } = review

async function loadRecommendations(): Promise<void> {
  activeRequest?.abort()
  const controller = new AbortController()
  activeRequest = controller
  loading.value = true
  loadFailed.value = false
  try {
    const { route, level } = props.destination
    const result = await dashboardApi.offerRecommendations(cardTypes[route], level, controller.signal)
    if (!controller.signal.aborted) items.value = result
  } catch {
    if (!controller.signal.aborted) loadFailed.value = true
  } finally {
    if (activeRequest === controller) {
      activeRequest = undefined
      loading.value = false
    }
  }
}

onUnmounted(() => {
  activeRequest?.abort()
  activeRequest = undefined
})
void loadRecommendations()
</script>

<template>
  <div class="suggestions">
    <h3>{{ placementCatalogs[destination.route].title }} N{{ destination.level }} {{ tr('nên học') }}</h3>
    <p v-if="loading" class="muted" role="status">{{ tr('Đang tải học liệu gợi ý…') }}</p>
    <template v-else-if="loadFailed">
      <p class="muted" role="status">{{ tr('Chưa tải được học liệu gợi ý.') }}</p>
      <button class="text-button" type="button" @click="loadRecommendations">{{ tr('Tải lại gợi ý') }}</button>
    </template>
    <p v-else-if="!items.length" class="muted">{{ tr('Bạn có thể mở kho để xem thêm học liệu ở cấp này.') }}</p>
    <template v-else>
      <ul class="suggestion-list">
        <li v-for="item in items" :key="item.id" class="suggestion-item">
          <div class="item-text">
            <div class="item-title">
              <strong lang="ja">{{ promptLabel(item.prompt) }}</strong>
              <PronunciationButton :text="item.prompt" :reading="item.reading" />
            </div>
            <p v-if="item.reading && item.reading !== item.prompt" class="muted" lang="ja">{{ item.reading }}</p>
            <p>{{ gloss(item.meaning, item.prompt) }}</p>
          </div>
          <CatalogReviewAction :review="review" :item-id="item.id" :title="item.prompt" />
        </li>
      </ul>
      <p v-if="saveError" class="error" role="alert">{{ saveError }}</p>
    </template>
  </div>
</template>

<style scoped>
.suggestions { border-top: 1px solid #e8dccf; margin-top: 12px; padding-top: 14px; }
h3 { margin: 0 0 8px; font-size: 1rem; }
p { margin: 0; }
.suggestion-list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; list-style: none; padding: 0; margin: 0; }
.suggestion-item {
  border: 1px solid #e8dccf;
  border-radius: 12px;
  background: #fffdf8;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  min-width: 0;
  padding: 8px 12px;
}
.item-text { min-width: 0; overflow-wrap: anywhere; }
.item-title { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
.item-title strong { font-size: 1.125rem; }
.suggestions :deep(.text-button) { min-height: 44px; text-align: left; }
.error { margin-top: 10px; }
@media (max-width: 760px) {
  .suggestion-list { grid-template-columns: 1fr; }
}
</style>
