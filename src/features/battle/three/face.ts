import { CanvasTexture } from 'three'

export type Mood = 'calm' | 'half' | 'blink' | 'smile' | 'wink' | 'joy' | 'bold' | 'ouch' | 'dizzy' | 'sad'
export interface FaceStyle {
  /** Iris from top to bottom, then the glow at the lower edge. */
  iris: [string, string, string]
  lash: string
  brow: string
  /** Outer corners: level, raised like a cat, or lowered and sweet. */
  shape?: 'round' | 'sharp' | 'gentle' | 'cool'
  /** How far the upper lid rests over the eye, from 0 to 1. */
  lid?: number
  brows?: 'soft' | 'worry' | 'smug' | 'brave' | 'fierce' | 'level'
  mouth?: 'beam' | 'smile' | 'cat' | 'fang' | 'smirk' | 'soft' | 'grin' | 'line'
  pupil?: 'round' | 'star' | 'heart' | 'moon' | 'slit'
  blush?: string
  /** Small detail on the cheek. */
  mark?: 'scar' | 'plaster' | 'mole'
  /** Mochi judges with half-closed eyes and goes feral when attacking. */
  silly?: boolean
  /** Animal muzzle painted under the features. */
  mask?: string
}

/** Parts of the head covered by each painted layer, in head units. */
const half = .46
export const faceArea = { left: -half, right: half, bottom: -.42, top: .2 }
const whiteArea = { ...faceArea, bottom: -.26, top: .08 }
export const browArea = { ...faceArea, bottom: .04, top: .28 }
const irisArea = { ...faceArea, bottom: -.28, top: .1 }
type Area = typeof faceArea

const scale = 720
const tau = Math.PI * 2
const eyeAt = { x: .213, y: -.09, size: 1.18 }
/** Boys get slightly smaller eyes with a flatter lid, heavier brows and no lash flicks. */
const eyeSize = (style: FaceStyle) => style.shape === 'cool' ? 1.04 : style.silly ? 1.22 : style.mask ? 1.13 : eyeAt.size

type Pen = CanvasRenderingContext2D

/** Stacks layers in one canvas. `slots` tells the shader where each one ended up. */
function sheet(areas: Area[], paint: ((pen: Pen) => void)[]) {
  const heights = areas.map(area => area.top - area.bottom)
  const total = heights.reduce((sum, height) => sum + height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(half * 2 * scale)
  canvas.height = Math.round(total * scale)
  const pen = canvas.getContext('2d')!
  let offset = 0
  areas.forEach((area, i) => {
    pen.save()
    pen.beginPath()
    pen.rect(0, offset * scale, canvas.width, heights[i] * scale)
    pen.clip()
    // Head units with y up and the origin at the head center.
    pen.setTransform(scale, 0, 0, -scale, half * scale, (offset + area.top) * scale)
    pen.lineCap = 'round'
    paint[i](pen)
    pen.restore()
    offset += heights[i]
  })
  // Colors stay premultiplied and in sRGB, so soft edges blend like they do on the canvas.
  const texture = new CanvasTexture(canvas)
  texture.premultiplyAlpha = true
  texture.anisotropy = 4
  return texture
}

/** Shader rectangles for a stack: head area (left, bottom, width, height) and its place in the texture (v, height). */
function slots(areas: Area[]) {
  const total = areas.reduce((sum, area) => sum + area.top - area.bottom, 0)
  let offset = 0
  return areas.map(area => {
    const height = area.top - area.bottom
    offset += height
    return { area: [area.left, area.bottom, half * 2, height] as const, place: [1 - offset / total, height / total] as const }
  })
}
export const moodSlots = slots([faceArea, whiteArea, browArea])
export const irisSlots = slots([irisArea, irisArea])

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

function mix(a: string, b: string, amount: number) {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16)
  return '#' + [1, 3, 5].map(i => Math.round(at(a, i) + (at(b, i) - at(a, i)) * amount).toString(16).padStart(2, '0')).join('')
}

