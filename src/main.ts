import { createApp } from 'vue'
import App from './app/App.vue'
import { router } from './app/router'
import { clearSession, getToken } from './features/auth/store/session'
import { configureHttpSession } from './shared/api/http'
import './styles/main.css'

configureHttpSession({
  getToken,
  onUnauthorized: () => {
    clearSession()
    void router.replace({ name: 'login' })
  },
})

createApp(App).use(router).mount('#app')
