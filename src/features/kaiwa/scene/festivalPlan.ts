import type { Plan } from './plan'

const fromLeft = Math.PI / 2, fromRight = -Math.PI / 2
export const counter = 3.85
export const stalls = [
  { side: -1, z: 12, title: 'りんごあめ', dye: '#dd374f' },
  { side: 1, z: 11.2, title: 'かき氷', dye: '#238ac2' },
  { side: -1, z: 6.5, title: '金魚すくい', dye: '#187e94' },
  { side: 1, z: 5.6, title: 'だんご', dye: '#dd4163' },
  { side: -1, z: .9, title: 'お面', dye: '#6642a0' },
  { side: 1, z: -.1, title: 'わたあめ', dye: '#cd5596' },
  { side: -1, z: -4.7, title: 'かき氷', dye: '#3289c8' },
  { side: 1, z: -5.7, title: 'ラーメン', dye: '#cd332d' },
  { side: -1, z: -10.3, title: 'りんごあめ', dye: '#e1434a' },
  { side: 1, z: -11.3, title: '金魚すくい', dye: '#137e85' },
] as const

export const festivalPlan: Plan = {
  start: { x: -.15, z: 10.4, yaw: Math.PI },
  bounds: { x: 3.86, near: 14.5, far: -20.5 },
  people: {
    dango: { x: 3.04, z: 5.6, facing: fromRight - .47, side: -1, waits: 'grill' },
    masks: { x: -3, z: .9, facing: fromLeft, side: 1, waits: 'serve' },
    chef: { x: 3.04, z: -5.7, facing: fromRight - .47, side: -1, waits: 'stir' },
    friend: { x: -2.82, z: -9.3, facing: fromLeft, side: 1, waits: 'fan' },
    patrol: { x: 2.8, z: -14.4, facing: fromRight, side: -1, waits: 'rest' },
  },
  strolls: [{ who: 'yukataGirl', x: 1.24, from: 1.2, to: 13 }, { who: 'yukataBoy', x: -1.4, from: 6.4, to: -15 }],
}