/** Runs `paint` once per eye, with the outer corner toward +x. */
function eachEye(pen: Pen, size: number, paint: (side: number) => void, y = eyeAt.y) {
  for (const side of [-1, 1]) {
    pen.save()
    pen.translate(side * eyeAt.x, y)
    pen.scale(side * size, size)
    paint(side)
    pen.restore()
  }
}

const corners = {
  round: { inner: -.006, outer: .004, top: .106, wing: .012 },
  sharp: { inner: -.03, outer: .032, top: .1, wing: .026 },
  gentle: { inner: .01, outer: -.018, top: .106, wing: -.004 },
  cool: { inner: -.03, outer: .016, top: .09, wing: -.03 },
}

/** Lids of an open eye, or null when the mood closes or replaces it. */
function lids(style: FaceStyle, mood: Mood, side: number) {
  if (mood === 'blink' || mood === 'joy' || mood === 'ouch' || mood === 'dizzy') return null
  if (mood === 'wink' && side > 0) return null
  if (style.silly && mood === 'bold') return null
  const { inner, outer, top, wing } = corners[style.shape ?? 'round']
  const rest = style.lid ?? .1
  const [lid, squeeze] = {
    calm: [style.silly ? .82 : rest, style.silly ? .12 : style.shape === 'cool' ? .42 : 0], half: [.72, .1], smile: [rest * .6, .62], wink: [rest * .6, .62], bold: [.2, .3], sad: [.24, 0],
  }[mood as 'calm']
  return { inner, outer, wing, top: top - lid * .09, bottom: -.117 + squeeze * .034, flat: !!style.silly && mood === 'calm' }
}
type Lids = NonNullable<ReturnType<typeof lids>>

function opening(pen: Pen, { inner, outer, top, bottom, flat }: Lids) {
  pen.beginPath()
  if (flat) {
    pen.moveTo(-.108, top - .008)
    pen.quadraticCurveTo(.02, top + .018, .118, top - .016)
  } else {
    pen.moveTo(-.104, inner)
    pen.bezierCurveTo(-.1, inner + (top - inner) * .72, -.056, top, .002, top)
    pen.bezierCurveTo(.062, top, .11, outer + (top - outer) * .74, .117, outer)
  }
  pen.bezierCurveTo(.113, outer + (bottom - outer) * .62, .07, bottom, .008, bottom)
  pen.bezierCurveTo(-.052, bottom, -.1, inner + (bottom - inner) * .62, -.104, flat ? top - .008 : inner)
  pen.closePath()
}

function paintWhites(pen: Pen, style: FaceStyle, mood: Mood) {
  eachEye(pen, eyeSize(style), side => {
    const shape = lids(style, mood, side)
    if (!shape) return
    opening(pen, shape)
    const white = pen.createLinearGradient(0, shape.top, 0, -.12)
    white.addColorStop(0, '#c3b3da')
    white.addColorStop(.32, '#f1eaf8')
    white.addColorStop(.6, '#ffffff')
    pen.fillStyle = white
    pen.fill()
  })
}

function closedEye(pen: Pen, style: FaceStyle, mood: Mood, side: number) {
  pen.strokeStyle = pen.fillStyle = style.lash
  if (mood === 'blink') {
    line(pen, .022, -.104, -.028, .01, -.092, .122, -.02)
    line(pen, .012, .11, -.034, .13, -.046, .15, -.046)
  } else if (mood === 'ouch') {
    pen.lineJoin = 'round'
    pen.lineWidth = .026
    pen.beginPath()
    pen.moveTo(.1, .072)
    pen.lineTo(-.085, 0)
    pen.lineTo(.1, -.072)
    pen.stroke()
  } else if (mood === 'dizzy') {
    pen.lineWidth = .017
    pen.beginPath()
    for (let i = 0; i <= 60; i++) {
      const a = i / 60 * tau * 2.4
      pen.lineTo(Math.cos(a) * i / 60 * .1, Math.sin(a) * i / 60 * .1)
    }
    pen.stroke()
  } else if (mood === 'bold') {
    // Mochi loses it: two eyes that cannot agree.
    const r = side < 0 ? .13 : .104
    pen.fillStyle = '#fff'
    pen.lineWidth = .016
    oval(pen, 0, .005, r, r)
    pen.fill()
    pen.stroke()
    pen.fillStyle = style.lash
    oval(pen, side * .035, side < 0 ? .043 : -.03, .023, .023)
    pen.fill()
  } else {
    // A tapered happy arc.
    pen.beginPath()
    pen.moveTo(-.112, -.05)
    pen.bezierCurveTo(-.07, .066, .07, .076, .122, -.04)
    pen.quadraticCurveTo(.136, -.052, .154, -.046)
    pen.quadraticCurveTo(.14, -.066, .114, -.064)
    pen.bezierCurveTo(.066, .036, -.062, .03, -.112, -.05)
    pen.fill()
  }
}

