// Plugins
import { registerPlugins } from '@/plugins/index.js'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'
import Axios from 'axios'
import { installLocalApi } from '@/modules/storage/localApi.mjs'

// sans back-end : propergols, moteurs et fusées sont enregistrés dans le navigateur, les calculs tournent en JavaScript
installLocalApi(Axios)

const app = createApp(App)

registerPlugins(app)
app.mount('#app')
