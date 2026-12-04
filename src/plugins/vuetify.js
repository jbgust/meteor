/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com
 */

// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import '@/styles/reset.css'

// Composables
import { createVuetify } from 'vuetify'

export default createVuetify({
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
                    primary: '#1867C0',
                    secondary: '#5CBBF6'
                }
            }
        }
    }
})