/** Lashes, lid shadow and lower lid. They sit above the moving iris. */
function openEye(pen: Pen, style: FaceStyle, shape: Lids) {
  const { inner, outer, top, bottom, wing, flat } = shape
  pen.save()
  opening(pen, shape)
  pen.clip()
  const shade = pen.createLinearGradient(0, top, 0, top - .085)
  shade.addColorStop(0, 'rgb(28 8 40 / .62)')
  shade.addColorStop(.35, 'rgb(28 8 40 / .3)')
  shade.addColorStop(1, 'rgb(28 8 40 / 0)')
  pen.fillStyle = shade
  pen.fillRect(-.2, -.2, .4, .4)
  pen.restore()

  const soft = mix(style.lash, '#c2566a', .42)
  // Upper lash: one tapered stroke that ends in a wing, warmer toward the nose.
  const ink = pen.createLinearGradient(-.12, 0, .03, 0)
  ink.addColorStop(0, soft)
  ink.addColorStop(1, style.lash)
  if (flat) {
    pen.strokeStyle = ink
    line(pen, .023, -.116, top - .004, .02, top + .024, .124, top - .012)
    pen.strokeStyle = style.lash
    line(pen, .013, .118, top - .012, .138, top - .01, .155, top + .003)
    pen.globalAlpha = .5
    line(pen, .0075, -.085, top + .046, .015, top + .072, .1, top + .038)
    line(pen, .0075, -.06, bottom - .03, .015, bottom - .046, .08, bottom - .024)
    pen.globalAlpha = 1
    return
  }
  pen.fillStyle = ink
  pen.beginPath()
  pen.moveTo(-.118, inner - .012)
  pen.bezierCurveTo(-.112, inner + (top - inner) * .86, -.062, top + .026, .004, top + .032)
  pen.bezierCurveTo(.07, top + .036, .118, outer + (top - outer) * .98, .133, outer + .044)
  if (style.shape === 'cool') pen.quadraticCurveTo(.142, outer + .02, .15, outer + .004)
  else pen.quadraticCurveTo(.147, outer + .024, .173, outer + .032 + wing)
  pen.quadraticCurveTo(.156, outer - .006, .12, outer - .018)
  pen.bezierCurveTo(.108, outer + (top - outer) * .66, .062, top - .009, .004, top - .008)
  pen.bezierCurveTo(-.052, top - .008, -.092, inner + (top - inner) * .58, -.118, inner - .012)
  pen.fill()
  if (style.shape !== 'cool') {
    pen.beginPath()
    pen.moveTo(.104, outer + (top - outer) * .84)
    pen.quadraticCurveTo(.13, outer + .08, .157, outer + .092 + wing)
    pen.quadraticCurveTo(.146, outer + .056, .126, outer + .042)
    pen.fill()
  }
  // Lower lid: just the outer third.
  pen.strokeStyle = soft
  line(pen, .0075, .112, outer - .034, .1, bottom + .022, .044, bottom + .002)
  pen.globalAlpha = .5
  line(pen, .0055, -.056, top + .048, .02, top + .078, .098, top + .024)
  pen.globalAlpha = 1
}

const irisSize = { x: .094, y: .126, lift: .004 }

