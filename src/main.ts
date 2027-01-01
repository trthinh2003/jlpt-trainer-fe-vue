import { createApp, watch } from 'vue'
import { i18n } from './shared/i18n'
import App from './app/App.vue'
import { recoverFromStaleChunk } from './app/chunkRecovery'
import { router } from './app/router'
import { adoptGuestWork } from './app/guestWork'
import { applyStoredSession, clearSession, currentAccount } from './features/auth/store/session'
import { configureHttpSession } from './shared/api/http'
import './styles/main.css'

function loginFromHere() {
  const { meta, fullPath } = router.currentRoute.value
  return meta.requiresAuth || meta.savesProgress ? { name: 'login', query: { redirect: fullPath } } : undefined
}

configureHttpSession({
  current: currentAccount,
  onUnauthorized: () => {
    clearSession()
    const login = loginFromHere()
    if (login) void router.replace(login)
  },
})

watch(() => currentAccount()?.userId, (userId) => { if (userId) adoptGuestWork(userId) }, { immediate: true, flush: 'sync' })

window.addEventListener('storage', (event) => {
  const change = applyStoredSession(event)
  if (!change) return
  // Loading the page again drops all that was read, chosen or still waiting for the previous person.
  const login = change === 'signed-out' ? loginFromHere() : undefined
  if (login) window.location.assign(router.resolve(login).href)
  else if (change === 'switched') window.location.assign('/')
  else window.location.reload()
})

router.onError((error, to) => { recoverFromStaleChunk(error, to.fullPath) })

createApp(App).use(i18n).use(router).mount('#app')
