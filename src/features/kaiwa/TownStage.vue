<script setup lang="ts">
import type { Hero, Look } from '@/features/characters/avatars'
import { say } from '@/features/path/text'
import RubyText from '@/shared/components/RubyText.vue'
import { tr } from '@/shared/i18n'
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { cast, type PersonId } from './cast'
import { codeOf, createWalkingKeys } from './keys'
import { places, type PlaceId } from './places'
import type { Cover, Tag, Target, TownScene } from './scene/townScene'
import type { Manner, Talk } from './talks'

const props = defineProps<{
  place: PlaceId; talks: Talk[]; hero: Hero; look: Look; talking: PersonId | null; met: PersonId[]; calm: boolean; cover: Cover
  /** What is left to do in the street, if anything. */
  errand?: Talk['errand']
}>()
const emit = defineEmits<{ reach: [target: Target]; step: []; rumble: [level: number]; ready: []; lost: [] }>()
const canvas = useTemplateRef('canvas')
const ring = useTemplateRef('ring')
const tags = useTemplateRef<HTMLButtonElement[]>('tags')
const near = ref<Target | null>(null)
const far = ref<PersonId[]>([])
const ready = ref(false)
/** The pointer is hidden and every move of the mouse turns the camera. */
const grabbed = ref(false)
const fine = window.matchMedia('(any-pointer: fine)').matches
const coarse = window.matchMedia('(any-pointer: coarse)').matches
/** Some browsers do not hand over the pointer. Then it turns the camera while it moves over the street. */
const loose = ref(false)
let scene: TownScene | undefined
let closed = false
let walking = 0
const keys = createWalkingKeys()
const stick = ref({ x: 0, y: 0 })

function tag(id: PersonId, at: Tag | null) {
  const element = tags.value?.find(item => item.dataset.id === id)
  if (!element) return
  element.style.visibility = at ? 'visible' : 'hidden'
  if (!at) return
  const { clientWidth, clientHeight } = canvas.value!
  element.style.transform = `translate(${at.x * clientWidth}px,${at.y * clientHeight}px) translate(-50%,-100%) scale(${at.size})`
  element.style.zIndex = String(at.depth)
  if (far.value.includes(id) !== at.far) far.value = at.far ? [...far.value, id] : far.value.filter(other => other !== id)
}

/** Takes the pointer, so moving the mouse is enough to look around. */
function grab() {
  if (!fine || grabbed.value || props.talking || closed) return
  if (!canvas.value?.requestPointerLock) return refused()
  // Older browsers return nothing and only send the error event.
  void Promise.resolve(canvas.value.requestPointerLock()).catch(() => {})
}
function refused() {
  loose.value = true
  scene?.setMouse(true)
}
const release = () => { if (document.pointerLockElement === canvas.value) document.exitPointerLock() }
function lockChanged() {
  grabbed.value = !!canvas.value && document.pointerLockElement === canvas.value
  if (grabbed.value) loose.value = false
  // Closed while the browser was still asking for it.
  if (grabbed.value && props.talking) release()
  scene?.setMouse(grabbed.value || loose.value)
}
function pan(event: MouseEvent) {
  if (!grabbed.value && !(loose.value && !event.buttons)) return
  // A few mice report one huge jump now and then.
  const limit = (pixels: number) => Math.max(-150, Math.min(150, pixels))
  scene?.turn(limit(event.movementX) * .0028, limit(event.movementY) * .0022)
}

let drag: { id: number; x: number; y: number } | undefined
function press(event: PointerEvent) {
  if (event.pointerType === 'mouse') grab()
  if (grabbed.value) return
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY }
  canvas.value!.setPointerCapture(event.pointerId)
}
function pull(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  scene?.turn((event.clientX - drag.x) * .0065, (event.clientY - drag.y) * .0045)
  drag.x = event.clientX
  drag.y = event.clientY
}
const drop = (event: PointerEvent) => { if (drag?.id === event.pointerId) drag = undefined }

