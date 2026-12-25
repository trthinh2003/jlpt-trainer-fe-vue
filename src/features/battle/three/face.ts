import { CanvasTexture, SRGBColorSpace } from 'three'

export type Mood = 'calm' | 'blink' | 'joy' | 'bold' | 'ouch' | 'dizzy' | 'sad'
export interface FaceStyle {
  /** Iris from top to bottom, then the glow at the lower edge. */
  iris: [string, string, string]
  lash: string
  brow: string
  mouth?: 'cat' | 'smile' | 'fang'
  pupil?: 'round' | 'star' | 'heart' | 'flower' | 'slit'
  blush?: string
  /** Mochi judges with half-closed eyes and goes feral when attacking. */
  silly?: boolean
  /** Animal muzzle painted under the features. */
  mask?: string
}

/** Part of the head covered by the texture, in head units. */
export const faceArea = { left: -.5, right: .5, bottom: -.46, top: .3 }
const scale = 620
const tau = Math.PI * 2

type Pen = CanvasRenderingContext2D

function star(pen: Pen, x: number, y: number, r: number, points = 4, inner = .32) {
  pen.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 ? r * inner : r
    const a = Math.PI * i / points
    pen.lineTo(x + Math.sin(a) * radius, y + Math.cos(a) * radius)
  }
  pen.closePath()
  pen.fill()
}

function heart(pen: Pen, x: number, y: number, s: number) {
  pen.beginPath()
  pen.moveTo(x, y - s)
  pen.bezierCurveTo(x - s * 2, y + s * .25, x - s * .95, y + s * 1.45, x, y + s * .55)
  pen.bezierCurveTo(x + s * .95, y + s * 1.45, x + s * 2, y + s * .25, x, y - s)
  pen.fill()
}

function oval(pen: Pen, x: number, y: number, rx: number, ry: number) {
  pen.beginPath()
  pen.ellipse(x, y, rx, ry, 0, 0, tau)
}

function line(pen: Pen, width: number, ...points: number[]) {
  pen.lineWidth = width
  pen.beginPath()
  pen.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 4)
    pen.quadraticCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3])
  pen.stroke()
}

