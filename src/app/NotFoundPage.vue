<script setup lang="ts">
import LanguageSettings from '@/shared/components/LanguageSettings.vue'
import { tr } from '@/shared/i18n'
</script>

<template>
  <main class="content">
    <LanguageSettings style="float: right" />
    <h1>{{ tr('Không tìm thấy trang') }}</h1>
    <p class="muted">{{ tr('Đường dẫn này không tồn tại hoặc đã thay đổi.') }}</p>
    <RouterLink class="text-button" to="/">{{ tr('Về trang chính') }}</RouterLink>
  </main>
</template>