function steer(event: PointerEvent) {
  const { left, top, width } = ring.value!.getBoundingClientRect()
  const half = width / 2
  const x = (event.clientX - left - half) / half, y = (event.clientY - top - half) / half
  const long = Math.max(1, Math.hypot(x, y))
  stick.value = { x: x / long, y: y / long }
}
function hold(event: PointerEvent) {
  ring.value!.setPointerCapture(event.pointerId)
  steer(event)
}
const slide = (event: PointerEvent) => { if (ring.value!.hasPointerCapture(event.pointerId)) steer(event) }
const centre = () => { stick.value = { x: 0, y: 0 } }

/** Goes up to somebody or something, and then begins. */
function approach(target: Target) {
  scene?.goTo(target)
  grab()
}
function keydown(event: KeyboardEvent) {
  if (event.ctrlKey || event.altKey || event.metaKey || props.talking) return
  if (event.key === 'Tab') return release()
  if (codeOf(event) === 'KeyE') {
    if (!event.repeat && near.value) approach(near.value)
  } else if (!keys.press(event, performance.now())) return
  event.preventDefault()
}
const keyup = (event: KeyboardEvent) => keys.release(event)
const letGo = () => keys.clear()
function move() {
  walking = requestAnimationFrame(move)
  const [x, y] = keys.direction(performance.now())
  scene?.walk(x + stick.value.x, y - stick.value.y)
}

onMounted(async () => {
  document.addEventListener('pointerlockchange', lockChanged)
  document.addEventListener('pointerlockerror', refused)
  window.addEventListener('keydown', keydown)
  window.addEventListener('keyup', keyup)
  window.addEventListener('blur', letGo)
  grab()
  try {
    const { createTownScene } = await import('./scene/townScene')
    if (closed) return
    const built = await createTownScene(canvas.value!, props.place, props.hero, props.look, {
      tag, near: target => { near.value = target }, arrive: target => emit('reach', target), step: () => emit('step'), rumble: level => emit('rumble', level), lost: () => emit('lost'),
    })
    if (closed) return built.dispose()
    scene = built
    scene.setCalm(props.calm)
    scene.setErrand(!!props.errand)
    scene.setMouse(grabbed.value || loose.value)
    ready.value = true
    move()
    emit('ready')
  } catch {
    if (!closed) emit('lost')
  }
})
onBeforeUnmount(() => {
  closed = true
  emit('rumble', 0)
  cancelAnimationFrame(walking)
  release()
  document.removeEventListener('pointerlockchange', lockChanged)
  document.removeEventListener('pointerlockerror', refused)
  window.removeEventListener('keydown', keydown)
  window.removeEventListener('keyup', keyup)
  window.removeEventListener('blur', letGo)
  scene?.dispose()
  scene = undefined
})
watch(() => props.talking, (id) => {
  keys.clear()
  centre()
  scene?.talk(id)
  if (id) release()
  else grab()
}, { flush: 'post' })
watch(() => props.calm, on => scene?.setCalm(on))
watch(() => props.errand, errand => scene?.setErrand(!!errand))
watch(() => props.cover, cover => scene?.setCover(cover))
defineExpose({ approach, act: (manner: Manner, answering: boolean) => scene?.act(manner, answering) })
</script>

