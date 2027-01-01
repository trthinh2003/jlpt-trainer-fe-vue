<script setup lang="ts">
import type { Hero, Look } from '@/features/characters/avatars'
import { say } from '@/features/path/text'
import RubyText from '@/shared/components/RubyText.vue'
import { tr } from '@/shared/i18n'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { cast, type PersonId } from './cast'
import { createFingers, ring, type Stick } from './fingers'
import { codeOf, createWalkingKeys } from './keys'
import MiniMap, { type Mark } from './MiniMap.vue'
import { places, type PlaceId } from './places'
import { stages } from './scene/stages'
import type { Cover, Tag, Target, TownScene } from './scene/townScene'
import type { Manner, Talk } from './talks'

const props = defineProps<{
  place: PlaceId; talks: Talk[]; hero: Hero; look: Look; talking: PersonId | null; met: PersonId[]; calm: boolean; cover: Cover
  /** What is left to do in the street, if anything. */
  errand?: Talk['errand']
}>()
const emit = defineEmits<{ reach: [target: Target]; step: []; rumble: [level: number]; ready: []; lost: [] }>()
const canvas = useTemplateRef('canvas')
const town = useTemplateRef('town')
const map = useTemplateRef('map')
const tags = useTemplateRef<HTMLButtonElement[]>('tags')
const near = ref<Target | null>(null)
const far = ref<PersonId[]>([])
const ready = ref(false)
/** The pointer is hidden and every move of the mouse turns the camera. */
const grabbed = ref(false)
/** Whether the last move came from a mouse. Phones with a stylus claim to have a mouse too, so only real use counts. */
const mouse = ref(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
/** Some browsers do not hand over the pointer. Then it turns the camera while it moves over the street. */
const loose = ref(false)
let scene: TownScene | undefined
let closed = false
let walking = 0
const keys = createWalkingKeys()
const rushing = ref(false), strolling = ref(false)
const stick = ref<Stick>()
/** The player has found out how to walk and look around by touch. */
const learnt = ref(false)
const { people, errandAt } = stages[props.place].plan
const marks = computed<Mark[]>(() => [
  ...props.talks.map(({ who }) => ({ id: who, x: people[who]!.x, z: people[who]!.z, met: props.met.includes(who) })),
  ...(props.errand && errandAt ? [{ id: 'errand' as const, ...errandAt, met: false }] : []),
])

function tag(id: PersonId, at: Tag | null) {
  const element = tags.value?.find(item => item.dataset.id === id)
  if (!element) return
  element.style.visibility = at ? 'visible' : 'hidden'
  if (!at) return
  element.style.transform = `translate(${at.x}px,${at.y}px) translate(-50%,-100%) scale(${at.size})`
  element.style.zIndex = String(at.depth)
  if (far.value.includes(id) !== at.far) far.value = at.far ? [...far.value, id] : far.value.filter(other => other !== id)
}

/** Takes the pointer, so moving the mouse is enough to look around. */
function grab() {
  if (!mouse.value || grabbed.value || props.talking || closed) return
  if (!canvas.value?.requestPointerLock) return refused()
  // Older browsers return nothing and only send the error event.
  void Promise.resolve(canvas.value.requestPointerLock()).catch(() => {})
}
function refused() {
  if (!mouse.value) return
  loose.value = true
  scene?.setMouse(true)
}
const release = () => { if (document.pointerLockElement === canvas.value) document.exitPointerLock() }
function lockChanged() {
  grabbed.value = !!canvas.value && document.pointerLockElement === canvas.value
  if (grabbed.value) loose.value = false
  if (grabbed.value && mouse.value) {
    fingers.clear()
    felt()
  }
  // A conversation or a finger came while the browser was still asking for it.
  if (grabbed.value && (props.talking || !mouse.value)) release()
  scene?.setMouse(grabbed.value || loose.value)
}
function pan(event: MouseEvent) {
  if (!mouse.value || !grabbed.value && !(loose.value && !event.buttons)) return
  // A few mice report one huge jump now and then.
  const limit = (pixels: number) => Math.max(-150, Math.min(150, pixels))
  scene?.turn(limit(event.movementX) * .0028, limit(event.movementY) * .0022)
}

const fingers = createFingers((dx, dy) => scene?.turn(dx * .0065, dy * .0045), ratio => scene?.zoom(ratio))
/** Below this many pixels it is a tap. */
const slip = 8
let swiped = 0
function felt() {
  stick.value = fingers.stick
  scene?.hold(fingers.looking)
}
function letGo() {
  keys.clear()
  rushing.value = false
  fingers.clear()
  felt()
}
/** A mouse looks around from everywhere. */
const area = ({ pointerType }: PointerEvent) => pointerType === 'mouse' ? { width: 0, height: 0 } : { width: town.value!.clientWidth, height: town.value!.clientHeight }
const notice = ({ pointerType }: PointerEvent) => { mouse.value = pointerType === 'mouse' }
function press(event: PointerEvent) {
  if (props.talking) return
  if (event.pointerType === 'mouse') {
    // Taking the pointer now would swallow the click on a button. The click takes it instead.
    if (!(event.target as Element).closest('button')) grab()
    if (grabbed.value) return
  } else release()
  // The first finger of a touch: whatever is still held has lost its end.
  if (event.isPrimary) fingers.clear()
  fingers.press(event.pointerId, event.clientX, event.clientY, area(event))
  felt()
}
function slide(event: PointerEvent) {
  const { pointerId: id, pointerType: type } = event
  if (type === 'mouse') mouse.value = true
  // A mouse or a pen also moves without touching.
  if (props.talking || type !== 'touch' && !event.buttons || type === 'mouse' && grabbed.value) return
  if (!fingers.has(id) && !town.value!.contains(event.target as Node)) return
  const before = fingers.moved(id)
  fingers.move(id, event.clientX, event.clientY, area(event))
  const now = fingers.moved(id)
  if (now > 40 && type !== 'mouse') learnt.value = true
  felt()
  if (before <= slip && now > slip) town.value!.setPointerCapture(id)
}
function lift(event: PointerEvent) {
  if (!fingers.has(event.pointerId)) return
  const tapped = event.type === 'pointerup' && fingers.moved(event.pointerId) <= slip
  fingers.lift(event.pointerId)
  felt()
  if (!tapped) swiped = event.timeStamp
  // Browsers send no click for a finger that taps while another one walks.
  else if (!event.isPrimary && event.target instanceof Element) event.target.closest('button')?.click()
}
function wheel({ deltaY, ctrlKey }: WheelEvent) {
  if (!ctrlKey) scene?.zoom(Math.exp(Math.max(-120, Math.min(120, deltaY)) * .0012))
}

/** Goes up to somebody or something, and then begins. */
function approach(target: Target) {
  if (props.talking) return
  // Whoever still holds a direction would call this off at once.
  keys.clear()
  fingers.stay()
  felt()
  scene?.goTo(target)
  grab()
}
/** A swipe that began on a name looks around and leaves that person alone. */
const tap = (target: Target, event: MouseEvent) => { if (!event.detail || event.timeStamp - swiped > 60) approach(target) }
function keydown(event: KeyboardEvent) {
  rushing.value = event.shiftKey
  if (event.ctrlKey || event.altKey || event.metaKey || props.talking) return
  if (event.key === 'Tab') return release()
  if (codeOf(event) === 'KeyE') {
    if (!event.repeat && near.value) approach(near.value)
  } else if (codeOf(event) === 'KeyC') {
    if (!event.repeat) strolling.value = !strolling.value
  } else if (!keys.press(event, performance.now())) return
  event.preventDefault()
}
function keyup(event: KeyboardEvent) {
  rushing.value = event.shiftKey
  keys.release(event)
}
function move() {
  walking = requestAnimationFrame(move)
  const [x, y] = keys.direction(performance.now())
  if (x || y) scene?.walk(x, y, rushing.value ? 3 : strolling.value ? 1 : 2)
  else scene?.walk(stick.value?.dx ?? 0, -(stick.value?.dy ?? 0), stick.value?.tempo ?? 0)
}
const listeners: [EventTarget, string, EventListener][] = [
  [document, 'pointerlockchange', lockChanged], [document, 'pointerlockerror', refused], [document, 'visibilitychange', letGo],
  [window, 'keydown', keydown as EventListener], [window, 'keyup', keyup as EventListener], [window, 'blur', letGo], [window, 'resize', letGo],
  [window, 'pointerdown', notice as EventListener], [window, 'pointermove', slide as EventListener], [window, 'pointerup', lift as EventListener], [window, 'pointercancel', lift as EventListener],
]

onMounted(async () => {
  for (const [target, type, listener] of listeners) target.addEventListener(type, listener, type === 'pointerdown')
  grab()
  try {
    const { createTownScene } = await import('./scene/townScene')
    if (closed) return
    const built = await createTownScene(canvas.value!, props.place, props.hero, props.look, {
      tag, near: target => { near.value = target }, arrive: target => emit('reach', target), step: () => emit('step'), moved: (at, facing, view) => map.value?.show(at, facing, view), rumble: level => emit('rumble', level), lost: () => emit('lost'),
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
  for (const [target, type, listener] of listeners) target.removeEventListener(type, listener, type === 'pointerdown')
  scene?.dispose()
  scene = undefined
})
watch(() => props.talking, (id) => {
  letGo()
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
  <div ref="town" class="town" :class="{ touch: !mouse }" @pointerdown="press" @wheel.passive="wheel" @contextmenu.prevent>
    <canvas ref="canvas" role="img" :aria-label="tr(places[place].title)" @mousemove="pan"></canvas>
    <div v-show="ready && !talking" class="tags">
      <button v-for="{ who, task } in talks" :key="who" ref="tags" type="button" :data-id="who" :class="{ met: met.includes(who), near: near === who }" @click="tap(who, $event)">
        <b><RubyText :text="cast[who].name" /></b>
        <span v-if="met.includes(who)">{{ tr('Đã nói chuyện') }}</span>
        <span v-else-if="!far.includes(who)">{{ say(task) }}</span>
      </button>
    </div>
    <template v-if="ready && !talking">
      <MiniMap ref="map" class="map" :place="place" :marks="marks" />
      <button v-if="near" type="button" class="prompt" @click="tap(near, $event)">
        <kbd>E</kbd>
        <template v-if="near === 'errand'">{{ errand && say(errand.action) }}</template>
        <template v-else>{{ tr('Nói chuyện với') }} <RubyText :text="cast[near].name" :kana="false" /></template>
      </button>
      <p v-if="mouse" class="help">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {{ strolling ? tr('đi bộ') : tr('chạy') }}</span>
        <span><kbd>Shift</kbd> {{ tr('chạy nhanh') }}</span>
        <span><kbd>C</kbd> {{ strolling ? tr('chạy') : tr('đi bộ') }}</span>
        <span v-if="grabbed || loose">{{ tr('Di chuột để nhìn quanh') }}<template v-if="grabbed"> · <kbd>Esc</kbd> {{ tr('hiện con trỏ') }}</template></span>
        <span v-else>{{ tr('Bấm vào phố để nhìn quanh bằng chuột') }}</span>
      </p>
      <template v-else>
        <p v-if="!learnt" class="help">{{ tr('Kéo bên trái để đi, vuốt chỗ khác để nhìn quanh') }}</p>
        <div class="stick" :class="{ held: stick, dash: stick?.tempo === 3 }" :style="stick && { left: `${stick.x - ring}px`, top: `${stick.y - ring}px`, bottom: 'auto' }" aria-hidden="true">
          <i :style="{ transform: `translate(${stick?.dx ?? 0}px,${stick?.dy ?? 0}px)` }"></i>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.town, canvas, .tags { position:absolute; inset:0 }
.town { overflow:hidden; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none }
.town, .town * { touch-action:none }
canvas { display:block; width:100%; height:100% }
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
  border:0; border-radius:26px; background:#b7282e; color:white; font-weight:700; white-space:nowrap; box-shadow:0 6px 20px #1a123f66; animation:rise .2s ease-out;
}
@keyframes rise { from { opacity:0; transform:translate(-50%,10px) } }
button:focus-visible { outline:3px solid #ffcf55; outline-offset:2px }
kbd { display:inline-block; min-width:24px; margin-right:3px; padding:2px 6px; border-radius:7px; background:#fffdf7; color:#2a2340; font:700 13px/1.4 Nunito,sans-serif; text-align:center; box-shadow:0 2px #d8cbb8 }
.help { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); display:flex; flex-wrap:wrap; justify-content:center; gap:2px 18px; max-width:calc(100vw - 24px); margin:0; padding:5px 16px; border-radius:18px; background:#1d173ab8; color:white; font-size:13px; pointer-events:none }
.help span { white-space:nowrap }
.stick { position:absolute; left:max(26px,env(safe-area-inset-left)); bottom:max(26px,env(safe-area-inset-bottom)); width:108px; height:108px; border:2px solid #ffffffb0; border-radius:50%; background:#ffffff33; pointer-events:none; opacity:.6 }
.stick i { position:absolute; inset:31px; border-radius:50%; background:#fffdf7; box-shadow:0 3px 10px #1a123f4d }
.held { opacity:1 }
.dash { border-color:#ffcf55; box-shadow:0 0 0 5px #ffcf5566 }
.map { position:absolute; top:max(64px,calc(env(safe-area-inset-top) + 54px)); right:max(12px,env(safe-area-inset-right)); width:150px; height:150px }
.touch .prompt { left:auto; right:max(18px,env(safe-area-inset-right)); bottom:max(52px,env(safe-area-inset-bottom)); transform:none; animation:none }
.touch .prompt kbd { display:none }
.touch .help { bottom:max(150px,calc(env(safe-area-inset-bottom) + 146px)); width:max-content; text-align:center }
@media(max-width:900px), (max-height:540px) { .map { width:108px; height:108px } }
@media(max-height:540px) { .touch .help { bottom:14px } }
@media(max-width:600px) { .prompt { max-width:calc(100vw - 172px); padding:8px 16px; white-space:normal } }
@media(prefers-reduced-motion:reduce) { .prompt { animation:none } }
</style>
