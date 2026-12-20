<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { reviewApi } from '@/features/review/api/review.api'
import { CardType } from '@/shared/types/api'
import { getErrorMessage } from '@/shared/api/http'
import { summarize, type BattleAnswer } from '../logic/battle'

const props = defineProps<{ answers: BattleAnswer[]; seconds: number }>()
const result = computed(() => summarize(props.answers))
const selected = ref(new Set<string>())
const statuses = ref<Record<string, string>>({})
const saving = ref(false)
const error = ref('')
const abort = new AbortController()
onUnmounted(() => abort.abort())

async function save() {
  if (!selected.value.size || saving.value) return
  saving.value = true
  error.value = ''
  try {
    const response = await reviewApi.addBatch(CardType.Vocab, [...selected.value], abort.signal)
    for (const id of response.addedIds) statuses.value[id] = 'Đã thêm'
    for (const id of response.alreadyAddedIds) statuses.value[id] = 'Đã có trong bộ ôn'
    for (const id of response.missingIds) statuses.value[id] = 'Đã gỡ khỏi kho'
    selected.value.clear()
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section aria-label="Kết quả trận đấu">
    <dl>
      <div><dt>Đúng</dt><dd>{{ result.correct }}/{{ result.total }}</dd></div>
      <div><dt>Chuỗi tốt nhất</dt><dd>{{ result.best }}</dd></div>
      <div><dt>Thời gian</dt><dd>{{ seconds }}s</dd></div>
    </dl>
    <p v-if="!result.total">Bạn chưa trả lời câu nào.</p>
    <p v-else-if="!result.mistakes.length">Bạn trả lời đúng tất cả các câu đã chọn!</p>
    <template v-else>
      <h2>Từ cần xem lại</h2>
      <ul>
        <li v-for="item in result.mistakes" :key="item.prompt">
          <strong lang="ja">{{ item.prompt }}</strong>
          <div><b>{{ item.meaning }}</b><small>Bạn chọn {{ item.choice }}</small></div>
          <template v-if="item.reviewVocabId">
            <small v-if="statuses[item.reviewVocabId]" role="status">{{ statuses[item.reviewVocabId] }}</small>
            <label v-else>
              <input type="checkbox" :checked="selected.has(item.reviewVocabId)"
                @change="($event.target as HTMLInputElement).checked ? selected.add(item.reviewVocabId) : selected.delete(item.reviewVocabId)"
                :disabled="saving" :aria-label="'Chọn ôn ' + item.prompt"> Chọn
            </label>
          </template>
        </li>
      </ul>
      <p v-if="error" role="alert">{{ error }}</p>
      <button v-if="selected.size" class="save" :disabled="saving" @click="save">
        {{ saving ? 'Đang thêm…' : 'Thêm vào bộ ôn (' + selected.size + ')' }}
      </button>
      <RouterLink v-if="Object.keys(statuses).length" :to="{name:'review'}">Mở bộ ôn</RouterLink>
    </template>
  </section>
</template>

<style scoped>
li > div { flex:1; min-width:0; overflow-wrap:anywhere }
li > small { max-width:32%; text-align:right }
label { display:flex; align-items:center; gap:4px; min-height:44px; font-size:14px; cursor:pointer }
input { width:19px; height:19px; accent-color:#126251 }
.save { width:100%; margin:8px 0 }
a { display:inline-block; padding:12px; color:#126251 }
section { max-width:520px; margin:0 auto }
dl { display:grid; grid-template-columns:1fr 1.25fr 1fr; background:#f4efe5; padding:10px 0; border-radius:14px }
dl div + div { border-left:1px solid #d7cdbd }
dt { font-size:13px }
dd { font-size:20px; margin:2px 0 0; font-weight:bold }
h2 { text-align:left; font-size:16px; margin:12px 0 4px }
ul { padding:0; margin:0; list-style:none }
li { display:flex; align-items:center; gap:14px; text-align:left; padding:8px 0; border-top:1px solid #eee4d6 }
strong { text-align:center; min-width:44px; font-size:26px }
b { color:#126251 }
small { display:block; color:#694e50 }
</style>
