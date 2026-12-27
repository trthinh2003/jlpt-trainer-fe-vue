import { computed, ref, watch } from 'vue'
import { createI18n } from 'vue-i18n'
import general from './en.json'
import beginner from './beginner.en.json'

const english = { ...general, ...beginner }

export type Language = 'vi' | 'en'
type MeaningPreference = 'auto' | Language | 'both'

function read(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

function persist(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* Private browsing keeps the selection in memory. */ }
}

export function preferredLanguage(saved: string | null, languages: readonly string[]): Language {
  if (saved === 'vi' || saved === 'en') return saved
  for (const tag of languages) {
    const language = tag.toLowerCase().split('-')[0]
    if (language === 'vi' || language === 'en') return language
  }
  return 'vi'
}

const languageKey = 'jlpt.language'
const meaningKey = 'jlpt.meanings'
const browser = typeof window !== 'undefined'
const initial = preferredLanguage(read(languageKey), browser ? navigator.languages : [])
const saved = read(meaningKey)
export const meaningPreference = ref<MeaningPreference>(saved === 'both' || saved === 'vi' || saved === 'en' ? saved : 'auto')

// Vietnamese source strings are literal keys. Dots and brackets are part of the copy.
const vi = Object.fromEntries(Object.keys(english).map(source => [source, source]))
export const i18n = createI18n({
  legacy: false, locale: initial, fallbackLocale: 'vi',
  messages: { vi, en: english },
  messageResolver: (messages, key) => (messages as Record<string, string>)[key] ?? null,
})
export const language = i18n.global.locale
export const meaningLanguage = computed(() => meaningPreference.value === 'auto' ? language.value : meaningPreference.value)
export const formatLocale = computed(() => language.value === 'en' ? 'en-US' : 'vi-VN')

export function translatedMeaning(source: string): string {
  if (!Object.hasOwn(english, source) || meaningLanguage.value === 'vi') return source
  const translation = english[source as keyof typeof english]
  return meaningLanguage.value === 'en' ? translation : source + ' · ' + translation
}

export function tr(source: string, values: unknown[] | number = []): string {
  if (!Object.hasOwn(english, source)) return source
  const key = source as keyof typeof english
  return typeof values === 'number'
    ? i18n.global.t(key, [], values)
    : i18n.global.t(key, values)
}

if (browser) {
  document.documentElement.lang = initial
  watch(language, value => {
    document.documentElement.lang = value
    persist(languageKey, value)
  }, { flush: 'sync' })
  watch(meaningPreference, value => persist(meaningKey, value), { flush: 'sync' })
}
