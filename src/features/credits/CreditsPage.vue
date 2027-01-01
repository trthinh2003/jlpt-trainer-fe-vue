<script setup lang="ts">
import { picture } from '@/features/battle/games/yatai/art'
import { guestNames, guests } from '@/features/battle/games/yatai/guests'
import { picture as portrait } from '@/features/kaiwa/pictures'
import { personIds, players, talks } from '@/features/kaiwa/talks'
import { say } from '@/features/path/text'
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
import { documents, lessonVoice, sections } from './credits'
</script>

<template>
  <main class="content credits">
    <div class="top">
      <RouterLink class="text-button" to="/">{{ tr('Về trang chính') }}</RouterLink>
      <LanguageSettings />
    </div>
    <h1>{{ tr('Ghi công') }}</h1>
    <p class="muted">{{ tr('JLPT Trainer có được là nhờ công sức của những người và dự án dưới đây.') }}</p>

    <section>
      <h2>{{ tr('Giọng đọc') }}</h2>
      <p>
        <a href="https://voicevox.hiroshiba.jp/" target="_blank" rel="noopener">VOICEVOX</a>
        · {{ tr('Giọng thu sẵn được tạo bằng phần mềm này. Không dùng các bản thu để huấn luyện máy học. Câu chưa có bản thu được đọc bằng giọng có sẵn trên máy bạn.') }}
      </p>
      <ul class="voices">
        <li>
          <span class="stamp" lang="ja" aria-hidden="true">声</span>
          <span>{{ tr('Bài học và thẻ từ') }}<a :href="lessonVoice.terms" target="_blank" rel="noopener">{{ lessonVoice.name }}</a></span>
        </li>
        <li v-for="name in guestNames" :key="name">
          <img :src="picture(name)" alt="" width="384" height="384" loading="lazy">
          <span>{{ say(guests[name].title) }}<a lang="ja" :href="guests[name].voice.terms" target="_blank" rel="noopener">{{ guests[name].voice.name }}</a></span>
        </li>
        <li v-for="id in personIds" :key="id">
          <img :src="portrait(id)" alt="" width="384" height="384" loading="lazy">
          <span>{{ say(talks[id].role) }}<a lang="ja" :href="talks[id].voice.terms" target="_blank" rel="noopener">{{ talks[id].voice.name }}</a></span>
        </li>
        <li v-for="{ title, mark, voice } in players" :key="mark">
          <span class="stamp" lang="ja" aria-hidden="true">{{ mark }}</span>
          <span>{{ say(title) }}<a lang="ja" :href="voice.terms" target="_blank" rel="noopener">{{ voice.name }}</a></span>
        </li>
      </ul>
    </section>

    <section v-for="{ title, intro, credits } in sections" :key="title[0]">
      <h2>{{ say(title) }}</h2>
      <p v-if="intro">{{ say(intro) }}</p>
      <ul class="sources">
        <li v-for="{ name, by, url, use, license } in credits" :key="name">
          <span><a :href="url" target="_blank" rel="noopener">{{ name }}</a><small v-if="by">{{ by }}</small></span>
          <span>{{ say(use) }}</span>
          <a v-if="license" class="license" :href="license[1]" target="_blank" rel="noopener">{{ license[0] }}</a>
        </li>
      </ul>
    </section>

    <section>
      <h2>{{ tr('Hình ảnh và âm thanh') }}</h2>
      <p>{{ tr('Nhân vật và cảnh 3D trong game được làm riêng cho JLPT Trainer. Nhạc nền do dự án tự soạn, tiếng động và nhạc cụ được tổng hợp ngay trong trình duyệt, không dùng file thu sẵn của bên khác. Tranh món ăn, tranh trong lộ trình, quiz đầu vào và phần lớn tranh từ vựng được tạo bằng công cụ sinh ảnh của OpenAI.') }}</p>
    </section>

    <section>
      <h2>{{ tr('Kỳ thi và giáo trình') }}</h2>
      <p>{{ tr('JLPT do Quỹ Giao lưu Quốc tế Nhật Bản (Japan Foundation) và Japan Educational Exchanges and Services tổ chức. Lộ trình N5 và N4 theo thứ tự bài của Minna no Nihongo, sách của 3A Corporation. Câu ví dụ và bài tập trong lộ trình là tự soạn. JLPT Trainer là dự án độc lập, không liên kết với các đơn vị này.') }}</p>
    </section>

    <section>
      <h2>{{ tr('Tài liệu chi tiết') }}</h2>
      <ul class="documents">
        <li v-for="[label, url] in documents" :key="url"><a :href="url" target="_blank" rel="noopener">{{ say(label) }}</a></li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.credits { max-width: 860px; }
.top { display: flex; justify-content: space-between; align-items: center; }
section { margin-top: 32px; }
h2 { margin: 0 0 8px; font-size: 1.3rem; }
p { max-width: 68ch; line-height: 1.6; }
ul { margin: 0; padding: 0; list-style: none; }
a { color: #852229; text-underline-offset: 3px; }
.voices { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.voices li { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid #e8dccf; border-radius: 12px; background: #fffdf8; }
.voices :is(img, .stamp) { flex: none; width: 52px; height: 52px; }
.voices img { object-fit: contain; }
.stamp { display: grid; place-items: center; border-radius: 50%; background: #1e2a4a; color: #fff8ec; font-size: 1.5rem; }
.voices a { display: block; font-size: .9rem; font-weight: 700; }
.sources li { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.4fr) 110px; gap: 4px 20px; padding: 12px 0; border-top: 1px solid #e8dccf; }
.sources a:first-child { font-weight: 700; }
small { display: block; color: #5b5560; }
.license { justify-self: end; font-size: .9rem; }
.documents a { display: inline-flex; align-items: center; min-height: 44px; }
@media (max-width: 640px) {
  .sources li { grid-template-columns: minmax(0, 1fr); }
  .license { justify-self: start; }
}
</style>
