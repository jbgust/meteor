// Plugins
import { registerPlugins } from '@/plugins/index.js'

// Components
import App from './App.vue'

// Composables
import { createApp } from 'vue'
import Axios from 'axios'
import { installLocalApi } from '@/modules/storage/localApi.mjs'

// without back-end: propellants, motors and rockets are saved in the browser, the computations run in JavaScript
installLocalApi(Axios)

const app = createApp(App)

registerPlugins(app)
app.mount('#app')