/** A glassy iris: dark under the lid, lit from below, with a pupil that melts into the dark. */
function paintIris(pen: Pen, style: FaceStyle, side: number) {
  const [dark, mid, glow] = style.iris
  const { x: rx, y: ry } = irisSize
  const deep = mix(dark, '#140519', .65)
  pen.translate(0, irisSize.lift)
  pen.save()
  oval(pen, 0, 0, rx, ry)
  pen.clip()
  const base = pen.createLinearGradient(0, ry, 0, -ry)
  base.addColorStop(.1, deep)
  base.addColorStop(.44, dark)
  base.addColorStop(.74, mid)
  base.addColorStop(1, mix(mid, glow, .62))
  pen.fillStyle = base
  pen.fillRect(-.1, -.13, .2, .26)
  const light = pen.createRadialGradient(0, -.1, .004, 0, -.072, .092)
  light.addColorStop(0, mix(glow, '#ffffff', .22))
  light.addColorStop(.36, glow + 'af')
  light.addColorStop(1, glow + '00')
  pen.fillStyle = light
  pen.fillRect(-.1, -.13, .2, .2)
  // Fine rays around the pupil.
  pen.lineCap = 'butt'
  for (let i = 0; i < 22; i++) {
    const a = Math.PI + (i + .5) / 22 * Math.PI
    pen.strokeStyle = i % 2 ? mix(glow, '#ffffff', .3) : mid
    pen.globalAlpha = i % 2 ? .36 : .3
    line(pen, .0042, Math.cos(a) * .04, Math.sin(a) * .054, Math.cos(a) * .05, Math.sin(a) * .07, Math.cos(a) * .078, Math.sin(a) * .1)
  }
  pen.globalAlpha = 1
  // The rim is heavy at the top and almost gone at the bottom.
  const rim = pen.createLinearGradient(0, ry, 0, -ry)
  rim.addColorStop(0, deep)
  rim.addColorStop(.6, dark + 'e0')
  rim.addColorStop(1, mix(dark, mid, .5) + 'a0')
  pen.strokeStyle = rim
  pen.lineWidth = .024
  oval(pen, 0, 0, rx, ry)
  pen.stroke()

  const well = pen.createLinearGradient(0, .06, 0, -.052)
  well.addColorStop(0, '#150719')
  well.addColorStop(1, mix(dark, '#150719', .4))
  pen.fillStyle = well
  if (style.pupil === 'heart') heart(pen, 0, -.005, .046)
  else if (style.pupil === 'slit') {
    pen.beginPath()
    pen.moveTo(0, .08)
    pen.quadraticCurveTo(.067, .004, 0, -.069)
    pen.quadraticCurveTo(-.067, .004, 0, .08)
    pen.fill()
  } else {
    oval(pen, 0, .006, .048, .071)
    pen.fill()
  }
  pen.fillStyle = mix(glow, '#ffffff', .35)
  if (style.pupil === 'star') star(pen, 0, -.002, .032, 4, .36)
  if (style.pupil === 'moon') {
    // Undo the mirroring so both moons open the same way.
    pen.save()
    pen.scale(side, 1)
    pen.beginPath()
    pen.arc(-.002, -.002, .03, .85, tau - .85)
    pen.quadraticCurveTo(-.012, -.002, Math.cos(.85) * .03, Math.sin(.85) * .03 - .002)
    pen.fill()
    pen.restore()
  }
  // Light pooled along the lower edge.
  pen.beginPath()
  pen.ellipse(0, -.006, rx * .82, ry * .86, 0, 0, tau)
  pen.ellipse(0, .014, rx * .8, ry * .84, 0, 0, tau, true)
  pen.fillStyle = mix(glow, '#ffffff', .6) + 'c4'
  pen.fill()
  pen.restore()
}

