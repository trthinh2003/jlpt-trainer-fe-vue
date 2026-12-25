import { CanvasTexture, SRGBColorSpace } from 'three'

export type Mood = 'calm' | 'blink' | 'joy' | 'bold' | 'ouch' | 'dizzy' | 'sad'
export interface FaceStyle {
  /** Iris from top to bottom, then the glow at the lower edge. */
  iris: [string, string, string]
  lash: string
  brow: string
  /** Outer corners: level, raised like a cat, or lowered and sweet. */
  shape?: 'round' | 'sharp' | 'gentle'
  mouth?: 'cat' | 'smile' | 'fang' | 'soft'
  pupil?: 'round' | 'star' | 'heart' | 'moon' | 'slit'
  blush?: string
  /** Mochi judges with half-closed eyes and goes feral when attacking. */
  silly?: boolean
  /** Animal muzzle painted under the features. */
  mask?: string
}

/** Part of the head covered by the texture, in head units. */
export const faceArea = { left: -.5, right: .5, bottom: -.46, top: .3 }
const scale = 880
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

  const { inner, outer, top, wing } = eyeShapes[style.shape ?? 'round']
  const [dark, mid, glow] = style.iris
  pen.save()
  pen.beginPath()
  pen.moveTo(-.1, inner)
  pen.bezierCurveTo(-.09, inner + .085, -.045, top, .012, top)
  pen.bezierCurveTo(.066, top, .106, outer + .07, .111, outer)
  pen.bezierCurveTo(.108, outer - .07, .066, -.119, .012, -.121)
  pen.bezierCurveTo(-.045, -.122, -.094, -.08, -.1, inner)
  pen.closePath()
  pen.clip()
  if (lazy) {
    pen.beginPath()
    pen.moveTo(-.2, -.2)
    pen.lineTo(-.2, .03)
    pen.quadraticCurveTo(.02, .058, .2, .012)
    pen.lineTo(.2, -.2)
    pen.clip()
  }
  const white = pen.createLinearGradient(0, top, 0, -.12)
  white.addColorStop(0, '#b9a9d2')
  white.addColorStop(.3, '#eee6f7')
  white.addColorStop(.55, '#ffffff')
  pen.fillStyle = white
  pen.fillRect(-.2, -.2, .4, .4)
  // Mochi looks off to one side.
  pen.translate(lazy ? side * -.018 : .004, lazy ? -.02 : .002)
  iris(pen, style, side, dark, mid, glow)
  pen.restore()

  if (lazy) {
    pen.strokeStyle = style.lash
    line(pen, .024, -.112, .03, .02, .064, .124, .02)
    line(pen, .014, .118, .018, .138, .02, .155, .032)
    pen.globalAlpha = .55
    line(pen, .008, -.085, .078, .015, .108, .1, .072)
    line(pen, .008, -.06, -.142, .015, -.16, .08, -.135)
    pen.globalAlpha = 1
    return
  }
  // Upper lash: one tapered stroke that ends in a wing, warmer toward the nose.
  const ink = pen.createLinearGradient(-.11, 0, .06, 0)
  ink.addColorStop(0, mix(style.lash, '#c2566a', .45))
  ink.addColorStop(1, style.lash)
  pen.fillStyle = ink
  pen.beginPath()
  pen.moveTo(-.113, inner - .008)
  pen.bezierCurveTo(-.106, inner + .1, -.054, top + .032, .012, top + .035)
  pen.bezierCurveTo(.074, top + .036, .12, outer + .1, .134, outer + .036)
  pen.quadraticCurveTo(.146, outer + .022, .174, outer + .03 + wing)
  pen.quadraticCurveTo(.158, outer - .004, .12, outer - .024)
  pen.bezierCurveTo(.108, outer + .054, .064, top - .012, .012, top - .01)
  pen.bezierCurveTo(-.046, top - .011, -.09, inner + .076, -.113, inner - .008)
  pen.fill()
  pen.beginPath()
  pen.moveTo(.112, outer + .078)
  pen.quadraticCurveTo(.138, outer + .078, .162, outer + .1 + wing)
  pen.quadraticCurveTo(.15, outer + .062, .124, outer + .044)
  pen.fill()
  // Lower lash and eyelid crease stay thin so the iris leads.
  pen.strokeStyle = style.lash
  line(pen, .0095, .109, outer - .026, .1, -.1, .03, -.121)
  pen.globalAlpha = .45
  line(pen, .0055, -.062, top + .046, .02, top + .086, .104, top + .02)
  pen.globalAlpha = 1
}

const eyeShapes = {
  round: { inner: .002, outer: .004, top: .114, wing: .012 },
  sharp: { inner: -.024, outer: .034, top: .104, wing: .026 },
  gentle: { inner: .014, outer: -.016, top: .112, wing: -.006 },
}

function mix(a: string, b: string, amount: number) {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map(i => Math.round(at(a, i) + (at(b, i) - at(a, i)) * amount).toString(16).padStart(2, '0')).join('')
}

