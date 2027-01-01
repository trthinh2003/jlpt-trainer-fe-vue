import type { Plan } from './plan'

/** The station is at the far end. */
const fromLeft = Math.PI / 2, fromRight = -Math.PI / 2

const people: Plan['people'] = {
  clerk: { x: -3.05, z: 4.1, facing: fromLeft, side: 1, waits: 'hello' },
  florist: { x: 2.9, z: 6.7, facing: fromRight, side: -1, waits: 'serve' },
  student: { x: -2.9, z: -8.9, facing: fromLeft, side: 1, waits: 'rest' },
  granny: { x: 2.9, z: -3.3, facing: fromRight, side: -1, waits: 'rest' },
  officer: { x: 2.75, z: -11.3, facing: fromRight, side: -1, waits: 'rest' },
  attendant: { x: 1.55, z: -22.6, facing: 0, side: 1, waits: 'serve' },
}
export const postboxAt = { x: 4.2, z: 8.75 }

const start = { x: .2, z: 10.6, yaw: Math.PI }
const bounds = { x: 3.95, near: 14.5, far: -23.3 }

export const poles: [x: number, z: number][] = [[3.75, 11], [-3.75, -2.6], [3.75, -7.9]]
export const trees: [x: number, z: number][] = [[-4.5, -11.4], [5.6, -20.6], [-5.8, -20.8]]

export const stationPlan: Plan = {
  people, start, bounds, errandAt: postboxAt,
  strolls: [{ who: 'worker', x: 1.25, from: -4.6, to: 13 }, { who: 'neighbor', x: -1.35, from: -11, to: 13.4 }],
}