/** Reflections move less than the iris, which makes the eye look wet. */
function paintShine(pen: Pen, style: FaceStyle, side: number) {
  pen.translate(0, irisSize.lift)
  pen.fillStyle = '#fff'
  pen.save()
  pen.translate(-side * .042, style.silly ? .009 : .032)
  pen.rotate(side * -.3)
  oval(pen, 0, 0, .027, .034)
  pen.fill()
  pen.restore()
  // Keep a small, crisp secondary glint even when the upper lid drops.
  if (style.shape === 'cool' || style.silly) {
    oval(pen, side * .041, -.055, .01, .012)
    pen.fill()
  } else {
    star(pen, side * .045, -.049, .024, 4, .43)
    oval(pen, -side * .065, -.006, .009, .011)
    pen.fill()
  }
  oval(pen, side * .018, -.082, .0055, .0065)
  pen.fill()
  pen.globalAlpha = .45
  pen.fillStyle = mix(style.iris[2], '#ffffff', .55)
  oval(pen, side * .038, .042, .014, .02)
  pen.fill()
  pen.globalAlpha = 1
}

/** Heights of the inner end, the arch and the outer end. */
function browLine(style: FaceStyle, mood: Mood, side: number): [number, number, number] {
  if (mood === 'bold') return [-.034, .004, .034]
  if (mood === 'ouch' || mood === 'sad' || mood === 'dizzy') return [.036, .03, -.026]
  const rest: [number, number, number] = {
    soft: [0, .026, 0], worry: [.024, .03, -.014], smug: side > 0 ? [.024, .056, .026] : [-.02, .004, .008], brave: [-.02, .012, .018],
    fierce: [-.036, .008, .03], level: [-.012, .004, -.002],
  }[style.brows ?? 'soft'] as [number, number, number]
  const raised = mood === 'smile' || mood === 'joy' || mood === 'wink' ? .02 : 0
  return rest.map(value => value + raised) as [number, number, number]
}

function paintBrows(pen: Pen, style: FaceStyle, mood: Mood) {
  eachEye(pen, 1, side => {
    if (style.silly && mood === 'calm' && side < 0) return
    const [inner, arch, outer] = browLine(style, mood, side)
    const thick = (mood === 'bold' ? .012 : .0095) * (style.shape === 'cool' ? 1.65 : 1)
    pen.fillStyle = style.brow
    pen.beginPath()
    pen.moveTo(-.074, inner - thick * .7)
    pen.quadraticCurveTo(-.082, inner + thick * .5, -.07, inner + thick)
    pen.quadraticCurveTo(.012, arch + thick * 1.9, .096, outer)
    pen.quadraticCurveTo(.014, arch - thick * .4, -.074, inner - thick * .7)
    pen.fill()
  }, style.shape === 'cool' ? .118 : .142)
}

function openMouth(pen: Pen, style: FaceStyle, width: number, height: number, cat = false) {
  pen.fillStyle = '#a62f4e'
  pen.strokeStyle = mix(style.lash, '#a62f4e', .35)
  pen.lineWidth = .0085
  pen.lineJoin = 'round'
  const lips = new Path2D()
  lips.moveTo(-width, .004)
  if (cat) {
    lips.quadraticCurveTo(-width * .5, -.03, 0, .002)
    lips.quadraticCurveTo(width * .5, -.03, width, .004)
  } else lips.quadraticCurveTo(0, -.018, width, .004)
  lips.bezierCurveTo(width * 1.02, -height * .95, width * .5, -height, 0, -height)
  lips.bezierCurveTo(-width * .5, -height, -width * 1.02, -height * .95, -width, .004)
  lips.closePath()
  pen.save()
  pen.clip(lips)
  pen.fillRect(-.2, -.3, .4, .4)
  pen.fillStyle = '#ff8f98'
  oval(pen, 0, -height * 1.04, width * .74, height * .5)
  pen.fill()
  if (!cat && width > .06 && style.mouth !== 'beam') {
    pen.fillStyle = '#fff'
    pen.beginPath()
    pen.roundRect(-width * .66, -.026, width * 1.32, .03, .008)
    pen.fill()
  }
  pen.restore()
  pen.stroke(lips)
}

function fang(pen: Pen, x: number, y: number) {
  pen.fillStyle = '#fff'
  pen.beginPath()
  pen.moveTo(x - .012, y + .004)
  pen.lineTo(x + .002, y - .026)
  pen.lineTo(x + .014, y + .004)
  pen.fill()
}

