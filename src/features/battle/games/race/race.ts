import { stepOf } from '../../shared/battle'

export const laneCount = 4
export const laneWidth = 2.6
export const laneColors = ['#ff6f87', '#2fc4b8', '#ffb03d', '#a98bff']
/** Middle of a lane, measured from the middle of the road. */
export const laneAt = (lane: number) => (lane - (laneCount - 1) / 2) * laneWidth

export const hearts = 5
export const heartsOf = (health: readonly number[]) => Math.ceil(health[0] / 20)

/** Rivals start ahead and gain a fixed distance per question, so thinking longer costs nothing. */
const rivals = [{ lead: 2.7, pace: .74 }, { lead: 2.1, pace: .69 }, { lead: 1.4, pace: .66 }]
export const rivalSteps = (turns: number) => rivals.map(({ lead, pace }) => lead + pace * turns)

export function standings(health: readonly number[], turns: number) {
  const steps = stepOf(health)
  const others = rivalSteps(turns)
  return { steps, others, place: 1 + others.filter(other => other > steps).length }
}

export type Pace = 'wait' | 'cruise' | 'gas' | 'boost' | 'super' | 'slip'
const speeds: Record<Exclude<Pace, 'wait'>, number> = { cruise: 17, gas: 27, boost: 38, super: 48, slip: 4 }
/** The road slows down for a driver who has not picked a lane, and stops short of the gate. */
export const speedFor = (pace: Pace, gate: number) => pace === 'wait' ? Math.min(speeds.cruise, Math.max(0, gate - 6.5) * .8) : speeds[pace]
export const kmh = (speed: number) => Math.round(speed * 5.2)
