import { meaningLanguage, tr } from './index'
import glossary from './glossary.json'

const normalize = (text: string) => text.normalize().trim().toLowerCase()
const entries = new Map<string, Map<string, string>>()

// Some grammar prompts include a Vietnamese usage note in full-width parentheses.
export function promptLabel(prompt: string): string {
  return prompt.includes('（') && prompt.endsWith('）') ? tr(prompt) : prompt
}

// Only translate a known pair. A teacher may have edited the definition in the shared catalog.
for (const [prompt, original, translation] of glossary) {
  const key = normalize(original)
  const terms = entries.get(key) ?? new Map<string, string>()
  terms.set(prompt, translation)
  entries.set(key, terms)
}

function english(original: string, prompt?: string) {
  const terms = entries.get(normalize(original))
  if (!terms) return
  if (prompt) return terms.get(prompt.trim().normalize())
  // Multiple-choice answers have no prompt of their own. Never use the question
  // to resolve a homonym, as this would give away the correct answer.
  const meanings = new Set(terms.values())
  if (meanings.size === 1) return meanings.values().next().value
}

function display(original: string, translation: string) {
  return meaningLanguage.value === 'both' ? `${original} · ${translation}` : translation
}

export function gloss(original: string, prompt?: string): string {
  if (meaningLanguage.value === 'vi') return original
  const translation = english(original, prompt)
  return translation ? display(original, translation) : original
}

// Labels only. Keep original indices and values for scoring, retries and game state.
export function choiceLabels(choices: string[]): string[] {
  if (meaningLanguage.value === 'vi') return choices
  const seen = new Set<string>()
  const labels = []
  for (const choice of choices) {
    const translation = english(choice)
    if (!translation || seen.has(normalize(translation))) return choices
    seen.add(normalize(translation))
    labels.push(display(choice, translation))
  }
  return labels
}
