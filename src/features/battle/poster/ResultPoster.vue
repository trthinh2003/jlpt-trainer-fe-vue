<script setup lang="ts">
import { tr } from '@/shared/i18n'
import { onUnmounted, ref, shallowRef } from 'vue'
import type { Stat } from '../shared/battle'
import type { PosterScene } from './poster'

const props = defineProps<{
  scene: PosterScene
  game: string
  won: boolean
  /** Shown when the round was won. */
  victory: string
  remembered: string[]
  stats: Stat[]
  photograph: (won: boolean) => Promise<CanvasImageSource>
}>()

const picture = shallowRef<{ url: string; file: File; shareable: boolean }>()
const busy = ref(false)
const failed = ref(false)
let closed = false

function forget() {
  if (picture.value) URL.revokeObjectURL(picture.value.url)
}

async function make() {
  if (busy.value) return
  busy.value = true
  failed.value = false
  try {
    const { drawPoster } = await import('./poster')
    // Without WebGL the poster shows a word in place of the hero.
    const star = await props.photograph(props.won).catch(() => null)
    const blob = await drawPoster({
      scene: props.scene, game: props.game, stats: props.stats, star,
      headline: props.won ? props.victory : tr('Nhớ được {0} từ!', [props.remembered.length]),
      words: props.remembered,
    })
    if (closed) return
    const file = new File([blob], 'jlpt-trainer.jpg', { type: blob.type })
    forget()
    picture.value = { file, url: URL.createObjectURL(blob), shareable: !!navigator.canShare?.({ files: [file] }) }
  } catch {
    failed.value = true
  } finally {
    busy.value = false
  }
}

function share() {
  // Closing the share sheet also rejects, so there is nothing to report.
  if (picture.value) navigator.share({ files: [picture.value.file] }).catch(() => {})
}

onUnmounted(() => {
  closed = true
  forget()
})
</script>

<template>
  <div v-if="remembered.length" class="poster">
    <figure v-if="picture">
      <img :src="picture.url" width="1080" height="1350" :alt="tr('Ảnh kết quả vừa tạo')">
      <figcaption>
        <a :href="picture.url" :download="picture.file.name">{{ tr('Tải ảnh') }}</a>
        <button v-if="picture.shareable" type="button" @click="share">{{ tr('Chia sẻ') }}</button>
        <button type="button" :disabled="busy" @click="make">{{ tr('Vẽ lại') }}</button>
      </figcaption>
    </figure>
    <button v-else type="button" :disabled="busy" @click="make">{{ busy ? tr('Đang vẽ…') : tr('✨ Tạo ảnh kết quả') }}</button>
    <p v-if="failed" role="alert">{{ tr('Chưa tạo được ảnh. Hãy thử lại.') }}</p>
  </div>
</template>

<style scoped>
.poster { max-width:520px; margin:12px auto }
.poster > button { width:100% }
figure { margin:0 }
img { display:block; width:min(100%,300px); height:auto; margin:0 auto; border-radius:18px; box-shadow:0 8px 24px #4a2b5e40 }
figcaption { display:flex; flex-wrap:wrap; justify-content:center; gap:10px; margin-top:12px }
a { display:grid; place-items:center; min-height:46px; padding:0 22px; border-radius:14px; color:#fff; background:#126251; font-weight:700; text-decoration:none }
figcaption button { padding:0 22px }
</style>
