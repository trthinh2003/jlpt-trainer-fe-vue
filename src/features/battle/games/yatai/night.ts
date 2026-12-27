import { shuffle } from '../../shared/battle'
import { dishes, dishIds, familyOf, most, type DishId, type Tray } from './dishes'
import { guestNames, guests, type GuestName } from './guests'
import { complain, matches, recipes, total, type Order, type Random } from './orders'

export const visitors = guestNames.length
/** Coins for a first, second and later try, then the tip for a quick one. */
const prices = [3, 2, 1]
export const mostCoins = visitors * (prices[0] + 1)

export interface Visit {
  guest: GuestName
  order: Order
  misses: number
  coins: number
}

export interface NightState {
  phase: 'asking' | 'served' | 'done'
  menu: DishId[]
  visits: Visit[]
  current: number
  tray: Tray
  /** What the guest said about the last wrong tray. */
  reply: ReturnType<typeof complain> | null
}

/** Eight dishes. Two pairs look alike, so listening matters. */
function writeMenu(random: Random): DishId[] {
  const [alike, ...rest] = shuffle(['tea', 'onigiri', 'ice'] as const, random)
  const second = shuffle(['ramen', ...rest] as const, random)[0]
  const twins = [alike, second].flatMap(family => shuffle(familyOf(family), random).slice(0, 2))
  const singles = shuffle(dishIds.filter(id => !dishes[id].family), random).slice(0, 4)
  const chosen = new Set<DishId>([...singles, ...twins])
  return dishIds.filter(id => chosen.has(id))
}

function takeOrders(level: number, menu: DishId[], line: GuestName[], random: Random) {
  const families = new Set(menu.map(id => dishes[id].family))
  const gone = dishIds.filter(id => !menu.includes(id) && !(dishes[id].family && families.has(dishes[id].family)))
  const cook = (guest: GuestName, recipe: typeof recipes[number][number]) => {
    const { likes } = guests[guest]
    const mixed = shuffle(menu, random)
    return recipe({ menu: [...mixed.filter(id => likes.includes(id)), ...mixed.filter(id => !likes.includes(id))], gone: shuffle(gone, random), random })
  }
  const book = recipes[level].filter(recipe => cook(line[0], recipe))
  while (book.length > line.length) book.splice(Math.floor(random() * book.length), 1)
  while (book.length < line.length) {
    const at = Math.floor(random() * book.length)
    book.splice(at, 0, book[at])
  }
  // A recipe can still find its first dish sold out, so it gets a few tries.
  return line.map((guest, i) => {
    for (;;) {
      const order = cook(guest, book[i])
      if (order) return order
    }
  })
}

export function createNight(level: number, random: Random = Math.random) {
  const menu = writeMenu(random)
  const line = shuffle(guestNames, random)
  let state: NightState = {
    phase: 'asking', menu, current: 0, tray: {}, reply: null,
    visits: takeOrders(level, menu, line, random).map((order, i) => ({ guest: line[i], order, misses: 0, coins: 0 })),
  }
  const change = (next: Partial<NightState>) => (state = { ...state, ...next })
  const visit = (next: Partial<Visit>) => state.visits.map((item, i) => i === state.current ? { ...item, ...next } : item)

  return {
    snapshot: () => state,
    /** Puts one more on the tray, or takes one away. */
    place(id: DishId, step: 1 | -1) {
      const n = (state.tray[id] ?? 0) + step
      if (state.phase !== 'asking' || !menu.includes(id) || n < 0 || n > most) return null
      const tray = { ...state.tray, [id]: n }
      if (!n) delete tray[id]
      return change({ tray })
    },
    serve(quick: boolean) {
      if (state.phase !== 'asking' || !total(state.tray)) return null
      const { order, misses } = state.visits[state.current]
      if (!matches(state.tray, order.want)) return change({ visits: visit({ misses: misses + 1 }), reply: complain(state.tray, order.want) })
      const coins = prices[Math.min(misses, prices.length - 1)] + Number(quick && !misses)
      return change({ phase: 'served', visits: visit({ coins }), reply: null })
    },
    next() {
      if (state.phase !== 'served') return null
      if (state.current + 1 === state.visits.length) return change({ phase: 'done', tray: {} })
      return change({ phase: 'asking', current: state.current + 1, tray: {}, reply: null })
    },
  }
}
