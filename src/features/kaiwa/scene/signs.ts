import { CanvasTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { box } from './kit'
import { Sculpt } from '@/shared/engine/sculpt'

export const fonts = {
  gothic: '"Zen Kaku Gothic New", "Yu Gothic", "BIZ UDGothic", sans-serif',
  poster: '"Dela Gothic One", "Yu Gothic", sans-serif',
  brush: '"Yuji Syuku", "Yu Mincho", serif',
}
export const letters = 'ことりマートおにぎり二個で250円温かいお茶新発売肉まん交番ひばり駅クリーニング喫茶こもれびほんのもりくすりはなやすみれまるみ食堂カラオケ歯科本居酒屋英会話薬花らーめん一番星ラーメン七百円コーヒー四百円3F4F5Fパンこむぎカメラのほしそば処むさし祭りごあかき氷金魚すくいだんご面わた池樹齢三百年開閉門午前後九五時→↗'

let fetching: Promise<void> | undefined
function fetchLetters() {
  const sheet = document.createElement('link')
  sheet.rel = 'stylesheet'
  sheet.href = `https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Yuji+Syuku&text=${encodeURIComponent(letters)}`
  return new Promise<void>(done => {
    sheet.onload = () => void Promise.allSettled([fonts.poster, fonts.brush].map(font => document.fonts.load(`40px ${font}`, letters))).then(() => done())
    sheet.onerror = () => {
      // The next visit asks again.
      sheet.remove()
      fetching = undefined
      done()
    }
    document.head.append(sheet)
  })
}
/** Asks once, and only for the letters on the signs. Without them, or after four seconds, the signs use fonts of the device. */
export async function loadLetters() {
  await Promise.race([fetching ??= fetchLetters(), new Promise(done => setTimeout(done, 4000))])
}

type Draw = (pen: CanvasRenderingContext2D, w: number, h: number) => void
export function painted(wide: number, high: number, draw: Draw, density = 150) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(wide * density); canvas.height = Math.round(high * density)
  draw(canvas.getContext('2d')!, canvas.width, canvas.height)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace; map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter; map.anisotropy = 8
  return map
}
export const board = (wide: number, high: number, draw: Draw, density?: number) =>
  new Mesh(new PlaneGeometry(wide, high), new MeshBasicMaterial({ map: painted(wide, high, draw, density) }))

interface Lettering { bg: string; fg: string; font?: string; vertical?: boolean; small?: string; size?: number; weight?: number }
/** Text that shrinks to fit its sign. */
export function lettering(text: string, { bg, fg, font = fonts.poster, vertical = false, small, size = .74, weight = 400 }: Lettering) {
  return (pen: CanvasRenderingContext2D, w: number, h: number) => {
    pen.fillStyle = bg; pen.fillRect(0, 0, w, h)
    pen.fillStyle = fg; pen.textAlign = 'center'; pen.textBaseline = 'middle'
    const room = small ? .74 : 1
    if (vertical) {
      const chars = [...text], step = Math.min(h * room * .94 / chars.length, w * .98), px = Math.min(step * .96, w * size)
      pen.font = `${weight} ${px}px ${font}`
      chars.forEach((c, i) => {
        const x = w / 2, y = h * room / 2 + (i - (chars.length - 1) / 2) * step
        if (c === 'ー') { pen.save(); pen.translate(x, y); pen.rotate(Math.PI / 2); pen.scale(1, -1); pen.fillText(c, 0, 0); pen.restore() } else pen.fillText(c, x, y)
      })
      if (small) { pen.font = `700 ${w * .26}px ${fonts.gothic}`; pen.fillText(small, w / 2, h * .88, w * .9) }
    } else {
      let px = h * size * (small ? .72 : 1)
      pen.font = `${weight} ${px}px ${font}`
      const wide = pen.measureText(text).width
      if (wide > w * .88) { px *= w * .88 / wide; pen.font = `${weight} ${px}px ${font}` }
      pen.fillText(text, w / 2, h * (small ? .42 : .53))
      if (small) { pen.font = `700 ${h * .17}px ${fonts.gothic}`; pen.fillText(small, w / 2, h * .84, w * .9) }
    }
  }
}

/** A sign that sticks out of the wall and can be read from both ends of the street. */
export function projecting(text: string, wide: number, high: number, style: Lettering) {
  const group = new Group()
  const face = lettering(text, { vertical: true, ...style })
  for (const side of [1, -1]) {
    const one = board(wide, high, face)
    one.position.z = side * .125
    if (side < 0) one.rotation.y = Math.PI
    group.add(one)
  }
  const frame = new Sculpt().add(box(wide + .1, high + .1, .2), '#e9e6ef')
  for (const y of [.36, -.36]) frame.add(box(.5, .06, .06), '#8d8a9c', { at: [0, y * high, 0] })
  return { group, frame }
}