function mouth(pen: Pen, style: FaceStyle, mood: Mood) {
  pen.strokeStyle = style.lash
  const cat = style.mouth === 'fang' || style.mouth === 'cat'
  if (style.silly && mood === 'bold') {
    openMouth(pen, style, .12, .115)
    pen.fillStyle = '#ff8ba3'
    pen.lineWidth = .009
    pen.beginPath()
    pen.moveTo(-.035, -.05)
    pen.bezierCurveTo(-.05, -.16, .06, -.17, .05, -.05)
    pen.fill()
    pen.stroke()
  } else if (mood === 'joy' || mood === 'bold' || (mood === 'smile' || mood === 'wink') && !style.silly) {
    const [width, height] = mood === 'joy' ? [.082, .096] : mood === 'bold' ? [.068, .076] : [.074, .082]
    openMouth(pen, style, width, height, cat)
    if (style.mouth === 'fang' || style.mouth === 'smirk' || style.mouth === 'grin') fang(pen, width * .52, -.012)
  } else if (mood === 'ouch' || mood === 'dizzy') {
    line(pen, .012, -.055, -.022, -.04, .004, -.02, -.016, 0, -.036, .018, -.016, .038, .004, .054, -.02)
  } else if (mood === 'sad') {
    line(pen, .012, -.038, -.03, 0, .006, .038, -.03)
  } else if (style.silly) {
    line(pen, .013, -.09, .012, -.065, -.053, -.012, .002, .032, -.05, .087, .014)
    pen.fillStyle = '#ff8ba3'
    pen.beginPath()
    pen.moveTo(.008, -.017)
    pen.bezierCurveTo(-.004, -.106, .071, -.095, .057, -.017)
    pen.fill()
    pen.lineWidth = .0085
    pen.stroke()
  } else if (style.mouth === 'beam') openMouth(pen, style, .085, .092)
  else if (style.mouth === 'grin') {
    // Teeth first, higher on one side.
    pen.fillStyle = '#fff'
    pen.lineWidth = .0095
    pen.lineJoin = 'round'
    pen.beginPath()
    pen.moveTo(-.068, -.002)
    pen.quadraticCurveTo(.01, -.02, .086, .022)
    pen.quadraticCurveTo(.07, -.058, .004, -.056)
    pen.quadraticCurveTo(-.048, -.05, -.068, -.002)
    pen.fill()
    pen.stroke()
    line(pen, .005, -.052, -.028, .01, -.044, .072, -.01)
    fang(pen, .05, -.004)
  } else if (style.mouth === 'line') line(pen, .0115, -.032, -.012, .004, -.022, .036, -.004)
  else if (style.mouth === 'smile') openMouth(pen, style, .054, .058)
  else if (style.mouth === 'fang') {
    openMouth(pen, style, .056, .052, true)
    fang(pen, .03, -.012)
  } else if (style.mouth === 'smirk') {
    line(pen, .0115, -.05, -.004, -.008, -.044, .046, -.008, .056, -.002, .064, .01)
  } else if (style.mouth === 'cat') line(pen, .0115, -.05, .004, -.034, -.03, 0, -.004, .034, -.03, .05, .004)
  else line(pen, .0115, -.036, 0, 0, -.036, .036, 0)
}

function muzzle(pen: Pen, color: string) {
  pen.fillStyle = color
  oval(pen, -.17, -.02, .2, .205)
  pen.fill()
  oval(pen, .17, -.02, .2, .205)
  pen.fill()
  oval(pen, 0, -.225, .3, .19)
  pen.fill()
  pen.fillStyle = '#8b5038'
  oval(pen, -.024, -.172, .0095, .0075)
  pen.fill()
  oval(pen, .024, -.172, .0095, .0075)
  pen.fill()
}

function cheekMark(pen: Pen, style: FaceStyle) {
  if (style.mark === 'mole') {
    pen.fillStyle = style.lash
    oval(pen, .262, -.232, .0085, .0085)
    pen.fill()
  } else if (style.mark === 'scar') {
    pen.strokeStyle = '#c8604f'
    line(pen, .0085, -.335, -.2, -.305, -.225, -.262, -.262)
    line(pen, .006, -.318, -.238, -.303, -.226, -.286, -.216)
  } else {
    pen.save()
    pen.translate(.305, -.235)
    pen.rotate(-.32)
    pen.fillStyle = '#fff4dc'
    pen.strokeStyle = '#c79a6a'
    pen.lineWidth = .005
    pen.beginPath()
    pen.roundRect(-.058, -.021, .116, .042, .02)
    pen.fill()
    pen.stroke()
    pen.fillStyle = '#f0cfa0'
    pen.fillRect(-.021, -.0185, .042, .037)
    pen.restore()
  }
}

