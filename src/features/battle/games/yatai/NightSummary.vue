<script setup lang="ts">
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { meaningOf, say } from '@/features/path/text'
import { tr } from '@/shared/i18n'
import { recordedVoices } from '@/shared/recordings'
import { picture } from './art'
import { plain } from '@/shared/ruby'
import { guests } from './guests'
import type { Visit } from './night'
import RubyText from '@/shared/components/RubyText.vue'

defineProps<{ visits: Visit[] }>()
</script>

<template>
  <section :aria-label="tr('Khách tối nay')">
    <ul>
      <li v-for="{ guest, order, misses } in visits" :key="guest">
        <details>
          <summary>
            <img v-if="picture(guest)" :src="picture(guest)" alt="" width="384" height="384">
            <span class="who"><b>{{ say(guests[guest].title) }}</b><small :class="{ missed: misses }">{{ misses ? tr('Sai {0} lần', [misses]) : tr('Đúng ngay') }}</small></span>
            <span class="said"><RubyText :text="order.text" /><small>{{ meaningOf(order.meaning) }}</small></span>
          </summary>
          <p><RubyText :text="guests[guest].name" /> · {{ say(guests[guest].tale) }}<small v-if="recordedVoices.has(guest)">{{ tr('Giọng đọc') }} · <span lang="ja">{{ guests[guest].voice.name }}</span></small></p>
        </details>
        <PronunciationButton :text="plain(order.text)" :label="tr('câu gọi món')" :guest="guest" />
      </li>
    </ul>
    <p class="hint">{{ tr('Chạm vào từng khách để đọc chuyện kể.') }}</p>
  </section>
</template>

<style scoped>
section { max-width:640px; margin:0 auto }
ul { margin:0; padding:0; list-style:none; text-align:left }
li { display:flex; align-items:start; gap:8px; padding:8px 0; border-top:1px solid #eee4d6 }
details { flex:1; min-width:0 }
summary { display:grid; grid-template-columns:52px 88px minmax(0,1fr); align-items:center; gap:10px; cursor:pointer; list-style:none; border-radius:10px }
summary::-webkit-details-marker { display:none }
img { width:52px; height:52px; object-fit:contain }
.who { grid-column:2 }
.said { grid-column:3; font-size:16px; line-height:1.9 }
small { display:block; font-size:13px; line-height:1.4; color:#694e50 }
.who small { color:#126251; font-weight:700 }
.who .missed { color:#a0522d }
details p small { margin-top:6px }
details p { margin:8px 0 2px; padding:10px 14px; border-radius:12px; background:#fff3e2; font-size:14px }
.hint { font-size:13px; color:#694e50 }
@media(max-width:480px) {
  summary { grid-template-columns:44px minmax(0,1fr) }
  img { width:44px; height:44px }
  .said { grid-column:1 / -1 }
}
</style>
