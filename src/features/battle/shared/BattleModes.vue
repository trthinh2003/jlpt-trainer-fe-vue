<script setup lang="ts">
const modes = [
  { name: 'battle', icon: '⚔️', title: 'Đấu từ vựng', note: 'Một mình đấu Yuki' },
  { name: 'climb', icon: '🐒', title: 'Khỉ leo cây', note: 'Đúng một câu, lên một nấc' },
  { name: 'lanterns', icon: '🏮', title: 'Lễ hội đèn lồng', note: 'Chạy đến nghĩa đúng' },
  { name: 'duel', icon: '🤝', title: 'Đấu bạn bè', note: 'Tạo hoặc nhập mã phòng' },
]
</script>

<template>
  <nav aria-label="Chọn trò chơi">
    <RouterLink v-for="mode in modes" :key="mode.name" :to="{ name: mode.name }">
      <span aria-hidden="true">{{ mode.icon }}</span>
      <b>{{ mode.title }}</b>
      <small>{{ mode.note }}</small>
    </RouterLink>
  </nav>
</template>

<style scoped>
nav { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(130px,45%),1fr)); gap:8px; max-width:610px; margin:0 auto 14px }
a { display:grid; justify-items:center; align-content:start; gap:2px; padding:10px 6px; min-height:44px; color:#302643; text-decoration:none; text-align:center; background:#fff; border:1px solid #d7cdbd; border-radius:14px; box-shadow:0 3px #e5d9c9 }
a:hover { background:#fff1d8 }
.router-link-exact-active { background:#e4f7f0; border-color:#147269; box-shadow:0 3px #b4dccf }
span { font-size:24px; line-height:1.2 }
b { font-size:15px }
small { font-size:12px; color:#694e50 }
@media(max-width:460px) { b { font-size:13px } small { display:none } }
</style>