<template>
  <div class="town">
    <canvas ref="canvas" role="img" :aria-label="tr(places[place].title)" @mousemove="pan"
      @pointerdown="press" @pointermove="pull" @pointerup="drop" @pointercancel="drop"></canvas>
    <div v-show="ready && !talking" class="tags">
      <button v-for="{ who, task } in talks" :key="who" ref="tags" type="button" :data-id="who" :class="{ met: met.includes(who), near: near === who }" @click="approach(who)">
        <b><RubyText :text="cast[who].name" /></b>
        <span v-if="met.includes(who)">{{ tr('Đã nói chuyện') }}</span>
        <span v-else-if="!far.includes(who)">{{ say(task) }}</span>
      </button>
    </div>
    <template v-if="ready && !talking">
      <button v-if="near" type="button" class="prompt" @click="approach(near)">
        <kbd>E</kbd>
        <template v-if="near === 'errand'">{{ errand && say(errand.action) }}</template>
        <template v-else>{{ tr('Nói chuyện với') }} <RubyText :text="cast[near].name" :kana="false" /></template>
      </button>
      <p v-if="fine" class="help">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {{ tr('đi') }}</span>
        <span v-if="grabbed || loose">{{ tr('Di chuột để nhìn quanh') }}<template v-if="grabbed"> · <kbd>Esc</kbd> {{ tr('hiện con trỏ') }}</template></span>
        <span v-else>{{ tr('Bấm vào phố để nhìn quanh bằng chuột') }}</span>
      </p>
      <div v-if="coarse" ref="ring" class="stick" aria-hidden="true" @pointerdown="hold" @pointermove="slide" @pointerup="centre" @pointercancel="centre">
        <i :style="{ transform: `translate(${stick.x * 36}px,${stick.y * 36}px)` }"></i>
      </div>
    </template>
  </div>
</template>

<style scoped>
.town, canvas, .tags { position:absolute; inset:0 }
.town { overflow:hidden; user-select:none; -webkit-user-select:none }
canvas { display:block; width:100%; height:100%; touch-action:none }
.tags { pointer-events:none; isolation:isolate; overflow:hidden }
.tags button {
  position:absolute; left:0; top:0; visibility:hidden; display:grid; justify-items:center; padding:1px 12px 4px; border:0; border-radius:12px; pointer-events:auto;
  background:#fffdf7ee; color:#2a2340; font-size:13px; line-height:1.35; white-space:nowrap; box-shadow:0 3px 10px #1a123f38; transform-origin:50% 100%;
}
.tags b { font-size:14px; line-height:1.9 }
.tags .met { background:#e2f4ecee; color:#0d5a4b }
.tags .near { box-shadow:0 0 0 2.5px #b7282e,0 3px 10px #1a123f38 }
.prompt {
  position:absolute; left:50%; bottom:max(64px,calc(env(safe-area-inset-bottom) + 24px)); transform:translateX(-50%); display:flex; align-items:center; gap:8px; min-height:50px; padding:0 22px;
  border:0; border-radius:26px; background:#b7282e; color:white; font-weight:700; white-space:nowrap; box-shadow:0 6px 20px #1a123f66; touch-action:manipulation; animation:rise .2s ease-out;
}
@keyframes rise { from { opacity:0; transform:translate(-50%,10px) } }
button:focus-visible { outline:3px solid #ffcf55; outline-offset:2px }
kbd { display:inline-block; min-width:24px; margin-right:3px; padding:2px 6px; border-radius:7px; background:#fffdf7; color:#2a2340; font:700 13px/1.4 Nunito,sans-serif; text-align:center; box-shadow:0 2px #d8cbb8 }
.help { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); display:flex; gap:18px; margin:0; padding:5px 16px; border-radius:18px; background:#1d173ab8; color:white; font-size:13px; white-space:nowrap; pointer-events:none }
.stick { position:absolute; left:max(22px,env(safe-area-inset-left)); bottom:max(22px,env(safe-area-inset-bottom)); width:116px; height:116px; border:2px solid #ffffffb0; border-radius:50%; background:#ffffff3d; touch-action:none }
.stick i { position:absolute; inset:34px; border-radius:50%; background:#fffdf7; box-shadow:0 3px 10px #1a123f4d }
@media(hover:none) {
  .prompt { left:auto; right:max(18px,env(safe-area-inset-right)); bottom:max(52px,env(safe-area-inset-bottom)); transform:none; animation:none }
  .prompt kbd, .help { display:none }
}
@media(max-width:600px) { .prompt { max-width:calc(100vw - 172px); padding:8px 16px; white-space:normal } }
@media(prefers-reduced-motion:reduce) { .prompt { animation:none } }
</style>
