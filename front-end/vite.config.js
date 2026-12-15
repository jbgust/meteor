// Plugins
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// Utilities
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { existsSync, readdirSync } from 'node:fs'

// Dependencies pre-bundled when the dev server starts. Without them, Vite discovers the Vuetify components (imported
// by vite-plugin-vuetify while it compiles each page) and amCharts on the first visit of each page, bundles them
// again and reloads the page: several blank seconds at each new page. All the Vuetify components are listed, so a
// component used for the first time does not bring the reload back.
function preBundledDependencies() {
    const componentsDir = fileURLToPath(new URL('./node_modules/vuetify/lib/components', import.meta.url))
    const vuetifyComponents = existsSync(componentsDir)
        ? readdirSync(componentsDir).filter(name => existsSync(`${componentsDir}/${name}/index.js`))
            .map(name => `vuetify/components/${name}`)
        : []
    return [
        ...vuetifyComponents,
        '@amcharts/amcharts4/core',
        '@amcharts/amcharts4/charts',
        '@amcharts/amcharts4/lang/fr_FR',
        '@amcharts/amcharts4/lang/it_IT',
        '@amcharts/amcharts4/lang/es_ES'
    ]
}

// Content Security Policy of the built application, as a meta tag: the web server configuration is not in this
// repository. No back-end: the application only loads its own files (fonts included) and calls no server.
// 'unsafe-inline' styles: Vue and Vuetify set inline styles. 'unsafe-eval': Ajv compiles the validators of the saved
// motors with Function(); inline and external scripts stay blocked.
export function contentSecurityPolicy() {
    return [
        "default-src 'self'",
        "script-src 'self' 'unsafe-eval'",
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self' data:",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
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
    optimizeDeps: {
        include: preBundledDependencies()
    },
    test: {
        environment: 'jsdom'
    }
})
