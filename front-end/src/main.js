// Plugins
import { registerPlugins } from '@/plugins/index.js'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'
import Axios from 'axios'
import { installLocalApi, isBrowserStorageEnabled } from '@/modules/storage/localApi.mjs'

// propergols, moteurs et fusées sont enregistrés dans le navigateur (VITE_METEOR_STORAGE=server pour le back-end)
if (isBrowserStorageEnabled()) {
    installLocalApi(Axios)
}

const app = createApp(App)

registerPlugins(app)
app.mount('#app')

