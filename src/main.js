import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useSettings } from './stores/settings'
import './styles/main.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)

useSettings().init()

app.mount('#app')
