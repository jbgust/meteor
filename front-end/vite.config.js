// Plugins
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// Utilities
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// Content Security Policy of the built application, as a meta tag: the web server configuration is not in this
// repository. No backend: the application only loads its own files and calls no server. 'unsafe-inline' styles:
// Vue and Vuetify set inline styles. 'unsafe-eval': Ajv compiles the validators of the saved motors with
// Function(); inline and external scripts stay blocked.
export function contentSecurityPolicy() {
    return [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self' data:",
        "img-src 'self' data: blob:",
        // thrustcurve.org: commercial motors of the rocket design
        "connect-src 'self' https://www.thrustcurve.org",
        "worker-src 'self' blob:",
        'frame-src https://www.youtube.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
    ].join('; ')
}

function securityMetaTags() {
    return {
        name: 'security-meta-tags',
        apply: 'build',
        transformIndexHtml: () => [
            { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy() }, injectTo: 'head-prepend' },
            { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' }
        ]
    }
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        securityMetaTags(),
        vue({
            template: { transformAssetUrls }
        }),
        // https://github.com/vuetifyjs/vuetify-loader/tree/master/packages/vite-plugin#readme
        vuetify({
            autoImport: true,
            styles: {
                configFile: 'src/styles/settings.scss'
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
})
