import { createI18n } from 'vue-i18n'
import { loadFromLocalStorage, saveToLocalStorage, storageKeys } from '../utils/storage.js'
import fr from './fr.json'
import en from './en.json'

export const locales = ['fr', 'en']

// langue choisie precedemmt, sinon langue du browser, sinon francais
function initialLocale() {
    const saved = loadFromLocalStorage(storageKeys.LOCALE, null)
    if (locales.includes(saved))
        return saved
    return navigator.language?.startsWith('en') ? 'en' : 'fr'
}

const i18n = createI18n({
    legacy: false,
    locale: initialLocale(),
    fallbackLocale: 'fr',
    messages: { fr, en }
})

// pour les services
// dans un composant $t ou useI18n()
export const t = i18n.global.t

export function setLocale(locale) {
    i18n.global.locale.value = locale
    document.documentElement.lang = locale
    saveToLocalStorage(storageKeys.LOCALE, locale)
}

document.documentElement.lang = i18n.global.locale.value

// en base le champ anglais s'appelle comme le champ français + "En" (name / nameEn)
export function localized(object, field) {
    const translation = i18n.global.locale.value === 'en' ? object?.[`${field}En`] : null
    return translation || object?.[field]
}

export default i18n
