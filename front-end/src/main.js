// Fonts, served with the application: Inter for the text, Space Grotesk for titles and figures
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'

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
// tests e2e : Cypress remplace certaines réponses de l'adaptateur local (cypress/support/mockCommands.js)
if (window.Cypress) {
    window.meteorAxios = Axios
}

const app = createApp(App)

registerPlugins(app)
app.mount('#app')
