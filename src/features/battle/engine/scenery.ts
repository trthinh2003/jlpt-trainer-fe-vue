import { CanvasTexture, SRGBColorSpace } from 'three'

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
