import { scatter } from '@/shared/engine/scenery'
import type { Stat } from '../shared/battle'

export type PosterScene = 'shrine' | 'jungle' | 'festival' | 'garden' | 'stall' | 'race'

export interface Poster {
  scene: PosterScene
  game: string
  headline: string
  stats: Stat[]
  words: string[]
  star: CanvasImageSource | null
}

type Pen = CanvasRenderingContext2D
interface Theme { sky: [string, string, string]; ground: [string, string]; ink: string; ribbon: string; bits: string[]; draw: (pen: Pen, size: number, color: string) => void }

const width = 1080
const height = 1350
const font = (size: number) => `700 ${size}px Nunito, "Zen Kaku Gothic New", sans-serif`

function petal(pen: Pen, size: number) {
  pen.beginPath()
  pen.moveTo(0, size)
  pen.bezierCurveTo(-size, size * .3, -size * .7, -size, -size * .12, -size * .8)
  pen.lineTo(0, -size * .55)
  pen.lineTo(size * .12, -size * .8)
  pen.bezierCurveTo(size * .7, -size, size, size * .3, 0, size)
  pen.fill()
}

function leaf(pen: Pen, size: number) {
  pen.beginPath()
  pen.moveTo(0, -size)
  pen.quadraticCurveTo(size * .95, -size * .1, 0, size)
  pen.quadraticCurveTo(-size * .95, -size * .1, 0, -size)
  pen.fill()
  pen.strokeStyle = '#ffffff88'
  pen.lineWidth = size * .09
  pen.beginPath()
  pen.moveTo(0, -size * .6)
  pen.lineTo(0, size * .6)
  pen.stroke()
}

function flower(pen: Pen, size: number) {
  for (let i = 0; i < 5; i++) {
    pen.save()
    pen.rotate(i * Math.PI * .4)
    pen.beginPath()
    pen.ellipse(0, -size * .58, size * .4, size * .48, 0, 0, Math.PI * 2)
    pen.fill()
    pen.restore()
  }
  pen.fillStyle = '#ffd75e'
  pen.beginPath()
  pen.arc(0, 0, size * .3, 0, Math.PI * 2)
  pen.fill()
}

function lantern(pen: Pen, size: number, color: string) {
  pen.save()
  pen.shadowColor = color
  pen.shadowBlur = size * 1.4
  pen.beginPath()
  pen.ellipse(0, 0, size * .72, size * .86, 0, 0, Math.PI * 2)
  pen.fill()
  pen.restore()
  pen.strokeStyle = '#ffffff66'
  pen.lineWidth = size * .06
  for (const squeeze of [.24, .5]) {
    pen.beginPath()
    pen.ellipse(0, 0, size * squeeze, size * .84, 0, 0, Math.PI * 2)
    pen.stroke()
  }
  pen.fillStyle = '#4a2b5e'
  for (const y of [-.92, .78]) {
    pen.beginPath()
    pen.roundRect(-size * .34, y * size, size * .68, size * .15, size * .06)
    pen.fill()
  }
}

function spark(pen: Pen, size: number) {
  pen.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? size * .48 : size
    pen.lineTo(Math.sin(i * Math.PI / 5) * r, -Math.cos(i * Math.PI / 5) * r)
  }
  pen.closePath()
  pen.fill()
}

const themes: Record<PosterScene, Theme> = {
  shrine: { sky: ['#7fcdfb', '#ffd9ea', '#fff0dc'], ground: ['#f7d5bd', '#e9b79c'], ink: '#5b2c62', ribbon: '#e2557f', bits: ['#ff9dbd', '#ffc3d7', '#ffffff'], draw: petal },
  jungle: { sky: ['#7fd8ff', '#d6f5cf', '#fff6cf'], ground: ['#a9dd7d', '#79bb5c'], ink: '#2d5631', ribbon: '#e07a2f', bits: ['#7cc95f', '#a8dc6a', '#4fae67'], draw: leaf },
  festival: { sky: ['#231f5c', '#6d3f93', '#e08a9d'], ground: ['#7d5296', '#573a78'], ink: '#4a2470', ribbon: '#d9506b', bits: ['#ffd36b', '#ff9d7c', '#ffb0cf', '#8fe3d5'], draw: lantern },
  garden: { sky: ['#8ddcff', '#ddf6e4', '#fff7d8'], ground: ['#b3e08c', '#83c46c'], ink: '#2f6040', ribbon: '#d8588c', bits: ['#ff9cc0', '#c3a2ff', '#ffffff', '#ffb27a'], draw: flower },
  race: { sky: ['#4eaef2', '#bfe9ff', '#fff3d6'], ground: ['#9a94b4', '#746d90'], ink: '#33264a', ribbon: '#e8505b', bits: ['#ffb7cf', '#ffd76a', '#ffffff', '#7de0c8'], draw: spark },
  stall: { sky: ['#1b1745', '#54377f', '#f0a08a'], ground: ['#a5623f', '#7c4430'], ink: '#4b2154', ribbon: '#c4453f', bits: ['#ff8d5c', '#ffd36b', '#ff6f6f'], draw: lantern },
}

/** Uses the largest size that keeps the text inside `room`. */
function fit(pen: Pen, text: string, size: number, room: number) {
  pen.font = font(size)
  const wide = pen.measureText(text).width
  if (wide > room) pen.font = font(Math.floor(size * room / wide))
}

