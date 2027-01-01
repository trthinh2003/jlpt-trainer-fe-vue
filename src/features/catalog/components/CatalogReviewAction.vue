<script setup lang="ts">
import { useSession } from '@/features/auth/store/session'
import { useSignInLink } from '@/features/auth/useSignInLink'
import LockIcon from '@/shared/components/LockIcon.vue'
import { tr } from '@/shared/i18n'
import type { CatalogReview } from '../composables/useCatalogReview'

const props = defineProps<{ review: CatalogReview; itemId: string; title: string; disabled?: boolean }>()
const { selecting, selected, adding, added, canSelectItem, addOne } = props.review
const { isAuthenticated } = useSession()
const signIn = useSignInLink()
</script>

<template>
  <RouterLink v-if="!isAuthenticated" class="text-button" :to="signIn">{{ tr('Thêm vào bộ ôn') }} <LockIcon /></RouterLink>
  <label v-else-if="selecting && !adding.has(itemId) && !added.has(itemId)" class="review-choice">
    <input v-model="selected" type="checkbox" :value="itemId" :aria-label="tr('Chọn {0}', [title])"
      :disabled="disabled || !canSelectItem(itemId)" />
    {{ tr('Chọn') }}
  </label>
  <button v-else class="text-button" type="button" :disabled="disabled || adding.has(itemId) || added.has(itemId)"
    @click="addOne(itemId, title)">
    {{ added.has(itemId) ? tr('Đã có trong bộ ôn') : adding.has(itemId) ? tr('Đang thêm…') : tr('Thêm vào bộ ôn') }}
  </button>
</template>

<style scoped>
.review-choice { display: flex; align-items: center; gap: 8px; min-height: 44px; cursor: pointer; }
.review-choice input { width: 18px; height: 18px; margin: 0; accent-color: #1e2a4a; }
</style>
