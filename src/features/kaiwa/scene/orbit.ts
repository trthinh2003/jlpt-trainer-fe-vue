import type { Bounds, Point } from './plan'

export const nearest = 3.3, usual = 5.1, farthest = 7.2
/** Closer than this, the player's head would fill the screen. The camera then looks past them. */
export const tight = 2

/** How far behind `at` the camera can stand before it leaves the street. Turning always works, the camera only comes closer. */
export function room(at: Point, yaw: number, want: number, { x, far }: Bounds) {
  const wall = x - .7, dx = Math.sin(yaw), dz = Math.cos(yaw)
  let left = want
  if (Math.abs(dx) > 1e-4) left = Math.min(left, (Math.sign(dx) * wall - at.x) / dx)
  if (dz < -1e-4) left = Math.min(left, (far + .3 - at.z) / dz)
  return Math.max(0, left)
}
