import type { PersonId } from '../cast'
import type { Manner } from '../talks'
import type { Ink } from '@/shared/engine/toon'
import type { Walker } from './people'

/** A street runs along z, and the walk starts near z = 10. */
export interface Spot {
  x: number
  z: number
  /** Which way the open street lies from here. The camera of a conversation stands there. */
  facing: number
  /** On which side of this person the player stops to talk. */
  side: 1 | -1
  waits: Manner
}
export interface Point { x: number; z: number }
export type Solid = [left: number, right: number, back: number, front: number]
export const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
/** How far a walker gets: to both sides of the middle, towards the start, and away from it. */
export interface Bounds { x: number; near: number; far: number }
/** Everything in a place that the walk needs to know. */
export interface Plan {
  people: Partial<Record<PersonId, Spot>>
  start: Point & { yaw: number }
  bounds: Bounds
  /** Passers-by go back and forth between two points. */
  strolls: readonly { who: Walker; x: number; from: number; to: number }[]
  /** Where the errand of this place ends. */
  errandAt?: Point
}
export interface Stage {
  solids: Solid[]
  /** What moves by itself, such as petals or smoke. */
  drift: (t: number) => void
  /** How loud a passing train is now, from 0 to 1. */
  rumble?: () => number
  /** How the light of this place falls on people. */
  light?: (ink: Ink) => void
}

/** Where the player stands to talk: beside this person, so the camera sees both faces. */
export function seat({ x, z, facing, side }: Spot): Point {
  const out = .12
  return { x: x + Math.sin(facing) * out - Math.cos(facing) * side * 1.42, z: z + Math.cos(facing) * out + Math.sin(facing) * side * 1.42 }
}

/** `close` stays once it is set, so a bump sends nobody back to the middle. */
export interface Goal extends Point { close?: boolean }
/** Where to head now: down the open middle first, then in to the goal. Stalls and people stand at the sides. */
export function onTheWay(at: Point, goal: Goal, strolls: Plan['strolls']): Point {
  const left = goal.z - at.z
  goal.close ||= Math.abs(left) < 1.6
  if (goal.close) return goal
  const middle = strolls.reduce((sum, one) => sum + one.x / strolls.length, 0)
  return { x: middle, z: at.z + Math.sign(left) * 1.5 }
}

const body = .36, elbow = .85
/** Moves a walker out of walls, things and other people. */
export function pushOut(at: Point, bounds: Bounds, solids: readonly Solid[], others: readonly Point[]) {
  at.x = Math.min(bounds.x, Math.max(-bounds.x, at.x))
  at.z = Math.min(bounds.near, Math.max(bounds.far, at.z))
  for (const solid of solids) {
    const left = solid[0], right = solid[1], back = solid[2], front = solid[3]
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
