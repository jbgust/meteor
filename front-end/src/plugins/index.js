/**
 * plugins/index.js
 *
 * Automatically included in `./src/main.js`
 */

// Plugins
import vuetify from './vuetify.js'
import router from '../router/index.js'
import { createPinia } from 'pinia'
import { i18n } from '@/i18n/index.js'

export function registerPlugins(app) {
    app
        .use(i18n)
        .use(vuetify)
        .use(router)
        .use(createPinia())
}
