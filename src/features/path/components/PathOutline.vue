<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import LockIcon from '@/shared/components/LockIcon.vue'
import { tr } from '@/shared/i18n'
import type { Unit } from '../outline'
import type { PathProgress } from '../progress'
import { say } from '../text'

const { units, progress } = defineProps<{ units: Unit[]; progress: PathProgress; isLocked: (id: string) => boolean }>()
const emit = defineEmits<{ open: [id: string] }>()

const current = computed(() => units.find(unit => unit.lessons.some(({ id }) => id === progress.active))!)
const lesson = computed(() => current.value.lessons.find(({ id }) => id === progress.active)!)
const opened = ref(new Set([current.value.id]))
watch(current, unit => { opened.value.add(unit.id) })
// Only on narrow screens, where the list sits above the lesson.
const shown = ref(false)

const isDone = (id: string) => progress.lessons[id]?.completed === true
const done = (unit: Unit) => unit.lessons.filter(({ id }) => isDone(id)).length
const numbers = computed(() => new Map(units.flatMap(unit => unit.lessons).map(({ id }, i) => [id, i + 1])))

function toggle(id: string) {
  if (!opened.value.delete(id)) opened.value.add(id)
}
function choose(id: string) {
  shown.value = false
  emit('open', id)
}
</script>

<template>
  <nav class="outline" :class="{ shown }" :aria-label="tr('Chọn buổi học')">
    <button class="picker" type="button" :aria-expanded="shown" @click="shown = !shown">
      <span class="seal" :class="{ done: done(current) === current.lessons.length }" lang="ja" aria-hidden="true">{{ current.seal }}</span>
      <span class="name"><small>{{ say(current.title) }}</small><b>{{ say(lesson.title) }}</b></span>
      <span class="change">{{ shown ? tr('Đóng') : tr('Đổi bài') }}</span>
    </button>
    <ol>
      <li v-for="unit in units" :key="unit.id" :class="{ current: unit === current }">
        <button class="unit" type="button" :aria-expanded="opened.has(unit.id)" @click="toggle(unit.id)">
          <span class="seal" :class="{ done: done(unit) === unit.lessons.length }" lang="ja" aria-hidden="true">{{ unit.seal }}</span>
          <span class="name">
            <b>{{ say(unit.title) }}</b>
            <small>{{ done(unit) }}/{{ unit.lessons.length }}<template v-if="unit.minna"> · Minna {{ unit.minna }}</template></small>
          </span>
          <svg class="arrow" viewBox="0 0 12 8" width="12" height="8" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1.5 1.5 6 6l4.5-4.5" /></svg>
        </button>
        <ul v-if="opened.has(unit.id)">
          <li v-for="link in unit.lessons" :key="link.id">
            <button type="button" :aria-current="link.id === progress.active ? 'step' : undefined"
              :aria-label="tr('Buổi {0}', [numbers.get(link.id)]) + ' · ' + say(link.title) + (isLocked(link.id) ? ' · ' + tr('cần đăng nhập') : isDone(link.id) ? ' · ' + tr('Hoàn thành') : '')"
              @click="choose(link.id)">
              <span class="tick" :class="{ done: isDone(link.id) }" aria-hidden="true">{{ isDone(link.id) ? '✓' : numbers.get(link.id) }}</span>
              {{ say(link.title) }} <LockIcon v-if="isLocked(link.id)" class="lock" />
            </button>
          </li>
        </ul>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.outline { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; scrollbar-width: thin; padding: 3px; }
ol, ul { list-style: none; margin: 0; padding: 0; }
ol > li { position: relative; padding-bottom: 6px; }
/* The thread between seals. */
ol > li:not(:last-child)::before { content: ''; position: absolute; left: 28px; top: 54px; bottom: -8px; border-left: 2px dotted #d3c4ab; }
button { width: 100%; border: 0; background: none; color: #18304a; text-align: left; }
.unit, .picker { display: flex; align-items: center; gap: 12px; padding: 8px 6px; border-radius: 14px; }
.unit:hover { background: #f4ecdc; }
.name { flex: 1; min-width: 0; line-height: 1.3; }
.name small { display: block; color: #6b5f4a; font-size: .8rem; }
.seal { flex: none; display: grid; place-items: center; width: 46px; height: 46px; border: 2px solid #cdbfa6; border-radius: 12px; background: #fffdf7; color: #8b7a5c; font: 700 1.4rem "Shippori Mincho", serif; }
.current .seal, .picker .seal { border-color: #b7282e; color: #b7282e; }
.seal.done, .current .seal.done, .picker .seal.done { border-color: #b7282e; background: #b7282e; color: #fff8ec; transform: rotate(-5deg); }
.arrow { flex: none; transition: transform .2s; color: #8b7a5c; }
[aria-expanded=true] > .arrow { transform: rotate(180deg); }
ul { position: relative; margin: 2px 0 6px 56px; }
ul button { display: flex; align-items: center; gap: 10px; min-height: 42px; padding: 6px 10px; border-radius: 11px; font-size: .95rem; line-height: 1.3; }
ul button:hover { background: #f4ecdc; }
ul [aria-current] { background: #135b51; color: #fff; font-weight: 700; }
ul [aria-current]:hover { background: #135b51; }
.tick { flex: none; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: #eee6d6; color: #594939; font-size: .75rem; font-weight: 700; }
.lock { margin-left: auto; }
.tick.done { background: #c6f0de; color: #13554b; }
button:focus-visible { outline: 3px solid #a63337; outline-offset: 1px; }
.picker { display: none; }
@media (max-width: 800px) {
  .outline { position: static; max-height: none; overflow: visible; padding: 0; }
  .picker { display: flex; border: 1px solid #ded5c5; background: #faf8f1; padding: 8px 14px 8px 8px; }
  .change { color: #135b51; font-weight: 700; font-size: .875rem; white-space: nowrap; }
  ol { display: none; margin-top: 8px; padding: 6px; border: 1px solid #ded5c5; border-radius: 14px; background: #fffdf7; }
  .shown ol { display: block; }
  ul button { min-height: 46px; }
}
@media (prefers-reduced-motion: reduce) { .arrow { flex: none; transition: none; } }
</style>