function paintFeatures(pen: Pen, style: FaceStyle, mood: Mood) {
  if (style.mask) {
    muzzle(pen, style.mask)
    // Leave holes so the eyes below show through.
    pen.globalCompositeOperation = 'destination-out'
    eachEye(pen, eyeSize(style), side => {
      const shape = lids(style, mood, side)
      if (!shape) return
      opening(pen, shape)
      pen.fill()
    })
    pen.globalCompositeOperation = 'source-over'
  }
  const blush = style.blush ?? '#ff7d8c'
  const bright = mood === 'joy' || mood === 'ouch' || mood === 'smile' || mood === 'wink'
  for (const side of [-1, 1]) {
    pen.save()
    pen.translate(side * .304, -.251)
    const glow = pen.createRadialGradient(0, 0, 0, 0, 0, .1)
    glow.addColorStop(0, blush)
    glow.addColorStop(.45, blush + '9a')
    glow.addColorStop(1, blush + '00')
    pen.save()
    pen.scale(1.22, .67)
    pen.globalAlpha = (bright ? .82 : .54) * (style.shape === 'cool' ? .6 : 1)
    pen.fillStyle = glow
    pen.fillRect(-.1, -.1, .2, .2)
    pen.restore()
    if (style.shape !== 'cool' && !style.mask) {
      pen.fillStyle = '#fff8ed'
      oval(pen, side * .048, .009, .012, .007)
      pen.fill()
    }
    pen.strokeStyle = blush
    if (style.shape !== 'cool') for (const x of [-.026, .002, .03]) line(pen, .006, x - .008, -.014, x, 0, x + .008, .014)
    pen.restore()
  }
  if (style.mark) cheekMark(pen, style)
  eachEye(pen, eyeSize(style), side => {
    const shape = lids(style, mood, side)
    if (shape) openEye(pen, style, shape)
    else closedEye(pen, style, mood === 'wink' ? 'joy' : mood, side)
  })
  if (!style.mask) {
    pen.fillStyle = '#e08f86'
    oval(pen, .003, -.192, .0075, .005)
    pen.fill()
  }
  pen.save()
  pen.translate(0, style.mask ? -.255 : -.262)
  mouth(pen, style, mood)
  pen.restore()
  if (mood === 'ouch' || mood === 'sad') {
    pen.fillStyle = '#a9e4ff'
    pen.strokeStyle = '#5a9cc9'
    pen.lineWidth = .006
    for (const side of [-1, 1]) {
      pen.beginPath()
      pen.moveTo(side * .33, -.14)
      pen.bezierCurveTo(side * .294, -.194, side * .304, -.235, side * .34, -.23)
      pen.bezierCurveTo(side * .38, -.226, side * .37, -.179, side * .33, -.14)
      pen.fill()
      pen.stroke()
      pen.save()
      pen.fillStyle = '#fff'
      oval(pen, side * .328, -.19, .009, .013)
      pen.fill()
      pen.restore()
    }
  }
}

/** One mood: features, the whites that also mask the iris, and brows. */
export const paintMood = (style: FaceStyle, mood: Mood) => sheet([faceArea, whiteArea, browArea], [
  pen => paintFeatures(pen, style, mood),
  pen => paintWhites(pen, style, mood),
  pen => paintBrows(pen, style, mood),
])

/** Irises and their reflections, shared by every mood. */
export const paintEyes = (style: FaceStyle) => sheet([irisArea, irisArea], [
  pen => eachEye(pen, eyeSize(style), side => paintIris(pen, style, side)),
  pen => eachEye(pen, eyeSize(style), side => paintShine(pen, style, side)),
])