/** Draws one eye with its outer corner toward +x. `side` restores highlight direction after mirroring. */
function eye(pen: Pen, style: FaceStyle, mood: Mood, side: number) {
  pen.strokeStyle = pen.fillStyle = style.lash
  if (mood === 'blink') {
    line(pen, .024, -.105, -.02, .01, -.085, .125, -.005)
    line(pen, .013, .112, -.018, .13, -.03, .15, -.028)
    return
  }
  if (mood === 'joy') {
    line(pen, .027, -.105, -.045, .005, .115, .118, -.04)
    line(pen, .013, .1, -.012, .125, -.008, .147, -.022)
    return
  }
  if (mood === 'ouch') {
    pen.lineJoin = 'round'
    pen.lineWidth = .028
    pen.beginPath()
    pen.moveTo(.1, .075)
    pen.lineTo(-.085, 0)
    pen.lineTo(.1, -.075)
    pen.stroke()
    return
  }
  if (mood === 'dizzy') {
    pen.lineWidth = .018
    pen.beginPath()
    for (let i = 0; i <= 60; i++) {
      const a = i / 60 * tau * 2.4
      pen.lineTo(Math.cos(a) * i / 60 * .1, Math.sin(a) * i / 60 * .1)
    }
    pen.stroke()
    return
  }

  const lazy = style.silly && mood === 'calm'
  if (style.silly && mood === 'bold') {
    const r = side < 0 ? .135 : .108
    pen.fillStyle = '#fff'
    pen.lineWidth = .017
    oval(pen, 0, .005, r, r)
    pen.fill()
    pen.stroke()
    pen.fillStyle = style.lash
    oval(pen, side * .035, side < 0 ? .045 : -.03, .024, .024)
    pen.fill()
    return
  }

  const outline = () => {
    pen.beginPath()
    pen.moveTo(-.104, .02)
    pen.bezierCurveTo(-.085, .125, .03, .165, .098, .075)
    pen.bezierCurveTo(.13, .02, .105, -.075, .062, -.125)
    pen.bezierCurveTo(.02, -.155, -.045, -.15, -.075, -.115)
    pen.bezierCurveTo(-.1, -.08, -.112, -.03, -.104, .02)
    pen.closePath()
  }
  pen.save()
  outline()
  pen.clip()
  const white = pen.createLinearGradient(0, .13, 0, -.1)
  white.addColorStop(0, '#cdbfe0')
  white.addColorStop(.42, '#fffaff')
  white.addColorStop(1, '#fff')
  pen.fillStyle = white
  pen.fillRect(-.2, -.2, .4, .4)
  if (lazy) pen.translate(side * -.02, -.02)
  const [dark, mid, glow] = style.iris
  const paint = pen.createLinearGradient(0, .12, 0, -.14)
  paint.addColorStop(0, dark)
  paint.addColorStop(.42, dark)
  paint.addColorStop(.68, mid)
  paint.addColorStop(1, glow)
  pen.fillStyle = paint
  oval(pen, 0, -.006, .087, .132)
  pen.fill()
  pen.save()
  pen.clip()
  pen.globalAlpha = .55
  const light = pen.createRadialGradient(0, -.115, 0, 0, -.115, .1)
  light.addColorStop(0, '#fff')
  light.addColorStop(.35, glow)
  light.addColorStop(1, 'transparent')
  pen.fillStyle = light
  pen.fillRect(-.1, -.2, .2, .2)
  pen.globalAlpha = 1
  pen.restore()
  pen.lineWidth = .009
  pen.strokeStyle = dark
  oval(pen, 0, -.006, .083, .128)
  pen.stroke()
  pen.fillStyle = 'rgb(28 10 36 / .82)'
  if (style.pupil === 'heart') heart(pen, 0, -.005, .036)
  else if (style.pupil === 'slit') { oval(pen, 0, -.002, .017, .07); pen.fill() }
  else { oval(pen, 0, .002, .037, .056); pen.fill() }
  pen.fillStyle = glow
  if (style.pupil === 'star') star(pen, 0, -.002, .042)
  if (style.pupil === 'flower') for (let i = 0; i < 5; i++) {
    const a = tau * i / 5
    oval(pen, Math.sin(a) * .021, Math.cos(a) * .021, .0145, .0145)
    pen.fill()
  }
  pen.fillStyle = '#fff'
  pen.save()
  pen.translate(-side * .032, .058)
  pen.rotate(side * -.35)
  oval(pen, 0, 0, .031, .04)
  pen.fill()
  pen.restore()
  oval(pen, side * .04, -.062, .0155, .019)
  pen.fill()
  pen.globalAlpha = .85
  star(pen, side * .033, .012, .017)
  pen.globalAlpha = 1
  pen.restore()

  // Upper lash: thick at the outer corner with two flicks.
  pen.fillStyle = style.lash
  pen.beginPath()
  if (lazy) {
    pen.rect(-.115, .02, .245, .024)
    pen.fill()
    pen.clearRect(-.13, .044, .3, .13)
    return
  }
  pen.moveTo(-.12, .004)
  pen.bezierCurveTo(-.1, .14, .025, .19, .105, .1)
  pen.quadraticCurveTo(.13, .09, .165, .098)
  pen.quadraticCurveTo(.14, .068, .128, .052)
  pen.quadraticCurveTo(.15, .05, .167, .034)
  pen.quadraticCurveTo(.13, .032, .116, .002)
  pen.bezierCurveTo(.1, .1, -.04, .15, -.096, .022)
  pen.closePath()
  pen.fill()
  pen.strokeStyle = style.lash
  line(pen, .0085, .074, -.115, .03, -.147, -.03, -.146)
  pen.globalAlpha = .6
  line(pen, .0065, -.07, .152, .02, .205, .098, .146)
  pen.globalAlpha = 1
}

function brow(pen: Pen, style: FaceStyle, mood: Mood) {
  pen.strokeStyle = style.brow
  if (mood === 'bold') line(pen, .019, -.085, .165, 0, .205, .095, .235)
  else if (mood === 'ouch' || mood === 'sad' || mood === 'dizzy') line(pen, .017, -.075, .235, .02, .215, .095, .165)
  else line(pen, .015, -.07, mood === 'joy' ? .225 : .205, .02, mood === 'joy' ? .26 : .235, .1, mood === 'joy' ? .205 : .185)
}

