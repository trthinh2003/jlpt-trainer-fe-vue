import { CanvasTexture, Shape, SRGBColorSpace } from 'three'
import { ball, fade, plate, type P3, type Sculpt } from './sculpt'

/** Repeatable scatter, so the garden looks the same on every visit. */
export function scatter(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

export function gradient(stops: [number, string][], extra?: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const pen = canvas.getContext('2d')!
  const paint = pen.createLinearGradient(0, 0, 0, 256)
  for (const [at, color] of stops) paint.addColorStop(at, color)
  pen.fillStyle = paint
  pen.fillRect(0, 0, 512, 256)
  extra?.(pen)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function outline(points: [number, number][]) {
  const shape = new Shape().moveTo(...points[0])
  for (const [x, y] of points.slice(1)) shape.lineTo(x, y)
  return plate(shape, .02, 0)
}

/** Mountain line that continues below the horizon. */
export const ridge = (points: [number, number][]) => outline([[points[0][0], -1], ...points, [points[points.length - 1][0], -1]])

export function cloud(sculpt: Sculpt, at: P3, size: number) {
  for (const [x, y, r] of [[-1, 0, .5], [-.4, .22, .68], [.35, .12, .6], [1, -.05, .42]])
    sculpt.add(ball(r * size, r * size * .72, r * size * .5, 2, 16), fade('#ffffff', '#ffe3ee', at[1] + .3 * size, at[1] - .4 * size), { at: [at[0] + x * size, at[1] + y * size, at[2]] })
}
