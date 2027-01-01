/** Japanese with its readings written as [漢字|かな]. */
export type Ruby = string
export const plain = (text: Ruby) => text.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
export const kana = (text: Ruby) => text.replace(/\[[^|\]]+\|([^\]]+)\]/g, '$1')
export const pieces = (text: Ruby) => [...text.matchAll(/\[([^|\]]+)\|([^\]]+)\]|[^[]+/g)].map(([whole, base = whole, reading]) => ({ base, reading }))
