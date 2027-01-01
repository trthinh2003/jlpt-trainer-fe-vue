import { meaningLanguage } from '@/shared/i18n'
import type { LyricLine } from './types'

// Romaji only carries a macron or a circumflex.
const isVietnamese = (text: string) => /đ|[\u0300\u0301\u0303\u0306\u0309\u031b\u0323]/iu.test(text.normalize('NFD'))

/** The lines under the Japanese one: romaji, then the translations the reader asked for. */
export function supportLines({ text, english }: LyricLine): string[] {
  const support = text.split('\n').slice(1).filter(Boolean)
  if (!english || meaningLanguage.value === 'vi') return support
  const romaji = support.filter((line, i) => i === 0 && (support.length > 1 || !isVietnamese(line)))
  return [...(meaningLanguage.value === 'both' ? support : romaji), ...english.split('\n')]
}

function timestamp(ms: number): string {
  const pad = (value: number, length: number) => String(value).padStart(length, '0')
  return `[${pad(Math.floor(ms / 60_000), 2)}:${pad(Math.floor(ms / 1000) % 60, 2)}.${pad(ms % 1000, 3)}]`
}

/** English lines as the API reads them. Lines left empty keep their first translation. */
export function toLrc(lines: { startMs: number; english: string }[]): string {
  return lines.filter(line => line.english.trim())
    .flatMap(line => line.english.trim().split('\n').map(text => timestamp(line.startMs) + text.trim())).join('\n')
}

/** Reads an English .lrc file by time. */
export function readLrc(source: string): Map<number, string> {
  const offset = Number(/^\s*\[offset:\s*([+-]?\d+)\s*\]/imu.exec(source)?.[1] ?? 0)
  const found = new Map<number, string>()
  for (const line of source.split(/\r?\n/u)) {
    const [stamps] = /^\s*(?:\[\d{1,3}:[0-5]\d(?:[.:]\d{1,3})?\])+/u.exec(line) ?? []
    const text = line.slice(stamps?.length).trim()
    if (!stamps || !text) continue
    for (const [, min, sec, part = ''] of stamps.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/gu)) {
      const ms = Math.max(0, Number(min) * 60_000 + Number(sec) * 1000 + Number(part.padEnd(3, '0')) + offset)
      const before = found.get(ms)
      found.set(ms, before ? `${before}\n${text}` : text)
    }
  }
  return found
}
