<script setup lang="ts">
import { ref } from 'vue'
import { useSession } from '@/features/auth/store/session'
import { useRequest } from '@/shared/api/useRequest'
import { tr } from '@/shared/i18n'
import { addCards, type Addition, type StudyCard } from '../cards'

const { cards, compact } = defineProps<{ cards: StudyCard[]; compact?: boolean }>()
const { isAuthenticated } = useSession()
const request = useRequest()
const result = ref<Addition>()

function summary({ added, existing, missing }: Addition) {
  return [
    tr('Đã thêm {0} thẻ vào bộ ôn.', [added]),
    existing > 0 && tr('{0} thẻ đã có từ trước.', [existing]),
    missing.length > 0 && tr('Chưa có trong kho: {0}.', [missing.join('、')]),
  ].filter(Boolean).join(' ')
}
function add() {
  if (request.loading) return
  // The signal is not used, so the cards are still added after their lesson is left.
  void request.run(() => addCards(cards), done => {
    if (done.added + done.existing > 0) result.value = done
    else request.error = compact ? 'Thẻ này chưa có trong kho.' : 'Kho học liệu chưa có thẻ nào của bài này.'
  })
}
</script>

<template>
  <span v-if="isAuthenticated && compact" class="add">
    <span v-if="result" class="mark" role="status" :aria-label="tr('Đã có trong bộ ôn')" :title="tr('Đã có trong bộ ôn')">✓</span>
    <button v-else type="button" class="mark" :disabled="request.loading"
      :aria-label="tr('Thêm {0} vào bộ ôn', [cards[0].text])" :title="tr('Thêm vào bộ ôn')" @click="add">{{ request.loading ? '…' : '+' }}</button>
    <span v-if="request.error" class="error" role="alert">{{ request.error }}</span>
  </span>
  <div v-else-if="isAuthenticated" class="whole">
    <p v-if="result" role="status">✓ {{ summary(result) }}</p>
    <button v-else type="button" :disabled="request.loading" @click="add">
      {{ request.loading ? tr('Đang thêm thẻ…') : '+ ' + tr('Thêm cả bài vào bộ ôn') + ' (' + cards.length + ')' }}
    </button>
    <p v-if="request.error" class="error" role="alert">{{ request.error }}</p>
  </div>
</template>

<style scoped>
.add { display: inline-flex; align-items: center; flex-direction: row-reverse; gap: 6px; }
.mark { display: grid; place-items: center; flex: none; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; color: #135b51; font-size: 1.35rem; font-weight: 700; }
button.mark:hover { background: #e2f0e8; }
.add .error { font-size: .8rem; }
.whole p { margin: 0; color: #135b51; font-weight: 700; }
.whole p.error { color: #a52a2a; margin-top: 6px; }
.whole button { min-height: 44px; padding: 10px 18px; border: 2px dashed #9dbfb2; border-radius: 12px; background: #f2f8f4; color: #135b51; font-weight: 700; }
.whole button:hover { border-style: solid; }
button:focus-visible { outline: 3px solid #a63337; outline-offset: 2px; }
</style>
