import type { Pair } from '@/features/path/outline'
import type { Ruby } from '@/shared/ruby'
import { amount, called, count, dishes, familyNames, familyOf, type DishId, type Tray } from './dishes'

export interface Order {
  text: Ruby
  meaning: Pair
  want: Tray
}
export type Random = () => number

interface Kitchen {
  /** Tonight's menu, with the guest's favorites first. */
  menu: DishId[]
  /** On the list of the house but sold out tonight. */
  gone: DishId[]
  random: Random
}
type Recipe = (kitchen: Kitchen) => Order | null

const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1))
const pair = (vi: string, en: string): Pair => [vi, en]
const family = (id: DishId) => dishes[id].family
/** Dishes that have a name of their own, so an order can mention them without hinting at a variant. */
const others = (menu: DishId[], id: DishId) => menu.filter(other => other !== id && (!family(id) || family(other) !== family(id)))
const verbs = {
  food: { want: '[食|た]べたい', have: '[食|た]べます', had: '[食|た]べた', having: '[食|た]べて' },
  drink: { want: '[飲|の]みたい', have: '[飲|の]みます', had: '[飲|の]んだ', having: '[飲|の]んで' },
}
const verb = (id: DishId) => verbs[dishes[id].drink ? 'drink' : 'food']
const sold = (id: DishId) => dishes[id].name

