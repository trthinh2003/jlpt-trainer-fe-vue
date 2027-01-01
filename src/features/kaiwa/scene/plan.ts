import type { Manner, PersonId } from '../talks'

/** The street runs along z: the station is at the far end, the walk starts near z = 10. */
export interface Spot {
  x: number
  z: number
  /** Which way the open street lies from here. The camera of a conversation stands there. */
  facing: number
  /** On which side of this person the player stops to talk. */
  side: 1 | -1
  waits: Manner
}
const fromLeft = Math.PI / 2, fromRight = -Math.PI / 2

export const people: Record<PersonId, Spot> = {
  clerk: { x: -3.05, z: 4.1, facing: fromLeft, side: 1, waits: 'hello' },
  florist: { x: 2.9, z: 6.7, facing: fromRight, side: -1, waits: 'serve' },
  student: { x: -2.9, z: -8.9, facing: fromLeft, side: 1, waits: 'rest' },
  granny: { x: 2.9, z: -3.3, facing: fromRight, side: -1, waits: 'rest' },
  officer: { x: 2.75, z: -11.3, facing: fromRight, side: -1, waits: 'rest' },
  attendant: { x: 1.55, z: -22.6, facing: 0, side: 1, waits: 'serve' },
}
export const postboxAt = { x: 4.2, z: 8.75 }

export const start = { x: .2, z: 10.6, yaw: Math.PI }
export const bounds = { x: 3.95, near: 14.5, far: -23.3 }
/** Passers-by go back and forth between two points. */
export const strolls = [{ who: 'worker', x: 1.25, from: -4.6, to: 13 }, { who: 'neighbor', x: -1.35, from: -11, to: 13.4 }] as const

export const poles: [x: number, z: number][] = [[3.75, 11], [-3.75, -2.6], [3.75, -7.9]]
export const trees: [x: number, z: number][] = [[-4.5, -11.4], [5.6, -20.6], [-5.8, -20.8]]

export interface Point { x: number; z: number }
export type Solid = [left: number, right: number, back: number, front: number]
export const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)

/** Where the player stands to talk: beside this person, so the camera sees both faces. */
export function seat({ x, z, facing, side }: Spot): Point {
  const out = .12
  return { x: x + Math.sin(facing) * out - Math.cos(facing) * side * 1.42, z: z + Math.cos(facing) * out + Math.sin(facing) * side * 1.42 }
}

const body = .36, elbow = .85
/** Moves a walker out of walls, things and other people. */
export function pushOut(at: Point, solids: readonly Solid[], others: readonly Point[]) {
  at.x = Math.min(bounds.x, Math.max(-bounds.x, at.x))
  at.z = Math.min(bounds.near, Math.max(bounds.far, at.z))
  for (const [left, right, back, front] of solids) {
    const x = Math.min(right, Math.max(left, at.x)), z = Math.min(front, Math.max(back, at.z))
    const away = Math.hypot(at.x - x, at.z - z)
    if (away >= body) continue
    if (away > 1e-5) {
      at.x = x + (at.x - x) / away * body
      at.z = z + (at.z - z) / away * body
    } else if (Math.min(at.x - left, right - at.x) < Math.min(at.z - back, front - at.z)) at.x = at.x - left < right - at.x ? left - body : right + body
    else at.z = at.z - back < front - at.z ? back - body : front + body
  }
  for (const other of others) {
    const away = gap(other, at)
    if (away >= elbow || away < 1e-4) continue
    at.x = other.x + (at.x - other.x) / away * elbow
    at.z = other.z + (at.z - other.z) / away * elbow
  }
}
