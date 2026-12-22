import { createApp } from 'vue'
import App from './app/App.vue'
import { recoverFromStaleChunk } from './app/chunkRecovery'
import { router } from './app/router'
import { applyStoredSession, clearSession, getToken } from './features/auth/store/session'
import { configureHttpSession } from './shared/api/http'
import './styles/main.css'

function returnToLogin(): void {
  const { meta, fullPath } = router.currentRoute.value
  if (meta.requiresAuth) void router.replace({ name: 'login', query: { redirect: fullPath } })
}

configureHttpSession({
  getToken,
  onUnauthorized: () => {
    clearSession()
    returnToLogin()
  },
})

window.addEventListener('storage', (event) => {
  const change = applyStoredSession(event)
  if (change === 'signed-out') returnToLogin()
  // Reload so data from the previous account does not stay on screen.
  else if (change === 'switched') window.location.assign('/')
})

router.onError((error, to) => { recoverFromStaleChunk(error, to.fullPath) })

createApp(App).use(router).mount('#app')