function mouth(pen: Pen, style: FaceStyle, mood: Mood) {
  pen.strokeStyle = style.lash
  const open = (width: number, height: number) => {
    pen.fillStyle = '#a92f52'
    pen.lineWidth = .0095
    const lips = new Path2D()
    lips.moveTo(-width, 0)
    lips.quadraticCurveTo(0, -.022, width, 0)
    lips.bezierCurveTo(width * .95, -height * 1.25, -width * .95, -height * 1.25, -width, 0)
    lips.closePath()
    pen.save()
    pen.clip(lips)
    pen.fillRect(-.2, -.3, .4, .4)
    pen.fillStyle = '#ff8d9c'
    oval(pen, 0, -height * 1.05, width * .7, height * .5)
    pen.fill()
    pen.restore()
    pen.stroke(lips)
  }
  if (style.silly && mood === 'bold') {
    open(.12, .13)
    pen.fillStyle = '#ff8ba3'
    pen.lineWidth = .009
    pen.beginPath()
    pen.moveTo(-.035, -.05)
    pen.bezierCurveTo(-.05, -.2, .06, -.21, .05, -.05)
    pen.fill()
    pen.stroke()
    return
  }
  if (mood === 'joy' || mood === 'bold') {
    open(mood === 'joy' ? .062 : .054, mood === 'joy' ? .078 : .062)
    if (style.mouth === 'fang') {
      pen.fillStyle = '#fff'
      pen.beginPath()
      pen.moveTo(.018, -.012)
      pen.lineTo(.034, -.04)
      pen.lineTo(.046, -.008)
      pen.fill()
    }
    return
  }
  if (mood === 'ouch' || mood === 'dizzy') {
    line(pen, .012, -.055, -.022, -.04, .004, -.02, -.016, 0, -.036, .018, -.016, .038, .004, .054, -.02)
    return
  }
  if (mood === 'sad') {
    line(pen, .012, -.038, -.03, 0, .006, .038, -.03)
    return
  }
  if (style.silly) {
    line(pen, .013, -.1, .005, -.075, -.04, -.035, -.022, -.02, -.012, -.015, .008, -.005, -.032, .03, -.026, .055, -.02, .06, .01)
    pen.fillStyle = '#ff8ba3'
    pen.beginPath()
    pen.moveTo(.004, -.02)
    pen.bezierCurveTo(0, -.09, .058, -.09, .05, -.02)
    pen.fill()
    pen.lineWidth = .0085
    pen.stroke()
    return
  }
  if (style.mouth === 'smile') open(.042, .05)
  else {
    line(pen, .0115, -.044, .003, -.032, -.026, 0, -.004, .032, -.026, .044, .003)
    if (style.mouth === 'fang') {
      pen.fillStyle = '#fff'
      pen.lineWidth = .005
      pen.beginPath()
      pen.moveTo(.014, -.012)
      pen.lineTo(.021, -.034)
      pen.lineTo(.03, -.014)
      pen.fill()
      pen.stroke()
    }
  }
}

function muzzle(pen: Pen, color: string) {
  pen.fillStyle = color
  oval(pen, -.17, -.02, .2, .215)
  pen.fill()
  oval(pen, .17, -.02, .2, .215)
  pen.fill()
  oval(pen, 0, -.225, .3, .19)
  pen.fill()
  pen.fillStyle = '#8b5038'
  oval(pen, -.024, -.172, .0095, .0075)
  pen.fill()
  oval(pen, .024, -.172, .0095, .0075)
  pen.fill()
}

export function paintFace(style: FaceStyle, mood: Mood) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round((faceArea.right - faceArea.left) * scale)
  canvas.height = Math.round((faceArea.top - faceArea.bottom) * scale)
  const pen = canvas.getContext('2d')!
  // Head units with y up and the origin at the head center.
  pen.setTransform(scale, 0, 0, -scale, -faceArea.left * scale, faceArea.top * scale)
  pen.lineCap = 'round'
  if (style.mask) muzzle(pen, style.mask)
  const blush = style.blush ?? '#ff7f8e'
  for (const side of [-1, 1]) {
    pen.save()
    pen.translate(side * .325, -.255)
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, .1)
    glow.addColorStop(0, blush)
    glow.addColorStop(1, blush + '00')
    pen.save()
    pen.scale(1, .62)
    pen.globalAlpha = mood === 'joy' || mood === 'ouch' ? .85 : .6
    pen.fillStyle = glow
    pen.fillRect(-.1, -.1, .2, .2)
    pen.restore()
    pen.strokeStyle = blush
    for (const x of [-.03, 0, .03]) line(pen, .0065, x - .008, -.018, x, 0, x + .008, .018)
    pen.restore()
    pen.save()
    pen.translate(side * .235, -.07)
    pen.scale(side * 1.2, 1.2)
    eye(pen, style, mood, side)
    pen.restore()
    pen.save()
    pen.translate(side * .232, style.silly ? .01 : .015)
    pen.scale(side, 1)
    if (!style.silly || mood !== 'calm' || side > 0) brow(pen, style, mood)
    pen.restore()
  }
  if (!style.mask) {
    pen.fillStyle = '#e08f86'
    oval(pen, .003, -.198, .0075, .0055)
    pen.fill()
  }
  pen.save()
  pen.translate(0, style.mask ? -.255 : -.288)
  mouth(pen, style, mood)
  pen.restore()
  if (mood === 'ouch' || mood === 'sad') {
    pen.fillStyle = '#a9e4ff'
    pen.strokeStyle = '#5a9cc9'
    pen.lineWidth = .006
    for (const side of [-1, 1]) {
      pen.beginPath()
      pen.moveTo(side * .33, -.1)
      pen.bezierCurveTo(side * .3, -.16, side * .315, -.2, side * .34, -.198)
      pen.bezierCurveTo(side * .37, -.196, side * .37, -.15, side * .33, -.1)
      pen.fill()
      pen.stroke()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