/** A glassy iris: dark on top, lit from below, with a bright crescent and layered reflections. */
function iris(pen: Pen, style: FaceStyle, side: number, dark: string, mid: string, glow: string) {
  const rx = .089
  const ry = .126
  pen.save()
  oval(pen, 0, 0, rx, ry)
  pen.clip()
  const base = pen.createLinearGradient(0, ry, 0, -ry)
  base.addColorStop(0, mix(dark, '#120418', .35))
  base.addColorStop(.3, dark)
  base.addColorStop(.62, mid)
  base.addColorStop(1, mix(mid, glow, .55))
  pen.fillStyle = base
  pen.fillRect(-.1, -.13, .2, .26)
  // Fine rays around the pupil.
  pen.lineCap = 'butt'
  for (let i = 0; i < 26; i++) {
    const a = Math.PI + (i + .5) / 26 * Math.PI * 1.1 - .16
    pen.strokeStyle = i % 2 ? glow : mix(mid, '#ffffff', .25)
    pen.globalAlpha = i % 2 ? .34 : .2
    line(pen, .0042, Math.cos(a) * .034, Math.sin(a) * .046 - .004, Math.cos(a) * .05, Math.sin(a) * .07, Math.cos(a) * .076, Math.sin(a) * .106)
  }
  pen.lineCap = 'round'
  pen.globalAlpha = 1
  const light = pen.createRadialGradient(0, -.09, .004, 0, -.075, .085)
  light.addColorStop(0, mix(glow, '#ffffff', .45))
  light.addColorStop(.4, glow + 'c0')
  light.addColorStop(1, glow + '00')
  pen.fillStyle = light
  pen.fillRect(-.1, -.13, .2, .2)
  // Crescent along the lower edge.
  pen.beginPath()
  pen.ellipse(0, -.004, rx * .84, ry * .87, 0, 0, tau)
  pen.ellipse(0, .012, rx * .8, ry * .83, 0, 0, tau, true)
  pen.fillStyle = mix(glow, '#ffffff', .55) + 'b8'
  pen.fill()
  pen.lineWidth = .02
  pen.strokeStyle = mix(dark, '#120418', .2) + 'd0'
  oval(pen, 0, 0, rx, ry)
  pen.stroke()

  const well = pen.createLinearGradient(0, .055, 0, -.05)
  well.addColorStop(0, '#150719')
  well.addColorStop(1, mix(dark, '#150719', .45))
  pen.fillStyle = well
  if (style.pupil === 'heart') heart(pen, 0, -.006, .034)
  else if (style.pupil === 'slit') {
    pen.beginPath()
    pen.moveTo(0, .07)
    pen.quadraticCurveTo(.034, 0, 0, -.068)
    pen.quadraticCurveTo(-.034, 0, 0, .07)
    pen.fill()
  } else {
    oval(pen, 0, .003, .036, .05)
    pen.fill()
  }
  pen.fillStyle = mix(glow, '#ffffff', .35)
  if (style.pupil === 'star') star(pen, 0, -.004, .031, 4, .36)
  if (style.pupil === 'moon') {
    // Undo the mirroring so both moons open the same way.
    pen.save()
    pen.scale(side, 1)
    pen.beginPath()
    pen.arc(-.002, -.004, .03, .85, tau - .85)
    pen.quadraticCurveTo(-.012, -.004, Math.cos(.85) * .03, Math.sin(.85) * .03 - .004)
    pen.fill()
    pen.restore()
  }
  // Shadow of the lash.
  const shade = pen.createLinearGradient(0, ry, 0, .03)
  shade.addColorStop(0, 'rgb(20 6 30 / .62)')
  shade.addColorStop(1, 'rgb(20 6 30 / 0)')
  pen.fillStyle = shade
  pen.fillRect(-.1, .02, .2, .12)
  pen.restore()

  pen.fillStyle = '#fff'
  pen.save()
  pen.translate(-side * .033, .05)
  pen.rotate(side * -.32)
  oval(pen, 0, 0, .0265, .034)
  pen.fill()
  pen.restore()
  oval(pen, side * .036, -.058, .0125, .0155)
  pen.fill()
  pen.globalAlpha = .8
  oval(pen, -side * .044, -.002, .0065, .008)
  pen.fill()
  pen.globalAlpha = .42
  pen.fillStyle = mix(glow, '#ffffff', .6)
  oval(pen, side * .036, .046, .015, .021)
  pen.fill()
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
    oval(pen, 0, -height * 1.02, width * .72, height * .46)
    pen.fill()
    if (width > .055) {
      pen.fillStyle = '#fff'
      pen.fillRect(-width * .62, -.02, width * 1.24, .02)
    }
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
  if (style.mouth === 'smile') open(.05, .062)
  else if (style.mouth === 'soft') line(pen, .0115, -.04, 0, 0, -.034, .04, 0)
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
    pen.globalAlpha = mood === 'joy' || mood === 'ouch' ? .9 : .62
    pen.fillStyle = glow
    pen.fillRect(-.1, -.1, .2, .2)
    pen.restore()
    pen.strokeStyle = blush
    for (const x of [-.03, 0, .03]) line(pen, .0065, x - .008, -.018, x, 0, x + .008, .018)
    pen.restore()
    pen.save()
    pen.translate(side * .232, -.09)
    pen.scale(side * 1.16, 1.16)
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
