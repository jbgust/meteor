// Plugins
import vue from '@vitejs/plugin-vue'
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify'

// Utilities
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { existsSync, readdirSync } from 'node:fs'

// Dependencies pre-bundled when the dev server starts. Without them, Vite discovers the Vuetify components (imported
// by vite-plugin-vuetify while it compiles each page) and ECharts on the first visit of each page, bundles them
// again and reloads the page: several blank seconds at each new page. All the Vuetify components are listed, so a
// component used for the first time does not bring the reload back. Only for the dev server: the build ignores it.
function preBundledDependencies() {
    const componentsDir = fileURLToPath(new URL('./node_modules/vuetify/lib/components', import.meta.url))
    const vuetifyComponents = existsSync(componentsDir)
        ? readdirSync(componentsDir).filter(name => existsSync(`${componentsDir}/${name}/index.js`))
            .map(name => `vuetify/components/${name}`)
        : []
    return [
        ...vuetifyComponents,
        // same imports as src/modules/charts.mjs
        'echarts/core',
        'echarts/charts',
        'echarts/components',
        'echarts/renderers',
        'echarts/lib/i18n/langES.js',
        'echarts/lib/i18n/langFR.js',
        'echarts/lib/i18n/langIT.js'
    ]
}

// Cloudflare Web Analytics (free, cookieless): only in the production build (npm run build, deployed by the X.Y.Z
// tags), so that the preproduction, the pull requests (--mode ci) and the development server send nothing.
// The site token is public: it is in the HTML of every page.
const CLOUDFLARE_ANALYTICS_TOKEN = '9f9e2cb00ff1418f92ebadf9afc4e52e'
const CLOUDFLARE_ANALYTICS_SCRIPT = 'https://static.cloudflareinsights.com/beacon.min.js'

// Content Security Policy of the built application, as a meta tag (frame-ancestors is sent by CloudFront, see
// infra/terraform/cloudfront.tf). No backend: the application only calls thrustcurve.org and, in production,
// Cloudflare Web Analytics. 'unsafe-inline' styles: Vue and Vuetify set inline styles. 'unsafe-eval': Ajv
// compiles the validators of the saved motors with Function(); inline scripts stay blocked.
export function contentSecurityPolicy({ analytics = false } = {}) {
    return [
        "default-src 'self'",
        `script-src 'self' 'unsafe-eval'${analytics ? ' https://static.cloudflareinsights.com' : ''}`,
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self' data:",
        "img-src 'self' data: blob:",
        // thrustcurve.org: commercial motors of the rocket design
        `connect-src 'self' https://www.thrustcurve.org${analytics ? ' https://cloudflareinsights.com' : ''}`,
        "worker-src 'self' blob:",
        'frame-src https://www.youtube.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
    ].join('; ')
}

function securityMetaTags() {
    let analytics = false
    return {
        name: 'security-meta-tags',
        apply: 'build',
        configResolved(config) {
            analytics = config.mode === 'production'
        },
        transformIndexHtml: () => [
            { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy({ analytics }) }, injectTo: 'head-prepend' },
            { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
            ...(analytics
                ? [{
                    tag: 'script',
                    attrs: {
                        defer: true,
                        src: CLOUDFLARE_ANALYTICS_SCRIPT,
                        'data-cf-beacon': JSON.stringify({ token: CLOUDFLARE_ANALYTICS_TOKEN })
                    },
                    injectTo: 'body'
                }]
                : [])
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
