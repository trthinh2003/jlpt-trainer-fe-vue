<script setup lang="ts">
import { tr } from '@/shared/i18n'
const modes = [
  { name: 'battle', icon: '⚔️', get title() { return tr('Đấu từ vựng') }, get note() { return tr('Một mình đấu Yuki') } },
  { name: 'climb', icon: '🐒', get title() { return tr('Khỉ leo cây') }, get note() { return tr('Đúng một câu, lên một nấc') } },
  { name: 'lanterns', icon: '🏮', get title() { return tr('Lễ hội đèn lồng') }, get note() { return tr('Chạy đến nghĩa đúng') } },
  { name: 'race', icon: '🏎️', get title() { return tr('Đua xe từ vựng') }, get note() { return tr('Lái vào làn có nghĩa đúng') } },
  { name: 'garden', icon: '🌷', get title() { return tr('Vườn từ vựng') }, get note() { return tr('Thong thả, không tính giờ') } },
  { name: 'yatai', icon: '🍡', get title() { return tr('Quán đêm yêu quái') }, get note() { return tr('Nghe khách gọi món') } },
  { name: 'duel', icon: '🤝', get title() { return tr('Đấu bạn bè') }, get note() { return tr('Tạo hoặc nhập mã phòng') } },
]
</script>

<template>
  <nav :aria-label="tr('Chọn trò chơi')">
    <RouterLink v-for="mode in modes" :key="mode.name" :to="{ name: mode.name }">
      <span aria-hidden="true">{{ mode.icon }}</span>
      <b>{{ mode.title }}</b>
      <small>{{ mode.note }}</small>
    </RouterLink>
    <RouterLink class="talk" :to="{ name: 'kaiwa' }">
      <span aria-hidden="true">💬</span>
      <b>{{ tr('Nói chuyện ngoài phố') }}</b>
      <small>{{ tr('Chọn câu đáp tự nhiên') }}</small>
    </RouterLink>
  </nav>
</template>

<style scoped>
nav { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; max-width:780px; margin:0 auto 14px }
a { display:grid; justify-items:center; align-content:start; gap:2px; padding:10px 6px; min-height:44px; color:#302643; text-decoration:none; text-align:center; background:#fff; border:1px solid #d7cdbd; border-radius:14px; box-shadow:0 3px #e5d9c9 }
a:hover { background:#fff1d8 }
.router-link-exact-active { background:#e4f7f0; border-color:#147269; box-shadow:0 3px #b4dccf }
span { font-size:24px; line-height:1.2 }
b { font-size:15px }
small { font-size:12px; color:#694e50 }
.talk { background:#eef6fb; border-color:#bcd6e6 }
@media(max-width:460px) { b { font-size:13px } small { display:none } }
@media(min-width:760px) and (min-height:541px) {
  nav { grid-template-columns:repeat(8,minmax(0,1fr)); max-width:1080px }
}
</style>
