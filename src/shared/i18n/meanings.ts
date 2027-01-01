import { shallowRef, watch } from 'vue'
import { meaningLanguage, tr } from './index'

type Terms = Map<string, string>

const normalize = (text: string) => text.normalize().trim().toLowerCase()
const entries = shallowRef(new Map<string, Terms>())
const sentences = shallowRef<Partial<Record<string, string>>>({})
let loading: Promise<void> | undefined

// Only translate a known pair. A teacher may have edited the definition in the shared catalog.
async function load() {
  const [glossary, examples] = await Promise.all([import('./glossary.json'), import('./examples.en.json')])
  const found = new Map<string, Terms>()
  for (const [prompt, original, translation] of glossary.default) {
    const key = normalize(original)
    const terms = found.get(key) ?? new Map<string, string>()
    terms.set(prompt, translation)
    found.set(key, terms)
  }
  entries.value = found
  sentences.value = examples.default
}

/** Vietnamese readers never download the English dictionary. */
export async function meaningsReady(): Promise<void> {
  if (meaningLanguage.value === 'vi') return
  loading ??= load().catch(() => { loading = undefined })
  await loading
}
watch(meaningLanguage, () => { void meaningsReady() }, { immediate: true })

// Some grammar prompts include a Vietnamese usage note in full-width parentheses.
export function promptLabel(prompt: string): string {
  return prompt.includes('（') && prompt.endsWith('）') ? tr(prompt) : prompt
}

function english(original: string, prompt?: string) {
  const terms = entries.value.get(normalize(original))
  if (!terms) return
  if (prompt) return terms.get(prompt.trim().normalize())
  // Multiple-choice answers have no prompt of their own. Never use the question
  // to resolve a homonym, as this would give away the correct answer.
  const [first, ...others] = [...terms.values()].map(text => text.split('; '))
  const shared = first.filter(part => others.every(parts => parts.includes(part)))
  return (shared.length ? shared : [...new Set([...first, ...others.flat()])]).join('; ')
}

function display(original: string, translation: string) {
  return meaningLanguage.value === 'both' ? `${original} · ${translation}` : translation
}

export function gloss(original: string, prompt?: string): string {
  if (meaningLanguage.value === 'vi') return original
  const translation = english(original, prompt)
  return translation ? display(original, translation) : original
}

/** The translation of an example sentence, on two lines for bilingual readers. */
export function exampleMeaning(sentence: string, original?: string | null): string {
  const translation = meaningLanguage.value === 'vi' ? undefined : sentences.value[sentence.normalize().trim()]
  if (!translation) return original ?? ''
  return meaningLanguage.value === 'both' && original ? `${original}\n${translation}` : translation
}

// Labels only. Keep original indices and values for scoring, retries and game state.
export function choiceLabels(choices: string[]): string[] {
  if (meaningLanguage.value === 'vi') return choices
  const translations: string[] = []
  for (const choice of choices) {
    const translation = english(choice)
    if (!translation) return choices
    translations.push(translation)
  }
  const keys = translations.map(normalize)
  return choices.map((choice, i) => keys.indexOf(keys[i]) === keys.lastIndexOf(keys[i])
    ? display(choice, translations[i]) : `${translations[i]} (${choice})`)
}
