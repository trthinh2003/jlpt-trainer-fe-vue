import type { Pair } from '@/features/path/outline'

/** Japanese with its readings written as [漢字|かな]. */
export type Ruby = string
export const plain = (text: Ruby) => text.replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1')
export const kana = (text: Ruby) => text.replace(/\[[^|\]]+\|([^\]]+)\]/g, '$1')
export const pieces = (text: Ruby) => [...text.matchAll(/\[([^|\]]+)\|([^\]]+)\]|[^[]+/g)].map(([whole, base = whole, reading]) => ({ base, reading }))

const counters = {
  本: ['いっぽん', 'にほん', 'さんぼん', 'よんほん', 'ごほん', 'ろっぽん'],
  杯: ['いっぱい', 'にはい', 'さんばい', 'よんはい', 'ごはい', 'ろっぱい'],
  枚: ['いちまい', 'にまい', 'さんまい', 'よんまい', 'ごまい', 'ろくまい'],
  個: ['いっこ', 'にこ', 'さんこ', 'よんこ', 'ごこ', 'ろっこ'],
  匹: ['いっぴき', 'にひき', 'さんびき', 'よんひき', 'ごひき', 'ろっぴき'],
  つ: ['ひとつ', 'ふたつ', 'みっつ', 'よっつ', 'いつつ', 'むっつ'],
}
export const most = 6
const digits = '一二三四五六'

interface Dish {
  name: Ruby
  counter: keyof typeof counters
  /** One of them, then the English plural. */
  unit: [string, string, string]
  drink?: true
  /** Dishes of one family differ in a single word, and `kind` names it. */
  family?: 'tea' | 'ramen' | 'onigiri' | 'ice'
  kind?: Ruby
}

const menu = {
  dango: { name: '[団子|だんご]', counter: '本', unit: ['xiên dango', 'skewer of dango', 'skewers of dango'] },
  yakitori: { name: '[焼|や]き[鳥|とり]', counter: '本', unit: ['xiên gà nướng', 'skewer of grilled chicken', 'skewers of grilled chicken'] },
  kyuuri: { name: 'きゅうり', counter: '本', unit: ['quả dưa chuột', 'cucumber', 'cucumbers'] },
  aburaage: { name: '[油揚|あぶらあ]げ', counter: '枚', unit: ['miếng đậu phụ chiên', 'piece of fried tofu', 'pieces of fried tofu'] },
  senbei: { name: 'せんべい', counter: '枚', unit: ['bánh gạo nướng', 'rice cracker', 'rice crackers'] },
  tamago: { name: 'ゆで[卵|たまご]', counter: '個', unit: ['quả trứng luộc', 'boiled egg', 'boiled eggs'] },
  sakana: { name: '[焼|や]き[魚|ざかな]', counter: '匹', unit: ['con cá nướng', 'grilled fish', 'grilled fish'] },
  taiyaki: { name: 'たい[焼|や]き', counter: 'つ', unit: ['bánh cá taiyaki', 'taiyaki', 'taiyaki'] },
  'tea-hot': { name: '[温|あたた]かいお[茶|ちゃ]', counter: '杯', unit: ['chén trà nóng', 'cup of hot tea', 'cups of hot tea'], drink: true, family: 'tea', kind: '[温|あたた]かい' },
  'tea-cold': { name: '[冷|つめ]たいお[茶|ちゃ]', counter: '杯', unit: ['ly trà lạnh', 'glass of cold tea', 'glasses of cold tea'], drink: true, family: 'tea', kind: '[冷|つめ]たい' },
  ramen: { name: 'ラーメン', counter: '杯', unit: ['bát ramen có hành', 'bowl of ramen with green onions', 'bowls of ramen with green onions'], family: 'ramen' },
  'ramen-plain': { name: 'ねぎなしのラーメン', counter: '杯', unit: ['bát ramen không hành', 'bowl of ramen without green onions', 'bowls of ramen without green onions'], family: 'ramen' },
  'onigiri-big': { name: '[大|おお]きいおにぎり', counter: '個', unit: ['nắm cơm to', 'big rice ball', 'big rice balls'], family: 'onigiri', kind: '[大|おお]きい' },
  'onigiri-small': { name: '[小|ちい]さいおにぎり', counter: '個', unit: ['nắm cơm nhỏ', 'small rice ball', 'small rice balls'], family: 'onigiri', kind: '[小|ちい]さい' },
  'kakigoori-red': { name: '[赤|あか]いかき[氷|ごおり]', counter: 'つ', unit: ['ly đá bào đỏ', 'cup of red shaved ice', 'cups of red shaved ice'], family: 'ice', kind: '[赤|あか]い' },
  'kakigoori-blue': { name: '[青|あお]いかき[氷|ごおり]', counter: 'つ', unit: ['ly đá bào xanh dương', 'cup of blue shaved ice', 'cups of blue shaved ice'], family: 'ice', kind: '[青|あお]い' },
  'kakigoori-green': { name: '[緑|みどり]のかき[氷|ごおり]', counter: 'つ', unit: ['ly đá bào xanh lá', 'cup of green shaved ice', 'cups of green shaved ice'], family: 'ice', kind: '[緑|みどり]の' },
} satisfies Record<string, Dish>

export type DishId = keyof typeof menu
export const dishes: Record<DishId, Dish> = menu
export const dishIds = Object.keys(menu) as DishId[]
export type Tray = Partial<Record<DishId, number>>

export const familyOf = (family: Dish['family']) => dishIds.filter(id => dishes[id].family === family)
/** What the whole family is called: お茶, おにぎり, かき氷, ラーメン. */
export const familyNames: Record<NonNullable<Dish['family']>, Ruby> = {
  tea: 'お[茶|ちゃ]', ramen: 'ラーメン', onigiri: 'おにぎり', ice: 'かき[氷|ごおり]',
}

export function count(id: DishId, n: number): Ruby {
  const { counter } = dishes[id]
  return `[${digits[n - 1]}${counter}|${counters[counter][n - 1]}]`
}

export function amount(id: DishId, n: number): Pair {
  const [vi, one, many] = dishes[id].unit
  return [`${n} ${vi}`, `${n} ${n > 1 ? many : one}`]
}

/** Only the dish, for "I like …" and "no …". */
export const called = (id: DishId): Pair => {
  if (id === 'ramen') return ['ramen', 'ramen']
  const [vi, one, many] = dishes[id].unit
  return [vi.replace(/^(xiên|quả|con|miếng|chén|ly|bát) /, ''), many.replace(/^(skewers|pieces|cups|glasses|bowls) of /, '') || one]
}