const single: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 1, 4)
  return { text: `${sold(a)}を${count(a, n)}ください。`, meaning: pair(`Cho tôi ${amount(a, n)[0]}.`, `${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const two: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4), m = between(random, 1, 3)
  return { text: `${sold(a)}を${count(a, n)}と、${sold(b)}を${count(b, m)}ください。`, meaning: pair(`Cho tôi ${amount(a, n)[0]} và ${amount(b, m)[0]}.`, `${amount(a, n)[1]} and ${amount(b, m)[1]}, please.`), want: { [a]: n, [b]: m } }
}
const three: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), c = others(others(menu, a), b)[0]
  const [n, m, k] = [between(random, 1, 3), between(random, 1, 3), between(random, 1, 2)]
  return { text: `${sold(a)}を${count(a, n)}、${sold(b)}を${count(b, m)}、${sold(c)}を${count(c, k)}お[願|ねが]いします。`,
    meaning: pair(`Cho tôi ${amount(a, n)[0]}, ${amount(b, m)[0]} và ${amount(c, k)[0]}.`, `${amount(a, n)[1]}, ${amount(b, m)[1]} and ${amount(c, k)[1]}, please.`), want: { [a]: n, [b]: m, [c]: k } }
}
const wish: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 1, 5)
  return { text: `${sold(a)}が${verb(a).want}です。${count(a, n)}ください。`, meaning: pair(`Tôi muốn ${dishes[a].drink ? 'uống' : 'ăn'} ${called(a)[0]}. Cho tôi ${amount(a, n)[0]}.`, `I’d like some ${called(a)[1]}. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const liking: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 2, 6)
  return { text: `${sold(a)}が[大好|だいす]きです。${count(a, n)}お[願|ねが]いします。`, meaning: pair(`Tôi rất thích ${called(a)[0]}. Cho tôi ${amount(a, n)[0]}.`, `I love ${called(a)[1]}. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const refuse: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4)
  return { text: `${sold(b)}はいりません。${sold(a)}を${count(a, n)}ください。`, meaning: pair(`Tôi không cần ${called(b)[0]}. Cho tôi ${amount(a, n)[0]}.`, `No ${called(b)[1]} for me. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const thirsty: Recipe = ({ menu, random }) => {
  const tea = menu.find(id => family(id) === 'tea')
  if (!tea) return null
  const n = between(random, 1, 4)
  return { text: `[喉|のど]が[渇|かわ]きました。${sold(tea)}を${count(tea, n)}ください。`, meaning: pair(`Tôi khát nước. Cho tôi ${amount(tea, n)[0]}.`, `I’m thirsty. ${amount(tea, n)[1]}, please.`), want: { [tea]: n } }
}
/** ねぎ is refused in the sentence after the order. */
const noOnions = (after: Ruby, vi: string, en: string): Recipe => ({ menu, random }) => {
  if (!menu.includes('ramen-plain')) return null
  const n = between(random, 1, 4)
  return { text: `ラーメンを${count('ramen', n)}ください。${after}`, meaning: pair(`Cho tôi ${n} bát ramen. ${vi}`, `${n} ${n > 1 ? 'bowls' : 'bowl'} of ramen, please. ${en}`), want: { 'ramen-plain': n } }
}

const pick = (ending: Ruby): Recipe => ({ menu, random }) => {
  const a = menu.find(id => dishes[id].kind)
  if (!a) return null
  const n = between(random, 1, 4), group = family(a)!
  const kind = dishes[a].kind!.replace(/の$/, '')
  // 緑の already ends in の, so it takes no second one.
  return { text: `${familyNames[group]}を${count(a, n)}ください。${kind}${ending}`, meaning: pair(`Cho tôi ${amount(a, n)[0]}.`, `${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const rather: Recipe = ({ menu, random }) => {
  const a = menu.find(id => dishes[id].kind)
  const b = a && familyOf(family(a)).find(id => id !== a && menu.includes(id))
  if (!a || !b) return null
  const n = between(random, 1, 4)
  return { text: `${sold(b)}より、${sold(a)}のほうがいいです。${count(a, n)}お[願|ねが]いします。`, meaning: pair(`Tôi thích ${called(a)[0]} hơn ${called(b)[0]}. Cho tôi ${amount(a, n)[0]}.`, `I’d rather have ${called(a)[1]} than ${called(b)[1]}. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const mistaken: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 1, 5), m = n + (n > 1 && random() < .5 ? -1 : 1)
  return { text: `${sold(a)}を${count(a, n)}、あ、${count(a, n)}じゃなくて${count(a, m)}ください。`, meaning: pair(`Cho tôi ${amount(a, n)[0]}, à không phải ${n} mà là ${m}.`, `${amount(a, n)[1]}, oh, not ${n} but ${m}, please.`), want: { [a]: m } }
}
const each: Recipe = ({ menu: [a], random }) => {
  const people = between(random, 2, 3), n = people === 3 ? between(random, 1, 2) : between(random, 1, 3)
  const who = people === 3 ? '[三人|さんにん]' : '[二人|ふたり]'
  return { text: `[子供|こども]が${who}います。${sold(a)}を[一人|ひとり]に${count(a, n)}ずつください。`, meaning: pair(`Tôi có ${people} đứa con. Cho mỗi đứa ${amount(a, n)[0]}.`, `I have ${people} children. ${amount(a, n)[1]} for each of them, please.`), want: { [a]: people * n } }
}
const already: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4)
  return { text: `${sold(b)}はさっき${verb(b).had}ので、${sold(a)}を${count(a, n)}だけください。`, meaning: pair(`Vừa nãy tôi đã ${dishes[b].drink ? 'uống' : 'ăn'} ${called(b)[0]} rồi, nên chỉ cho tôi ${amount(a, n)[0]}.`, `I just had some ${called(b)[1]}, so only ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
/** Half of the time the first wish is sold out. */
const either: Recipe = ({ menu, gone, random }) => {
  const [a] = menu, lucky = random() < .5, b = lucky ? others(menu, a)[0] : others(gone, a)[0]
  if (!b) return null
  const n = between(random, 1, 4), m = between(random, 1, 4)
  return { text: `${sold(b)}があれば、${count(b, m)}ください。なければ、${sold(a)}を${count(a, n)}お[願|ねが]いします。`, meaning: pair(`Nếu có ${called(b)[0]} thì cho tôi ${amount(b, m)[0]}. Không có thì cho ${amount(a, n)[0]}.`, `If you have ${called(b)[1]}, ${amount(b, m)[1]}, please. If not, ${amount(a, n)[1]}.`), want: lucky ? { [b]: m } : { [a]: n } }
}
const polite: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4), m = between(random, 1, 3)
  return { text: `すみません、${sold(a)}を${count(a, n)}と、${sold(b)}も${count(b, m)}いただけますか。`, meaning: pair(`Xin lỗi, cho tôi ${amount(a, n)[0]} và cả ${amount(b, m)[0]} được không ạ?`, `Excuse me, could I have ${amount(a, n)[1]}, and ${amount(b, m)[1]} too?`), want: { [a]: n, [b]: m } }
}

const usual: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 2, 5), more = random() < .5, by = more ? 1 : between(random, 1, n - 1)
  return { text: `いつもは${sold(a)}を${count(a, n)}${verb(a).have}が、[今夜|こんや]は${count(a, by)}${more ? '[増|ふ]やして' : '[減|へ]らして'}ください。`, meaning: pair(`Bình thường tôi ${dishes[a].drink ? 'uống' : 'ăn'} ${amount(a, n)[0]}, nhưng tối nay ${more ? 'thêm' : 'bớt'} ${by}.`, `I usually have ${amount(a, n)[1]}, but make it ${by} ${more ? 'more' : 'fewer'} tonight.`), want: { [a]: more ? n + by : n - by } }
}
const replaced: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4)
  return { text: `[今夜|こんや]は${sold(b)}の[代|か]わりに、${sold(a)}を${count(a, n)}お[願|ねが]いします。`, meaning: pair(`Tối nay, thay cho ${called(b)[0]}, cho tôi ${amount(a, n)[0]}.`, `Tonight, instead of ${called(b)[1]}, ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const enough: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 1, 5)
  return { text: `${sold(a)}さえあれば、ほかには[何|なに]もいりません。${count(a, n)}お[願|ねが]いします。`, meaning: pair(`Chỉ cần có ${called(a)[0]} là đủ, tôi không cần gì khác. Cho tôi ${amount(a, n)[0]}.`, `As long as I have ${called(a)[1]}, I need nothing else. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const afterAll: Recipe = ({ menu: [a], random }) => {
  const n = between(random, 2, 6), m = between(random, 1, n - 1)
  return { text: `${sold(a)}を${count(a, n)}[頼|たの]もうと[思|おも]いましたが、やっぱり${count(a, m)}にします。`, meaning: pair(`Tôi định gọi ${amount(a, n)[0]}, nhưng thôi, lấy ${m}.`, `I was going to order ${amount(a, n)[1]}, but I’ll make it ${m} after all.`), want: { [a]: m } }
}
const nothingBut: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 4)
  return { text: `[最近|さいきん]${sold(b)}ばかり${verb(b).having}いたので、[今夜|こんや]は${sold(a)}にします。${count(a, n)}ください。`, meaning: pair(`Dạo này tôi toàn ${dishes[b].drink ? 'uống' : 'ăn'} ${called(b)[0]}, nên tối nay lấy ${called(a)[0]}. Cho tôi ${amount(a, n)[0]}.`, `I’ve had nothing but ${called(b)[1]} lately, so I’ll go for ${called(a)[1]} tonight. ${amount(a, n)[1]}, please.`), want: { [a]: n } }
}
const same: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 2, 4)
  return { text: `${sold(a)}を${count(a, n)}ください。それから、${sold(b)}も[同|おな]じ[数|かず]だけお[願|ねが]いします。`, meaning: pair(`Cho tôi ${amount(a, n)[0]}. Và ${called(b)[0]} cũng đúng bằng số đó.`, `${amount(a, n)[1]}, please. And ${amount(b, n)[1]}, the same number.`), want: { [a]: n, [b]: n } }
}
const double: Recipe = ({ menu, random }) => {
  const [a] = menu, [b] = others(menu, a), n = between(random, 1, 3)
  return { text: `${sold(a)}を${count(a, n)}、${sold(b)}はその[倍|ばい]お[願|ねが]いします。`, meaning: pair(`Cho tôi ${amount(a, n)[0]}, còn ${called(b)[0]} thì gấp đôi số đó.`, `${amount(a, n)[1]}, and twice that number for ${called(b)[1]}, please.`), want: { [a]: n, [b]: n * 2 } }
}
const friends: Recipe = ({ menu: [a] }) => ({
  text: `[友達|ともだち]が[三人|さんにん][来|く]るはずでしたが、[一人|ひとり][来|こ]られなくなりました。[私|わたし]の[分|ぶん]も[入|い]れて、${sold(a)}を[一人|ひとり]に${count(a, 1)}ずつお[願|ねが]いします。`,
  meaning: pair(`Đáng lẽ có ba người bạn tới, nhưng một người không đến được. Tính cả phần tôi, cho mỗi người ${amount(a, 1)[0]}.`, `Three friends were supposed to come, but one can’t make it. Counting me, ${amount(a, 1)[1]} each, please.`), want: { [a]: 3 },
})

/** Easier recipes come first, so a night gets harder guest by guest. */
export const recipes: Record<number, Recipe[]> = {
  5: [single, wish, thirsty, noOnions('ねぎは[入|い]れないでください。', 'Đừng cho hành.', 'Don’t put green onions in it.'), liking, refuse, two, three],
  4: [pick('のがいいです。'), already, rather, noOnions('ねぎは[食|た]べられないので、[入|い]れないでください。', 'Tôi không ăn được hành nên đừng cho vào.', 'I can’t eat green onions, so please leave them out.'), polite, mistaken, either, each],
  3: [replaced, enough, afterAll, noOnions('ねぎ[抜|ぬ]きでお[願|ねが]いします。', 'Không hành nhé.', 'No green onions, please.'), nothingBut, usual, same, double, friends],
}

export const total = (tray: Tray) => Object.values(tray).reduce((sum, n) => sum + n, 0)

export function matches(tray: Tray, want: Tray) {
  const ids = new Set([...Object.keys(tray), ...Object.keys(want)]) as Set<DishId>
  return [...ids].every(id => (tray[id] ?? 0) === (want[id] ?? 0))
}

/** The guest points out one mistake, in Japanese. */
export function complain(tray: Tray, want: Tray): { text: Ruby; meaning: Pair } {
  const wanted = Object.keys(want) as DishId[]
  for (const id of Object.keys(tray) as DishId[]) {
    if (!tray[id] || want[id]) continue
    const meant = wanted.find(other => family(other) && family(other) === family(id) && !tray[other])
    if (meant === 'ramen-plain') return { text: 'あれ、ねぎが[入|はい]っていますよ。', meaning: ['Ơ, có hành trong này.', 'Oh, there are green onions in this.'] }
    if (meant === 'ramen') return { text: 'あれ、ねぎが[入|はい]っていませんよ。', meaning: ['Ơ, thiếu hành rồi.', 'Oh, the green onions are missing.'] }
    if (meant) return { text: `${sold(id)}じゃなくて、${sold(meant)}をください。`, meaning: [`Không phải ${called(id)[0]}, cho tôi ${called(meant)[0]}.`, `Not ${called(id)[1]}. I asked for ${called(meant)[1]}.`] }
    return { text: `${sold(id)}は[頼|たの]んでいませんよ。`, meaning: [`Tôi không gọi ${called(id)[0]}.`, `I didn’t order ${called(id)[1]}.`] }
  }
  const missing = wanted.find(id => !tray[id])
  if (missing) return { text: `${sold(missing)}も${count(missing, want[missing]!)}ください。`, meaning: [`Cho tôi cả ${amount(missing, want[missing]!)[0]} nữa.`, `I’d like ${amount(missing, want[missing]!)[1]} too.`] }
  const wrong = wanted.find(id => tray[id] !== want[id])!
  const gap = want[wrong]! - tray[wrong]!
  if (gap > 0) return { text: `${sold(wrong)}をもう${count(wrong, gap)}ください。`, meaning: [`Cho tôi thêm ${amount(wrong, gap)[0]}.`, `${amount(wrong, gap)[1]} more, please.`] }
  return { text: `${sold(wrong)}が${count(wrong, -gap)}[多|おお]いですよ。`, meaning: [`Thừa ${amount(wrong, -gap)[0]}.`, `That’s ${amount(wrong, -gap)[1]} too many.`] }
}
