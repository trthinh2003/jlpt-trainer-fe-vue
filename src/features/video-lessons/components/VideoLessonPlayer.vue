<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { ref } from 'vue'
import { hasStatus } from '@/shared/api/http'
import { useRequest } from '@/shared/api/useRequest'
import AppLoading from '@/shared/components/AppLoading.vue'
import { videoLessonsApi, type VideoLesson } from '../api/video-lessons.api'

const props = defineProps<{ lesson: VideoLesson }>()
const player = ref<HTMLVideoElement>()
const url = ref('')
const video = useRequest()
const unavailable = ref(false)
let position = 0

function loadVideo(): Promise<void> {
  url.value = ''
  return video.run((signal) => videoLessonsApi.playback(props.lesson.id, signal), (playback) => { url.value = playback.url }, (cause) => {
    unavailable.value = hasStatus(cause, 404)
    if (unavailable.value) video.error = 'Bài học đã được gỡ.'
  })
}

function rememberPosition(): void {
  const current = player.value?.currentTime
  if (current !== undefined && Number.isFinite(current)) position = current
}

function restorePosition(): void {
  if (player.value && position > 0) player.value.currentTime = Math.min(position, player.value.duration)
}

function playbackError(): void {
  rememberPosition()
  url.value = ''
  video.error = 'Video không phát được. Hãy tải lại để tiếp tục.'
}

void loadVideo()
</script>

<template>
  <section class="vocab-card video-lesson-player" :aria-label="tr('Trình phát bài học')">
    <h2>{{ lesson.title }}</h2>
    <p v-if="lesson.description" class="lesson-description">{{ lesson.description }}</p>
    <AppLoading v-if="video.loading" compact :label="tr('Đang tải video…')" />
    <div v-else-if="video.error">
      <p class="error" role="status">{{ video.error }}</p>
      <button v-if="!unavailable" class="text-button" type="button" @click="loadVideo">{{ tr('Tải lại video') }}</button>
    </div>
    <video v-else-if="url" ref="player" :src="url" :aria-label="lesson.title"
      controls playsinline preload="metadata" @error="playbackError"
      @timeupdate="rememberPosition" @loadedmetadata="restorePosition" />
  </section>
</template>

<style scoped>
.video-lesson-player { margin-bottom: 16px; }
.video-lesson-player h2, .lesson-description { overflow-wrap: anywhere; }
.lesson-description { white-space: pre-wrap; }
video { display: block; width: 100%; max-height: min(55vh, 550px); background: #171612; border-radius: 10px; }
</style>
