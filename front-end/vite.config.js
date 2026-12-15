// Plugins
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import ViteFonts from 'unplugin-fonts/vite'

// Utilities
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Content Security Policy of the built application, as a meta tag: the web server configuration is not in this
// repository. The API origin comes from VITE_METEOR_BACKEND_BASE_URL: it is not always the page origin (the site
// is also served on www.meteor.open-sky.fr, the API on meteor.open-sky.fr). 'unsafe-inline' styles: Vue and
// Vuetify set inline styles. 'unsafe-eval': Ajv compiles the validators of the saved motors with Function();
// inline and external scripts stay blocked.
export function contentSecurityPolicy(backendBaseUrl) {
    return [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        // thrustcurve.org: commercial motors of the rocket design
        `connect-src 'self' ${new URL(backendBaseUrl).origin} https://www.thrustcurve.org`,
        "worker-src 'self' blob:",
        'frame-src https://www.youtube.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
    ].join('; ')
}

function securityMetaTags(backendBaseUrl) {
    return {
        name: 'security-meta-tags',
        apply: 'build',
        transformIndexHtml: () => [
            { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy(backendBaseUrl) }, injectTo: 'head-prepend' },
            { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' }
        ]
    }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
    plugins: [
        securityMetaTags(loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_').VITE_METEOR_BACKEND_BASE_URL),
        vue({
            template: { transformAssetUrls }
        }),
        // https://github.com/vuetifyjs/vuetify-loader/tree/master/packages/vite-plugin#readme
        vuetify({
            autoImport: true,
            styles: {
                configFile: 'src/styles/settings.scss'
            }
        }),
        ViteFonts({
            google: {
                // defer: false gives a plain stylesheet link, without the inline onload handler the CSP blocks
                families: [{
                    name: 'Inter',
                    styles: 'wght@400;500;600;700',
                    defer: false
                }, {
                    name: 'Space Grotesk',
                    styles: 'wght@500;600;700',
                    defer: false
                }]
            }
        })
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    // vue-i18n compile-time flags: composition API only, no devtools in production
    define: {
        __VUE_I18N_FULL_INSTALL__: true,
        __VUE_I18N_LEGACY_API__: false,
        __INTLIFY_PROD_DEVTOOLS__: false
    },
    server: {
        port: 8080
    },
    test: {
        environment: 'jsdom'
    }
}))