function backdrop(pen: Pen, { sky, ground, bits, draw }: Theme) {
  const air = pen.createLinearGradient(0, 0, 0, 1000)
  sky.forEach((color, i) => air.addColorStop(i / 2, color))
  pen.fillStyle = air
  pen.fillRect(0, 0, width, height)

  pen.save()
  pen.translate(width / 2, 620)
  const light = pen.createRadialGradient(0, 0, 80, 0, 0, 820)
  light.addColorStop(0, '#ffffffb0')
  light.addColorStop(1, '#ffffff00')
  pen.fillStyle = light
  pen.beginPath()
  for (let i = 0; i < 18; i++) {
    pen.moveTo(0, 0)
    pen.arc(0, 0, 900, i * Math.PI / 9, (i + .5) * Math.PI / 9)
  }
  pen.fill()
  pen.beginPath()
  pen.arc(0, 0, 430, 0, Math.PI * 2)
  pen.fill()
  pen.restore()

  const random = scatter(20)
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? 1 : -1
    const x = width / 2 + side * (250 + 310 * random())
    const y = 210 + 730 * random()
    pen.save()
    pen.translate(x, y)
    if (draw !== lantern) pen.rotate(random() * Math.PI * 2)
    pen.globalAlpha = .55 + .45 * random()
    pen.fillStyle = bits[i % bits.length]
    draw(pen, 16 + 26 * random(), bits[i % bits.length])
    pen.restore()
  }

  const floor = pen.createLinearGradient(0, 860, 0, 1080)
  floor.addColorStop(0, ground[0])
  floor.addColorStop(1, ground[1])
  pen.fillStyle = floor
  pen.beginPath()
  pen.ellipse(width / 2, 1190, 900, 300, 0, 0, Math.PI * 2)
  pen.fill()
}

function title(pen: Pen, { ribbon, ink }: Theme, game: string, headline: string) {
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.lineJoin = 'round'
  pen.font = font(34)
  const room = pen.measureText(game).width + 76
  pen.fillStyle = ribbon
  pen.beginPath()
  pen.roundRect((width - room) / 2, 48, room, 64, 32)
  pen.fill()
  pen.fillStyle = '#fff'
  pen.fillText(game, width / 2, 82)

  fit(pen, headline, 104, 940)
  pen.strokeStyle = '#fff'
  pen.lineWidth = 26
  pen.strokeText(headline, width / 2, 188)
  pen.fillStyle = ink
  pen.fillText(headline, width / 2, 188)
}

function results(pen: Pen, { ink }: Theme, { stats, words }: Poster) {
  const top = words.length ? 978 : 1068
  pen.save()
  pen.shadowColor = '#3b205033'
  pen.shadowBlur = 40
  pen.shadowOffsetY = 12
  pen.fillStyle = '#fffdf8'
  pen.beginPath()
  pen.roundRect(56, top, width - 112, 1262 - top, 44)
  pen.fill()
  pen.restore()

  const share = (width - 112) / stats.length
  stats.forEach(({ label, value }, i) => {
    const x = 56 + share * (i + .5)
    pen.fillStyle = '#6d5a72'
    pen.font = font(28)
    pen.fillText(label, x, top + 48)
    pen.fillStyle = ink
    fit(pen, value, 68, share - 40)
    pen.fillText(value, x, top + 112)
    if (!i) return
    pen.fillStyle = '#e8dce6'
    pen.fillRect(56 + share * i - 1, top + 36, 2, 104)
  })

  // Whole words only: the ones that do not fit are left out.
  pen.font = font(44)
  const chips: { word: string; wide: number }[] = []
  let used = -16
  for (const word of words) {
    const wide = pen.measureText(word).width + 48
    if (used + 16 + wide > width - 190) continue
    chips.push({ word, wide })
    used += 16 + wide
  }
  let x = (width - used) / 2
  for (const { word, wide } of chips) {
    pen.fillStyle = '#f4ecf6'
    pen.beginPath()
    pen.roundRect(x, top + 176, wide, 80, 24)
    pen.fill()
    pen.fillStyle = ink
    pen.fillText(word, x + wide / 2, top + 218)
    x += wide + 16
  }
}

async function mark(pen: Pen, color: string) {
  pen.font = font(32)
  const name = 'JLPT Trainer'
  const wide = pen.measureText(name).width
  const left = (width - wide - 56) / 2
  pen.fillStyle = color
  pen.textAlign = 'left'
  pen.fillText(name, left + 56, 1307)
  const logo = new Image()
  logo.src = '/jlpt-mark.svg'
  await logo.decode().then(() => pen.drawImage(logo, left, 1284, 44, 44), () => {})
}

export async function drawPoster(poster: Poster): Promise<Blob> {
  const { game, headline, stats, words, star } = poster
  const text = [game, headline, ...stats.flatMap(({ label, value }) => [label, value]), ...words].join('')
  // The picture is still readable with the system font.
  await Promise.allSettled([document.fonts.load(font(40), text), document.fonts.load('700 40px "Zen Kaku Gothic New"', text)])

  const theme = themes[poster.scene]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const pen = canvas.getContext('2d')!
  backdrop(pen, theme)
  if (star) {
    pen.fillStyle = '#3b205030'
    pen.beginPath()
    pen.ellipse(width / 2, 938, 190, 34, 0, 0, Math.PI * 2)
    pen.fill()
    pen.drawImage(star, 45, 128, 990, 880)
  }
  title(pen, theme, game, headline)
  if (!star && words[0]) {
    pen.fillStyle = theme.ink
    fit(pen, words[0], 300, 760)
    pen.fillText(words[0], width / 2, 620)
  }
  results(pen, theme, poster)
  await mark(pen, '#fff')
  return new Promise((done, fail) => canvas.toBlob(blob => blob ? done(blob) : fail(new Error('No picture')), 'image/jpeg', .92))
}
