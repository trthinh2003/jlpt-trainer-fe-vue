import { language, meaningLanguage } from '@/shared/i18n'
import type { Pair } from './outline'

export const say = ([vi, en]: Pair) => language.value === 'en' ? en : vi

/** "Thể た|The た-form", or the same text for both. */
export function sayEither(text: string) {
  const [vi, en = vi] = text.split('|')
  return say([vi, en])
}

/** Follows the choice of language for card meanings, which can be both. */
export function meaningOf([vi, en]: Pair) {
  if (vi === en || meaningLanguage.value === 'vi') return vi
  return meaningLanguage.value === 'en' ? en : `${vi} · ${en}`
}
