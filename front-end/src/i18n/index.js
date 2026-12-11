import { createI18n } from 'vue-i18n'
import { en as vuetifyEn, fr as vuetifyFr, it as vuetifyIt, es as vuetifyEs } from 'vuetify/locale'
import en from './locales/en.js'
import fr from './locales/fr.js'
import it from './locales/it.js'
import es from './locales/es.js'

// Each label is written in its own language: a user who does not read the current language still finds theirs
export const SUPPORTED_LOCALES = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'it', label: 'Italiano' },
    { code: 'es', label: 'Español' }
]
export const DEFAULT_LOCALE = 'en'
export const LOCALE_STORAGE_KEY = 'meteor-locale'

const isSupported = code => SUPPORTED_LOCALES.some(locale => locale.code === code)

// Language chosen by the user, otherwise the first browser language Meteor supports, otherwise English
export function detectLocale() {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(LOCALE_STORAGE_KEY) : null
    if (isSupported(saved)) return saved
    const browserLocales = typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : []
    for (const browserLocale of browserLocales) {
        const code = (browserLocale ?? '').slice(0, 2).toLowerCase()
        if (isSupported(code)) return code
    }
    return DEFAULT_LOCALE
}

export const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: detectLocale(),
    fallbackLocale: DEFAULT_LOCALE,
    // a few messages hold simple HTML (links, bold), rendered with v-html
    warnHtmlMessage: false,
    messages: {
        // $vuetify: messages of the Vuetify components (data tables, pagination...)
        en: { ...en, $vuetify: vuetifyEn },
        fr: { ...fr, $vuetify: vuetifyFr },
        it: { ...it, $vuetify: vuetifyIt },
        es: { ...es, $vuetify: vuetifyEs }
    }
})

export const t = (...args) => i18n.global.t(...args)

export function currentLocale() {
    return i18n.global.locale.value
}

function applyDocumentLanguage(code) {
    if (typeof document !== 'undefined') document.documentElement.lang = code
}

export function setLocale(code) {
    if (!isSupported(code)) return
    i18n.global.locale.value = code
    localStorage.setItem(LOCALE_STORAGE_KEY, code)
    applyDocumentLanguage(code)
}

applyDocumentLanguage(currentLocale())
