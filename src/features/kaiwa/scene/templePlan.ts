import type { Plan } from './plan'

const fromLeft = Math.PI / 2, fromRight = -Math.PI / 2
export const templePlan: Plan = {
  start: { x: 0, z: 12, yaw: Math.PI },
  bounds: { x: 3.9, near: 14.5, far: -19.4 },
  people: {
    tea: { x: -2.97, z: 6, facing: fromLeft, side: 1, waits: 'tray' },
    camera: { x: 2.86, z: 1, facing: fromRight, side: -1, waits: 'photo' },
    kid: { x: -2.84, z: -4.6, facing: fromLeft, side: 1, waits: 'search' },
    keeper: { x: 2.9, z: -10, facing: fromRight, side: -1, waits: 'sweep' },
    monk: { x: -2.87, z: -15.5, facing: fromLeft, side: 1, waits: 'fold' },
  },
  strolls: [{ who: 'neighbor', x: 1, from: 2, to: 13 }, { who: 'worker', x: -1, from: -9, to: -17 }],
}
