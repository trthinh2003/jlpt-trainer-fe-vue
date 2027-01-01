export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
/** Rises to 1 at `peak`, then falls back to 0 at `end`. */
export const pulse = (x: number, peak: number, end: number) => x < peak ? smooth(0, peak, x) : 1 - smooth(peak, end, x)
