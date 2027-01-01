<script setup lang="ts">
import { guestTalk } from '@/features/kaiwa/guest'
import KanaVowels from '@/features/onboarding/components/KanaVowels.vue'
import { tr } from '@/shared/i18n'

const open = [
  { to: { name: 'vocabs' }, mark: '語', get title() { return tr('Kho từ vựng') }, get detail() { return tr('Nghĩa, câu ví dụ, hình và cách đọc.') } },
  { to: { name: 'kanjis' }, mark: '字', get title() { return tr('Kho kanji') }, get detail() { return tr('Tra bằng cách vẽ, luyện viết từng nét.') } },
  { to: { name: 'grammar' }, mark: '文', get title() { return tr('Kho ngữ pháp') }, get detail() { return tr('Mẫu câu theo cấp, kèm câu ví dụ.') } },
  { to: { name: 'current-path' }, mark: '道', get title() { return tr('Học thử lộ trình') }, get detail() { return tr('Buổi đầu của từng cấp, kèm luyện tập.') } },
  { to: { name: 'kaiwa-station', query: { view: 'flat', with: guestTalk } }, mark: '話', get title() { return tr('Nói chuyện thử') }, get detail() { return tr('Mua hai nắm cơm ở cửa hàng tiện lợi.') } },
]
const more = () => [
  tr('Trọn lộ trình, đổi máy vẫn học tiếp đúng chỗ'),
  tr('Bộ ôn cá nhân và nhắc thẻ đến hạn'),
  tr('Bài học qua audio và video'),
  tr('Trò chơi từ vựng, một mình hoặc với bạn bè'),
  tr('Bài luyện theo cấp và trang tiến độ'),
]
</script>

<template>
  <main class="home">
    <section class="hero">
      <div>
        <h1>{{ tr('Học tiếng Nhật, bắt đầu từ') }} <span lang="ja">あ</span></h1>
        <p>{{ tr('Xem kho từ vựng, kanji, ngữ pháp và học thử những buổi đầu. Chưa cần tài khoản.') }}</p>
        <div class="actions">
          <RouterLink class="go" :to="{ name: 'path', params: { level: 'n5' } }">{{ tr('Học thử buổi đầu') }}</RouterLink>
          <RouterLink class="light" :to="{ name: 'onboarding' }">{{ tr('Làm quiz tìm cấp của bạn') }}</RouterLink>
        </div>
      </div>
      <div class="taste">
        <h2>{{ tr('Bấm loa để nghe năm nguyên âm') }}</h2>
        <KanaVowels />
      </div>
    </section>

    <section>
      <h2>{{ tr('Mở sẵn cho mọi người') }}</h2>
      <ul class="open">
        <li v-for="item in open" :key="item.mark">
          <RouterLink :to="item.to">
            <span class="mark" lang="ja" aria-hidden="true">{{ item.mark }}</span>
            <span><b>{{ item.title }}</b><small>{{ item.detail }}</small></span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="more">
      <div>
        <h2>{{ tr('Đăng nhập để mở thêm') }}</h2>
        <ul><li v-for="item in more()" :key="item">{{ item }}</li></ul>
      </div>
      <div class="actions">
        <RouterLink class="go" :to="{ name: 'register' }">{{ tr('Tạo tài khoản') }}</RouterLink>
        <RouterLink class="light" :to="{ name: 'login' }">{{ tr('Mình đã có tài khoản') }}</RouterLink>
      </div>
    </section>
    <p class="credits"><RouterLink :to="{ name: 'credits' }">{{ tr('Ghi công') }}</RouterLink></p>
  </main>
</template>

<style scoped>
.home { max-width: 1100px; margin: 0 auto; padding: clamp(24px, 5vw, 56px) 24px 40px; line-height: 1.5; }
section + section { margin-top: clamp(32px, 5vw, 52px); }
.hero { display: grid; grid-template-columns: 1.15fr 1fr; align-items: center; gap: clamp(24px, 4vw, 56px); }
h1 { margin: 0 0 14px; font-size: clamp(2rem, 5vw, 3.1rem); line-height: 1.15; text-wrap: balance; }
h1 [lang=ja] { color: #b7282e; }
.hero p { margin: 0 0 22px; max-width: 46ch; font-size: 1.1rem; color: #4a4f63; }
.actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 22px; }
.actions a { display: inline-flex; align-items: center; min-height: 48px; font-weight: 700; }
.go { padding: 0 28px; border-radius: 24px; background: #b7282e; color: #fff; text-decoration: none; }
.go:hover { background: #9d1f25; }
.light { text-underline-offset: 4px; }
.taste { padding: clamp(18px, 2.5vw, 28px); border: 1px solid #ded5c5; border-radius: 22px; background: #fffdf7; box-shadow: 0 6px 0 #e6dece; }
.taste h2 { margin: 0 0 14px; font-size: 1.15rem; }
.taste :deep(ul) { margin: 0; grid-template-columns: repeat(5, minmax(0, 1fr)); }
h2 { margin: 0 0 14px; font-size: 1.45rem; }
.open { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.open a { display: flex; align-items: center; gap: 14px; height: 100%; padding: 12px 16px 12px 12px; border: 1px solid #ded5c5; border-radius: 18px; background: #fffdf8; text-decoration: none; }
.open a:hover { border-color: #b7282e; }
.mark { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 13px; background: #fbe6d9; color: #993b29; font: 700 1.5rem "Shippori Mincho", serif; }
.open small { display: block; color: #6b6558; font-size: .9rem; line-height: 1.35; }
.more { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px 40px; padding: clamp(20px, 3vw, 34px); border-radius: 22px; background: #1e2a4a; color: #fff8ec; }
.more ul { margin: 0; padding-left: 1.2em; }
.more li { margin: 4px 0; }
.credits { margin: 28px 0 0; font-size: 14px; text-align: center; color: #6b6558; }
.credits a { display: inline-block; padding: 8px; }
a:focus-visible { outline: 3px solid #137876; outline-offset: 3px; }
.more a:focus-visible { outline-color: #fff8ec; }
@media (max-width: 480px) { .taste { padding-inline: 12px; } .taste :deep(ul) { gap: 5px; } .taste :deep(li) { padding-inline: 2px; } }
@media (max-width: 820px) { .hero { grid-template-columns: minmax(0, 1fr); } .home { padding-inline: 16px; } }
</style>
