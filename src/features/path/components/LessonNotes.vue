<script setup lang="ts">
import { defineAsyncComponent, ref } from 'vue'
import PronunciationButton from '@/shared/components/PronunciationButton.vue'
import { language, tr } from '@/shared/i18n'
import type { JlptLevel } from '@/shared/types/api'
import { art } from '../art'
import { grammarCards, kanjiCard, wordCard } from '../cards'
import type { Content, Point } from '../content/kit'
import { meaningOf, say, sayEither } from '../text'
import AddCards from './AddCards.vue'

defineProps<{ content: Content; level: JlptLevel }>()
const KanjiPracticePanel = defineAsyncComponent(() => import('@/features/kanji-drawing/components/KanjiPracticePanel.vue'))
const writing = ref('')
const picture = ({ card = [] }: Point) => art[[card].flat()[0]]
</script>

<template>
  <section v-if="content.kana" class="kana" :class="{ blends: content.kana.length === 33 }" :aria-label="tr('Bảng chữ')">
    <div v-for="([letter, other, sound], i) in content.kana" :key="i" :class="{ gap: !sound }">
      <template v-if="sound">
        <b lang="ja">{{ letter }}</b><span lang="ja">{{ other }}</span><small>{{ sound }}</small>
        <PronunciationButton :text="letter" :label="tr('âm {0}', [sound])" />
      </template>
    </div>
  </section>

  <section v-if="content.words">
    <h3>{{ content.kana ? tr('Đọc thử') : tr('Từ mới') }} <small>{{ content.words.length }}</small></h3>
    <ul class="words">
      <li v-for="word in content.words" :key="word[0] + word[1]">
        <img v-if="art[word[0]]" :src="art[word[0]]" alt="" width="240" height="240" />
        <PronunciationButton :text="word[1]" />
        <div class="word">
          <b lang="ja">{{ content.kana ? word[1] : word[0] }}</b>
          <span v-if="word[0] !== word[1]" class="reading" lang="ja">{{ content.kana ? word[0] : word[1] }}</span>
          <span v-if="word[4]" class="polite" lang="ja">{{ word[4] }}</span>
          <p>{{ meaningOf([word[2], word[3]]) }}</p>
        </div>
        <AddCards compact :cards="[wordCard(word)]" />
      </li>
    </ul>
  </section>

  <section v-if="content.kanji">
    <h3>Kanji <small>{{ content.kanji.length }}</small></h3>
    <ul class="kanji">
      <template v-for="[character, hanViet, readings, vi, en, sample, reading] in content.kanji" :key="character">
        <li>
          <button type="button" lang="ja" :aria-label="tr('Tập viết {0}', [character])" :title="tr('Tập viết')"
            :aria-expanded="writing === character" @click="writing = writing === character ? '' : character">{{ character }}</button>
          <div>
            <b>{{ language === 'vi' ? hanViet : meaningOf([vi, en]) }}</b>
            <span v-if="language === 'vi'"> · {{ meaningOf([vi, en]) }}</span>
            <small lang="ja">{{ readings }}</small>
            <small lang="ja">{{ sample }}（{{ reading }}）</small>
          </div>
          <AddCards compact :cards="[kanjiCard(character, level)]" />
        </li>
        <li v-if="writing === character" class="writing">
          <KanjiPracticePanel :character="character" :meaning="meaningOf([vi, en])" @close="writing = ''" />
        </li>
      </template>
    </ul>
  </section>

  <section v-if="content.points">
    <h3>{{ tr('Ngữ pháp') }} <small>{{ content.points.length }}</small></h3>
    <article v-for="point in content.points" :key="point.pattern" class="point">
      <header>
        <h4 lang="ja">{{ sayEither(point.pattern) }}</h4>
        <AddCards v-if="point.card" compact :cards="grammarCards(point, level)" />
      </header>
      <div class="explained">
        <img v-if="picture(point)" :src="picture(point)" alt="" width="240" height="240" />
        <div>
          <p>{{ say(point.note) }}</p>
          <table v-if="point.table">
            <tbody>
              <tr v-for="row in point.table" :key="row[0]">
                <th scope="row" lang="ja">{{ sayEither(row[0]) }}</th><td v-for="cell in row.slice(1)" :key="cell" lang="ja">{{ sayEither(cell) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div v-for="[ja, reading, vi, en] in point.examples" :key="ja" class="sentence">
        <PronunciationButton :text="ja" />
        <p><b lang="ja">{{ ja }}</b><small v-if="reading" lang="ja">{{ reading }}</small><span>{{ meaningOf([vi, en]) }}</span></p>
      </div>
    </article>
  </section>
</template>

<style scoped>
section { margin-top: 28px; }
h3 { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; font-size: 1.15rem; }
h3::after { content: ''; flex: 1; border-top: 1px solid #ded5c5; }
h3 small { padding: 1px 9px; border-radius: 20px; background: #fbe6d9; color: #993b29; font-size: .8rem; }
ul { list-style: none; margin: 0; padding: 0; }
p { margin: 0; }
small { color: #5d594d; }

.kana { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 10px; }
.kana.blends { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.kana > div { display: grid; justify-items: center; gap: 2px; padding: 10px 0; border-radius: 14px; background: #f5efe1; }
.kana > .gap { background: none; }
.kana b { font-size: clamp(1.35rem, 4vw, 2.2rem); color: #135b51; line-height: 1.2; }
.kana.blends b { font-size: clamp(1.3rem, 3vw, 1.7rem); }
.kana small { font-size: 1rem; font-weight: 700; color: #8e332d; }
.kana :deep(.pronunciation) { flex-direction: column; }
.kana :deep(.pronunciation-feedback:not(:empty)) { padding: 4px; }

.words { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr)); gap: 8px; }
.words li { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 12px; padding: 8px 6px 8px 10px; border: 1px solid #e8dfcf; border-radius: 14px; background: #fff; }
.words img { width: 76px; height: 76px; border-radius: 10px; }
.word { flex: 1; min-width: 120px; }
.word b { margin-right: 8px; font-size: 1.25rem; }
.reading { display: inline-block; margin-right: 8px; color: #5d594d; font-size: .95rem; }
.polite { display: inline-block; padding: 1px 8px; border-radius: 20px; background: #eaf3ee; color: #135b51; font-size: .8rem; }
.word p { line-height: 1.35; }

.kanji { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 280px), 1fr)); gap: 8px; }
.kanji li { display: flex; align-items: center; gap: 10px; padding: 8px; border: 1px solid #e8dfcf; border-radius: 14px; background: #fff; }
.kanji .writing { grid-column: 1 / -1; display: block; padding: 0 14px; }
.kanji li > div { flex: 1; min-width: 0; line-height: 1.35; }
.kanji li small { display: block; font-size: .85rem; }
.kanji li > button {
  flex: none; width: 62px; height: 62px; padding: 0; border: 1px solid #d9c9ae; border-radius: 8px; color: #18304a; font: 700 2.2rem "Shippori Mincho", serif;
  background: linear-gradient(#efe5d2, #efe5d2) center / 100% 1px no-repeat, linear-gradient(#efe5d2, #efe5d2) center / 1px 100% no-repeat, #fffdf7;
}
.kanji li > button:is(:hover, [aria-expanded=true]) { border-color: #b7282e; color: #b7282e; }
.kanji li > button:focus-visible { outline: 3px solid #a63337; outline-offset: 2px; }

.point { margin-bottom: 14px; padding: 12px 16px 16px; border: 1px solid #e8dfcf; border-radius: 16px; background: #fff; }
.point header { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; }
h4 { margin: 0; font-size: 1.2rem; color: #a62b2b; }
.explained { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 14px; }
.explained img { width: 132px; height: 132px; border-radius: 12px; }
.explained > div { flex: 1; min-width: min(100%, 220px); }
table { margin-top: 10px; border-collapse: collapse; font-size: .95rem; }
th, td { padding: 6px 14px 6px 0; text-align: left; border-bottom: 1px solid #efe7d8; font-weight: 400; vertical-align: top; }
th { font-weight: 700; }
.sentence { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
.sentence p { flex: 1; min-width: 180px; padding-left: 12px; border-left: 3px solid #c6e2d5; line-height: 1.45; }
.sentence b, .sentence small, .sentence span { display: block; }
.sentence b { font-size: 1.1rem; }
@media (max-width: 550px) {
  .kana { gap: 5px; }
  .kana.blends { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .point { padding: 8px 12px 14px; }
  .words img { width: 60px; height: 60px; }
  .explained img { width: 100px; height: 100px; }
}
</style>
