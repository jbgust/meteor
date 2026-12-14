// Plugins
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'
import ViteFonts from 'unplugin-fonts/vite'

// Utilities
import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Content Security Policy of the built application, as a meta tag (CloudFront adds the headers that can't be in a
// meta tag, like frame-ancestors). The API is served by CloudFront on the same origin, under /api: connect-src 'self'
// is enough, unless VITE_METEOR_BACKEND_BASE_URL is an absolute URL. 'unsafe-inline' styles: Vue and Vuetify set
// inline styles. 'unsafe-eval': Ajv compiles the validators of the saved motors with Function(); inline and external
// scripts stay blocked.
export function contentSecurityPolicy(backendBaseUrl = '/api') {
    const apiOrigin = /^https?:\/\//.test(backendBaseUrl) ? ` ${new URL(backendBaseUrl).origin}` : ''
    return [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        `connect-src 'self'${apiOrigin}`,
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
        port: 8080,
        // local API (back-end/: LocalServer), same /api path as CloudFront in production
        proxy: {
            '/api': 'http://localhost:8090'
        }
    },
    test: {
        environment: 'jsdom'
    }
}))
