import { CanvasTexture, CylinderGeometry, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, type Texture } from 'three'
import { ball, fade, lock, releaseTree, Sculpt, star, plate, surface } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'
import { laneAt, laneColors, laneCount, laneWidth } from './race'

const font = '"Nunito", "Zen Kaku Gothic New", system-ui, sans-serif'

function painted(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.anisotropy = 8
  return { map, pen: canvas.getContext('2d')! }
}

/** Splits a meaning into lines that fit the board. */
export function wrap(text: string, room: number, measure: (text: string) => number) {
  const lines: string[] = []
  for (const word of text.split(/\s+/)) {
    const last = lines.at(-1)
    if (last !== undefined && measure(`${last} ${word}`) <= room) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

function writeSign(pen: CanvasRenderingContext2D, text: string, lane: number) {
  const { width, height } = pen.canvas
  const color = laneColors[lane]
  pen.clearRect(0, 0, width, height)
  pen.fillStyle = color
  pen.beginPath()
  pen.roundRect(4, 4, width - 8, height - 8, 58)
  pen.fill()
  pen.fillStyle = '#fffdf6'
  pen.beginPath()
  pen.roundRect(22, 22, width - 44, height - 44, 42)
  pen.fill()
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  let size = 150
  let lines = [text]
  for (; size > 30; size -= 6) {
    pen.font = `800 ${size}px ${font}`
    lines = wrap(text, width - 84, part => pen.measureText(part).width)
    if (lines.length * size * 1.08 <= height - 92 && lines.every(line => pen.measureText(line).width <= width - 84)) break
  }
  if (lines.length > 6) lines = [...lines.slice(0, 5), '…']
  pen.fillStyle = '#33264a'
  lines.forEach((line, i) => pen.fillText(line, width / 2, height / 2 + 8 + (i - (lines.length - 1) / 2) * size * 1.08))
  pen.fillStyle = color
  pen.beginPath()
  pen.arc(width / 2, 6, 58, 0, Math.PI)
  pen.fill()
  pen.fillStyle = '#fff'
  pen.font = `900 58px ${font}`
  pen.fillText(String(lane + 1), width / 2, 30)
}

/** Four small gates side by side. Each board carries one meaning. */
export function createGate(tint: string) {
  const root = new Group()
  const ink = createInk(.014, tint)
  const frame = new Sculpt()
  const edge = laneCount * laneWidth / 2
  for (let i = 0; i <= laneCount; i++) {
    const x = i * laneWidth - edge
    frame.add(new CylinderGeometry(.13, .16, 4.7, 14), fade('#ff7a68', '#d83b52', 4.4, .4), { at: [x, 2.35, 0] })
    frame.add(new CylinderGeometry(.21, .24, .42, 14), '#43355e', { at: [x, .21, 0] })
    frame.add(ball(.2), '#ffd76a', { at: [x, 4.86, 0] }, surface.gem)
  }
  frame.add(lock([[-edge - .9, 4.66, 0], [-edge / 2, 4.42, 0], [0, 4.4, 0], [edge / 2, 4.42, 0], [edge + .9, 4.66, 0]], [.17, .16, .16, .17], { flat: 1, steps: 20, sides: 6 }), '#e8505b')
  root.add(inked(frame.build()!, ink))
  const board = new PlaneGeometry(2.42, 1.62)
  const boards = laneColors.map((color, lane) => {
    const hanger = new Group()
    hanger.position.set(laneAt(lane), 4.3, .06)
    const { map, pen } = painted(640, 428)
    const material = new MeshBasicMaterial({ map, transparent: true, toneMapped: false })
    const sign = new Mesh(board, material)
    sign.position.y = -.94
    sign.rotation.x = -.05
    hanger.add(sign, inked(new Sculpt()
      .add(lock([[-.7, 0, 0], [-.7, -.2, 0]], [.03, .03], { flat: 1, steps: 2, sides: 6 }), '#43355e')
      .add(lock([[.7, 0, 0], [.7, -.2, 0]], [.03, .03], { flat: 1, steps: 2, sides: 6 }), '#43355e')
      .add(plate(star(.17), .05, .014), color, { at: [0, .16, .1] }, surface.gem).build()!, ink))
    root.add(hanger)
    return { hanger, map, pen, material }
  })
  root.visible = false
  return {
    root,
    write(labels: string[]) {
      boards.forEach(({ pen, map }, lane) => {
        writeSign(pen, labels[lane] ?? '', lane)
        map.needsUpdate = true
      })
    },
    update(time: number, chosen: number | null) {
      boards.forEach(({ hanger, material }, lane) => {
        const picked = lane === chosen
        hanger.rotation.x = .05 * Math.sin(time * 2.4 + lane)
        hanger.scale.setScalar(picked ? 1.07 + .02 * Math.sin(time * 9) : 1)
        material.color.set(chosen === null || picked ? '#ffffff' : '#c9c1d8')
      })
    },
    dispose() {
      releaseTree(root)
      board.dispose()
      for (const { map, material } of boards) {
        map.dispose()
        material.dispose()
      }
      ink.body.dispose()
      ink.outline?.dispose()
    },
  }
}

/** The start and finish arch. */
export function createArch(tint: string) {
  const root = new Group()
  const ink = createInk(.016, tint)
  const art = new Sculpt()
  for (const side of [-1, 1]) {
    art.add(new CylinderGeometry(.34, .42, 6.6, 18), fade('#fff8ea', '#ffd9a8', 6.4, 0), { at: [side * 6.5, 3.3, 0] })
    for (let i = 0; i < 4; i++) art.add(new CylinderGeometry(.385, .395, .5, 18), i % 2 ? '#43355e' : '#ff6f87', { at: [side * 6.5, 1 + i * 1.5, 0] })
    art.add(ball(.5), '#ffd76a', { at: [side * 6.5, 6.9, 0] }, surface.gem)
    art.add(plate(star(.62), .14, .04), '#ff6f87', { at: [side * 6.5, 7.75, 0] }, surface.gem)
  }
  art.add(ball(6.9, .95, .2, 8, 40), '#fffaf0', { at: [0, 5.7, -.05] })
  root.add(inked(art.build()!, ink))
  const textures: Record<'start' | 'goal', Texture> = { start: banner('スタート', '#2fa79c'), goal: banner('ゴール', '#e8455f') }
  const material = new MeshBasicMaterial({ map: textures.start, transparent: true, toneMapped: false })
  const cloth = new Mesh(new PlaneGeometry(13.4, 1.72), material)
  cloth.position.set(0, 5.7, .2)
  root.add(cloth)
  return {
    root,
    show(kind: 'start' | 'goal') { material.map = textures[kind] },
    dispose() {
      releaseTree(root)
      material.dispose()
      for (const map of Object.values(textures)) map.dispose()
      ink.body.dispose()
      ink.outline?.dispose()
    },
  }
}

function banner(text: string, color: string) {
  const { map, pen } = painted(1536, 196)
  const cell = 32.66
  for (let i = 0; i < 47; i++) for (let j = 0; j < 6; j++) {
    const middle = Math.abs(i - 23) < 11
    pen.fillStyle = middle ? color : (i + j) % 2 ? '#33264a' : '#fffdf6'
    pen.fillRect(i * cell, j * cell, cell + 1, cell + 1)
  }
  pen.fillStyle = '#fff'
  pen.font = `900 138px ${font}`
  pen.textAlign = 'center'
  pen.textBaseline = 'middle'
  pen.fillText(text, 768, 104)
  return map
}
