/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import '@/styles/reset.css'
// fonts served with the application: no request to Google Fonts
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/space-grotesk/500.css'
import '@fontsource/space-grotesk/600.css'
import '@fontsource/space-grotesk/700.css'
import '@/styles/app.css'

// Composables
import { createVuetify } from 'vuetify'
import { createVueI18nAdapter } from 'vuetify/locale/adapters/vue-i18n'
import { useI18n } from 'vue-i18n'
import { i18n } from '@/i18n/index.js'

export default createVuetify({
    // Vuetify components follow the language of the application
    locale: {
        adapter: createVueI18nAdapter({ i18n, useI18n })
    },
    // Vuetify 3 breakpoints, kept after the Vuetify 4 upgrade (also set in styles/settings.scss)
    display: {
        thresholds: {
            md: 960,
            lg: 1280,
            xl: 1920,
            xxl: 2560
        }
    },
    theme: {
        // Vuetify 4 defaults to the system theme: the app is designed for the light one
        defaultTheme: 'light',
        themes: {
            light: {
                colors: {
                    background: '#F4F6FB',
                    surface: '#FFFFFF',
                    primary: '#3651D4',
                    secondary: '#0EA5E9',
                    // meteor trail, used for the main calls to action
                    accent: '#F26B1D',
                    navy: '#0B1230',
                    error: '#E5484D',
                    info: '#0EA5E9',
                    success: '#16A34A',
                    warning: '#F59E0B'
                }
            }
        }
    },
    defaults: {
        VCard: { rounded: 'lg' },
        VBtn: { rounded: 'lg' },
        VBtnToggle: { rounded: 'lg' },
        VAlert: { rounded: 'lg', variant: 'tonal' },
        VTextField: { color: 'primary' },
        VTextarea: { color: 'primary' },
        VSelect: { color: 'primary' },
        VSwitch: { color: 'primary', inset: true }
    }
})
