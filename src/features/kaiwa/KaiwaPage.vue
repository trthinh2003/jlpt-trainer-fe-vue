<script setup lang="ts">
import { useSession } from '@/features/auth/store/session'
import { useSignInLink } from '@/features/auth/useSignInLink'
import { useAvatar } from '@/features/characters/avatars'
import HeroPicker from '@/features/characters/HeroPicker.vue'
import { say } from '@/features/path/text'
import LockIcon from '@/shared/components/LockIcon.vue'
import RubyText from '@/shared/components/RubyText.vue'
import { enterOnTouch } from '@/shared/fullscreen'
import { guestId } from '@/shared/guest'
import { tr } from '@/shared/i18n'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { cast } from './cast'
import { guestTalk, guestTalkRoute } from './guest'
import { useTalkLevel, type TalkChoice } from './level'
import { picture } from './pictures'
import { placeIds, places } from './places'
import { useProgress } from './progress'
import { choose } from './talks'

const { currentUser } = useSession()
const { avatar } = useAvatar()
const userId = currentUser.value?.userId ?? guestId
const guest = userId === guestId
const signIn = useSignInLink()
const { progress, unsaved, retry } = useProgress(userId)
const level = useTalkLevel(userId)
const levels = (): { value: TalkChoice; label: string }[] => [{ value: 5, label: 'N5' }, { value: 4, label: 'N4' }, { value: 'mix', label: tr('Trộn') }]
const route = useRoute()
const router = useRouter()
const place = computed(() => placeIds.find(id => id === route.query.place) ?? 'station')
const isDone = (id: string) => progress.value.slips[id] !== undefined
const visits = computed(() => placeIds.map((id) => {
  const people = choose(places[id].people, level.value, isDone)
  return { id, people, met: people.filter(talk => isDone(talk.id)).length }
}))
const visit = computed(() => visits.value.find(({ id }) => id === place.value)!)
function result(id: string) {
  const slips = progress.value.slips[id]
  if (slips === undefined) return ''
  return slips ? tr('Đã xong, thử lại {0} lần', [slips]) : tr('Đã xong, tự nhiên cả bài')
}
</script>

<template>
  <main class="content kaiwa">
    <header>
      <div>
        <h1>{{ tr('Hội thoại') }}</h1>
        <p>{{ tr('Đi dạo, bắt chuyện và chọn câu nghe tự nhiên nhất. Chọn chưa khéo thì người ta vẫn vui vẻ, và bạn biết vì sao.') }}</p>
      </div>
      <fieldset class="levels">
        <legend>{{ tr('Cấp của cuộc nói chuyện') }}</legend>
        <label v-for="{ value, label } in levels()" :key="value"><input v-model="level" type="radio" name="talk-level" :value="value"><span>{{ label }}</span></label>
      </fieldset>
    </header>

    <div class="places" role="group" :aria-label="tr('Chọn cảnh')">
      <button v-for="{ id, people, met } in visits" :key="id" type="button" :aria-pressed="id === place" @click="router.replace({ query: { place: id } })">
        <img :src="picture(id)" width="1600" height="900" alt="">
        <span><b>{{ tr(places[id].title) }}</b><small>{{ met }}/{{ people.length }}</small></span>
      </button>
    </div>

    <section class="poster">
      <img :src="picture(place)" width="1600" height="900" alt="">
      <div>
        <h2>{{ tr(places[place].title) }}</h2>
        <p>{{ tr(places[place].note) }}</p>
        <template v-if="guest">
          <RouterLink class="go" :to="guestTalkRoute">{{ tr('Nói chuyện thử') }}</RouterLink>
          <RouterLink class="light" :to="signIn">{{ tr('Đăng nhập để ra phố 3D') }}</RouterLink>
        </template>
        <template v-else>
          <RouterLink class="go" :to="{ name: `kaiwa-${place}` }" @click="enterOnTouch">{{ tr('Đi dạo') }}</RouterLink>
          <RouterLink class="light" :to="{ name: `kaiwa-${place}`, query: { view: 'flat' } }">{{ tr('Bản 2D nhẹ máy') }}</RouterLink>
        </template>
      </div>
    </section>

    <section>
      <h2>{{ tr('Người ở đây') }} <small>{{ visit.met }}/{{ visit.people.length }}</small></h2>
      <p v-if="guest" class="muted">{{ tr('Bạn nói thử được với nhân viên cửa hàng. Đăng nhập để gặp những người còn lại.') }}</p>
      <p v-else class="muted">{{ tr('Gặp họ khi đi dạo, hoặc chọn một người để luyện riêng cuộc nói chuyện đó.') }}</p>
      <p v-if="unsaved" class="error" role="alert">
        {{ tr('Chưa lưu được vào tài khoản. Kết quả vẫn nằm trên máy này.') }}
        <button type="button" class="text-button" @click="retry">{{ tr('Thử lại') }}</button>
      </p>
      <ul class="people">
        <li v-for="{ id, who, level: difficulty, task } in visit.people" :key="id">
          <RouterLink :to="{ name: `kaiwa-${place}`, query: { view: 'flat', with: id } }" :class="{ met: isDone(id) }">
            <span class="photo"><img :src="picture(who)" width="384" height="384" alt="" loading="lazy"></span>
            <span>
              <b><RubyText :text="cast[who].name" /> <LockIcon v-if="guest && id !== guestTalk" /></b>
              <small>{{ say(cast[who].role) }}<template v-if="level === 'mix'"> · N{{ difficulty }}</template></small>
              <span class="task">{{ say(task) }}</span>
              <small v-if="isDone(id)" class="done">✓ {{ result(id) }}</small>
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="dresser">
      <h2>{{ tr('Nhân vật của bạn') }}</h2>
      <HeroPicker v-model="avatar" />
    </section>
  </main>
