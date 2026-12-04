import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import en from '../../src/i18n/locales/en.js'
import fr from '../../src/i18n/locales/fr.js'
import it_ from '../../src/i18n/locales/it.js'
import es from '../../src/i18n/locales/es.js'
import { detectLocale, LOCALE_STORAGE_KEY, SUPPORTED_LOCALES, i18n, setLocale } from '../../src/i18n/index.js'
import { news } from '../../src/modules/news.mjs'

function keys(messages, prefix = '') {
    return Object.entries(messages).flatMap(([key, value]) =>
        typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`])
}

describe('Translations', () => {
    const reference = keys(en).sort()

    it.each([['fr', fr], ['it', it_], ['es', es]])('%s has the same keys as English', (_, messages) => {
        expect(keys(messages).sort()).toEqual(reference)
    })

    it.each([['en', en], ['fr', fr], ['it', it_], ['es', es]])('%s messages compile without error', code => {
        for (const key of reference) {
            const message = i18n.global.t(key, { name: 'x', min: 1, max: 2, ratio: 3, value: 4, grain: 'g', burnt: 1, web: 2, unit: 'mm', percent: 50, from: 1, to: 2, hint: 'h', jsrm: 'JSRM', link: 'L', highlight: 'H' }, { locale: code })
            expect(message, `${code}: ${key}`).not.toBe(key)
        }
    })

    it('every news exists in every language', () => {
        for (const item of news) {
            expect(Object.keys(item.html).sort()).toEqual(SUPPORTED_LOCALES.map(locale => locale.code).sort())
        }
    })

    it('language labels are written in their own language', () => {
        expect(SUPPORTED_LOCALES.map(locale => locale.label)).toEqual(['English', 'Français', 'Italiano', 'Español'])
    })
})

describe('Locale detection', () => {
    let languages
    beforeEach(() => {
        localStorage.removeItem(LOCALE_STORAGE_KEY)
        languages = vi.spyOn(navigator, 'languages', 'get')
    })
    afterEach(() => {
        languages.mockRestore()
        localStorage.removeItem(LOCALE_STORAGE_KEY)
        setLocale('en')
    })

    it('uses the first supported browser language', () => {
        languages.mockReturnValue(['de-DE', 'it-IT', 'fr-FR'])
        expect(detectLocale()).toBe('it')
    })

    it('falls back to English', () => {
        languages.mockReturnValue(['de-DE', 'ja'])
        expect(detectLocale()).toBe('en')
    })

    it('prefers the language chosen by the user', () => {
        languages.mockReturnValue(['fr-FR'])
        localStorage.setItem(LOCALE_STORAGE_KEY, 'es')
        expect(detectLocale()).toBe('es')
    })

    it('ignores an unsupported saved language', () => {
        languages.mockReturnValue(['fr-CA'])
        localStorage.setItem(LOCALE_STORAGE_KEY, 'xx')
        expect(detectLocale()).toBe('fr')
    })

    it('setLocale changes the language, saves it and updates the page language', () => {
        setLocale('fr')
        expect(i18n.global.locale.value).toBe('fr')
        expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('fr')
        expect(document.documentElement.lang).toBe('fr')
        expect(i18n.global.t('validation.required')).toBe('Champ obligatoire')
    })
})
