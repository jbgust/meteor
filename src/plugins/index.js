/**
 * plugins/index.js
 *
 * Automatically included in `./src/main.js`
 */

// Plugins
import vuetify from './vuetify.js'
import router from '../router/index.js'
import store from '@/store/index.js'
import { i18n } from '@/i18n/index.js'

export function registerPlugins(app) {
    app
        .use(i18n)
        .use(vuetify)
        .use(router)
        .use(store)
}