</template>

<style scoped>
.kaiwa { max-width:1000px }
header { display:flex; flex-wrap:wrap; align-items:end; justify-content:space-between; gap:12px 32px; margin-bottom:20px }
header > div { flex:1 1 420px; max-width:60ch }
header p { margin:0; line-height:1.6 }
.levels { display:flex; flex-wrap:wrap; gap:6px; margin:0; padding:0; border:0 }
legend { margin-bottom:6px; padding:0; color:#665d78; font-size:14px }
.levels label { position:relative; cursor:pointer }
.levels input { position:absolute; opacity:0 }
.levels span { display:grid; place-items:center; min-width:64px; min-height:44px; padding:0 16px; border:1px solid #d7cdbd; border-radius:22px; background:#fffdf8; font-weight:700 }
.levels :checked + span { border-color:#b7282e; background:#b7282e; color:white }
.levels :focus-visible + span { outline:3px solid #137876; outline-offset:2px }
.places { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr)); gap:12px; margin-bottom:16px }
.places button { overflow:hidden; padding:0; border:2px solid #e0d5c6; border-radius:16px; background:#fffdf8; color:inherit; text-align:left }
.places button:hover { border-color:#b7282e }
.places [aria-pressed=true] { border-color:#b7282e; box-shadow:0 0 0 1px #b7282e }
.places img { display:block; width:100%; height:auto; aspect-ratio:16/7; object-fit:cover; object-position:50% 62% }
.places span { display:flex; align-items:baseline; justify-content:space-between; gap:8px; padding:8px 14px 10px }
.places small { color:#665d78; font-weight:700 }
section + section { margin-top:36px }
.poster { display:grid; grid-template-columns:1fr 1.45fr; align-items:center; overflow:hidden; border:1px solid #e0d5c6; border-radius:22px; background:#fffcf6 }
.poster img { order:1; display:block; width:100%; height:100%; min-height:360px; object-fit:cover; object-position:50% 70% }
.poster div { padding:clamp(18px,3vw,36px) }
h1 { margin:0 0 6px; font-size:clamp(28px,4vw,40px) }
.poster h2 { margin:0 0 10px; font-size:clamp(24px,3vw,32px) }
.poster p { margin:0 0 20px; line-height:1.65 }
.go, .light { display:flex; align-items:center; justify-content:center; width:max-content; min-height:48px; text-decoration:none }
.go { padding:0 40px; border-radius:24px; background:#b7282e; color:white; font-size:18px; font-weight:700 }
.go:hover { background:#9d1f25 }
.light { margin-top:6px; text-decoration:underline; text-underline-offset:3px }
h2 { margin:0 0 4px; font-size:1.4rem }
h2 small { margin-left:6px; color:#665d78; font:700 1rem Nunito,sans-serif }
.people { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr)); gap:12px; margin:14px 0 0; padding:0; list-style:none }
.people a { display:flex; align-items:center; gap:14px; height:100%; padding:8px 14px 8px 8px; border:1px solid #e0d5c6; border-radius:18px; background:#fffdf8; text-decoration:none }
.people a:hover { border-color:#b7282e; background:#fff }
.people span { display:block }
.people .photo { flex:none; width:96px; height:96px; overflow:hidden; border-radius:14px; background:linear-gradient(#d5ecfb,#fdeede) }
.people img { display:block; width:150%; height:auto; margin-left:-25% }
.people b { font-size:17px; line-height:1.9 }
.people b span { display:inline }
.people small { display:block; color:#665d78; font-size:13px }
.task { line-height:1.4 }
.people .done { color:#0d5a4b; font-weight:700 }
.met { background:#f3faf6 }
.dresser :deep(button) { border:1px solid #d7cdbd; border-radius:14px; font-weight:700 }
@media(max-width:760px) {
  .places { grid-template-columns:repeat(auto-fill,minmax(145px,1fr)) }
  .places span { padding:6px 10px 8px }
  .poster { grid-template-columns:minmax(0,1fr) }
  .poster img { order:0; min-height:0; aspect-ratio:3/2 }
}
</style>
