import type { Plan } from './plan'

const fromLeft = Math.PI / 2, fromRight = -Math.PI / 2
export const posts = [22.45, 11.05, -.35, -11.75, -23.15]
export const edge = 3.36
export const platformPlan: Plan = {
  start: { x: -.04, z: 12.05, yaw: Math.PI },
  bounds: { x: 3.86, near: 14.5, far: -20.5 },
  people: {
    tanaka: { x: 2.38, z: 6.25, facing: fromRight, side: -1, waits: 'watch' },
    kiosk: { x: -3.49, z: .75, facing: fromLeft + .72, side: 1, waits: 'serve' },
    guard: { x: 2.38, z: -5.5, facing: fromRight, side: -1, waits: 'check' },
    boss: { x: -2.64, z: -9.5, facing: fromLeft, side: 1, waits: 'phone' },
    grandpa: { x: -2.6, z: -15.4, facing: fromLeft, side: 1, waits: 'luggage' },
  },
  strolls: [{ who: 'worker', x: .78, from: -6, to: 13 }, { who: 'neighbor', x: -1.34, from: 6.4, to: -15 }],
}
