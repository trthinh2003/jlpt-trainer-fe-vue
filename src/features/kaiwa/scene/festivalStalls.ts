import { Group, TorusGeometry } from 'three'
import { scatter } from '@/shared/engine/scenery'
import { ball, fade, lock, Sculpt, surface, turned } from '@/shared/engine/sculpt'
import { createInk, inked } from '@/shared/engine/toon'
import { fox, hyottoko, skewer } from './festivalCraft'
import type { stalls } from './festivalPlan'
import { box, rod } from './kit'
import { board, fonts, lettering } from './signs'

const wood = '#854232', gold = '#ffbf56', paper = '#fff1c5', dark = '#39203a', red = '#cd2836'
const steel = '#948994'
const half = Math.PI / 2

export function lit(art: Sculpt) {
  const ink = createInk(0, '#dba498')
  ink.body.uniforms.rim.value.set('#693946')
  return inked(art.build()!, ink)
}

function brazier(art: Sculpt, x: number, y: number, z: number) {
  art.add(box(1.26, .16, .59), dark, { at: [x, y - .08, z] })
  art.add(box(1.18, .02, .52), '#ff6031', { at: [x, y, z] })
  for (let i = -10; i <= 10; i++) art.add(rod(.009, .61, 5), steel, { at: [x + i * .056, y + .024, z], turn: [half, 0, 0] })
  for (const s of [-1, 1]) art.add(box(1.29, .046, .03), steel, { at: [x, y + .018, z + s * .29] })
  for (let i = -3; i <= (y < 1 ? 1 : 3); i++) skewer(art, { at: [x + i * .165, y + .088, z + .26], turn: [0, -half, 0] }, i < 0)
}

function pot(art: Sculpt, x: number, y: number, z: number) {
  art.add(turned([[.218, .24], [.238, .24], [.232, .21], [.22, 0], [0, 0]], { segments: 22 }), fade('#e8c9b5', '#685d73', y + .26, y), { at: [x, y, z] })
  art.add(rod(.22, .012, 24), '#cf6227', { at: [x, y + .205, z] })
  for (const s of [-1, 1]) art.add(box(.1, .04, .07), dark, { at: [x + s * .25, y + .16, z] })
  for (let i = -2; i <= 2; i++) art.add(lock([[x - .14, y + .21, z + i * .06], [x, y + .22, z + i * .055 + .04], [x + .13, y + .21, z + i * .056]], [.009, .008], { flat: 1, steps: 7, sides: 5 }), gold)
}

function workbench(art: Sculpt, ramen: boolean) {
  const y = ramen ? .59 : .685
  art.add(box(1.36, y, .77), fade(wood, dark, y, 0), { at: [-1.03, y / 2, 1.83] })
  art.add(box(1.41, .053, .82), '#bd7240', { at: [-1.03, y, 1.83] })
  if (ramen) {
    pot(art, -.56, y + .03, 1.93)
    pot(art, -1.32, y + .03, 1.79)
  } else brazier(art, -1.03, y + .105, 1.83)
}

function kitchen(art: Sculpt, ramen: boolean) {
  workbench(art, ramen)
  for (const y of [1.15, 1.68]) {
    art.add(box(4, .069, .46), wood, { at: [0, y, -1.79] })
    for (let i = -4; i <= 4; i++) {
      const x = i * .4
      if (ramen) {
        for (let k = 0; k < 3; k++) art.add(turned([[0, .13], [.17, .13], [.14, .063], [.09, 0]], { segments: 12 }), k % 2 ? red : paper, { at: [x, y + .04 + .085 * k, -1.76] })
      } else {
        art.add(rod(.143, .255, 10), i % 2 ? '#9a5741' : '#cb8050', { at: [x, y + .167, -1.76] })
        art.add(rod(.153, .039, 10), dark, { at: [x, y + .304, -1.76] })
        art.add(box(.109, .132, .025), paper, { at: [x, y + .178, -1.619] })
      }
    }
  }
  if (ramen) {
    pot(art, -1.22, .94, .31)
    for (const x of [-.52, .03, .58, 1.13]) {
      art.add(turned([[.185, .18], [.208, .18], [.201, .13], [.102, .02], [.085, 0]], { segments: 16 }), red, { at: [x, .94, .36] })
      art.add(rod(.187, .022, 16), '#e99533', { at: [x, 1.096, .36] })
      art.add(ball(.066, .03, .076, 2, 10), paper, { at: [x - .06, 1.12, .4] })
      art.add(ball(.036, .025, .043, 2, 8), gold, { at: [x - .06, 1.141, .4] })
      art.add(box(.091, .135, .012), '#23443d', { at: [x + .089, 1.16, .32], turn: [-.3, .4, 0] })
    }
    for (const x of [-1.76, 1.73]) {
      art.add(rod(.108, .22), wood, { at: [x, 1.05, .33] })
      for (let k = -3; k <= 3; k++) art.add(rod(.012, .34, 5), gold, { at: [x + k * .024, 1.18, .33], turn: [0, 0, -k * .068] })
    }
  } else {
    brazier(art, -1.16, 1.108, .36)
    for (let j = 0; j < 2; j++) {
      const x = .14 + j * 1.18
      art.add(box(1.12, .063, .62), dark, { at: [x, .975, .37] })
      art.add(box(1.05, .012, .55), '#698f4b', { at: [x, 1.011, .37] })
      for (let i = -2; i <= 2; i++) skewer(art, { at: [x + i * .186, 1.073, .55], turn: [0, -2.16, 0], scale: 1.19 }, !j)
    }
  }
}
function masks(art: Sculpt) {
  art.add(box(4.1, 1.88, .09), '#47283d', { at: [0, 1.62, -.59] })
  for (let i = -12; i <= 12; i++) art.add(box(.026, 1.8, .042), wood, { at: [i * .165, 1.59, -.53] })
  for (let j = 0; j < 2; j++) for (let i = -3; i <= 3; i++) {
    const x = i * .565, y = 1.35 + j * .665
    if ((i + j) % 3 === 0) hyottoko(art, x, y, -.42)
    else fox(art, { at: [x, y, -.421], turn: [0, 0, i * .029] }, (i + j) % 2 === 0)
  }
  for (const x of [-1.63, -1.01, 1.01, 1.63]) {
    art.add(rod(.127, .09), dark, { at: [x, .986, .38] })
    fox(art, { at: [x, 1.278, .38], turn: [-.28, -.19 * x, 0], scale: 1.21 }, x < -1.2 || x === 1.01)
  }
}

function fishing(art: Sculpt) {
  const random = scatter(41)
  art.add(box(3.98, .128, .71), '#29bacc', { at: [0, 1.005, .366] })
  for (const z of [.013, .731]) art.add(box(4, .158, .035), '#31508c', { at: [0, 1.019, z] })
  for (let i = 0; i < 18; i++) {
    const x = -1.8 + i * .21, z = .17 + random() * .38, a = random() * 6.28
    const dye = i % 3 ? '#ff4c25' : '#fff2b4'
    art.add(ball(.043, .032, .078, 2, 8), dye, { at: [x, 1.068, z], turn: [0, a, 0] })
    for (const s of [-1, 1]) art.add(ball(.03, .013, .055, 2, 6).rotateY(.52 * s).translate(0, 0, -.092), dye, { at: [x, 1.069, z], turn: [0, a, 0] })
    if (i % 4 === 0) art.add(new TorusGeometry(.14, .006, 4, 14), '#91fffc', { at: [x, 1.074, z], turn: [half, 0, 0] })
  }
  for (const x of [-1.68, -.85, .85, 1.68]) {
    art.add(new TorusGeometry(.16, .019, 6, 16), red, { at: [x, 1.43, -.09] })
    art.add(rod(.014, .26), red, { at: [x, 1.16, -.09] })
  }
}

function sweets(art: Sculpt, title: string) {
  const cotton = title === 'わたあめ', ice = title === 'かき氷'
  const n = cotton ? 3 : 5
  for (let j = 0; j < 2; j++) {
    const y = .94 + j * .38, z = .47 - j * .56
    art.add(box(3.96, .062 + j * .38, .45), wood, { at: [0, y - j * .19, z] })
    for (let i = -n; i <= n; i++) {
      const x = i * (cotton ? .55 : .345)
      const color = ['#ff89ba', '#ffde58', '#79d5ff', '#aefa9d'][(i + 8 + j) % 4]
      if (ice) {
        art.add(turned([[.15, .19], [.096, 0]], { segments: 10 }), color, { at: [x, y + .03, z] })
        art.add(ball(.148, .131, .148, 2, 10), fade(color, '#fffcff', y + .35, y + .22), { at: [x, y + .23, z] })
        art.add(rod(.012, .26, 5), paper, { at: [x + .089, y + .36, z], turn: [0, 0, -.36] })
      } else {
        art.add(rod(.013, .38, 5), paper, { at: [x, y + .22, z] })
        if (cotton) {
          art.add(ball(.235, .31, .21, 2.35, 12), fade('#ffffff', color, y + .78, y + .35), { at: [x, y + .548, z] })
        } else art.add(ball(.13, .144, .13, 2.34, 12), fade('#ff4c2e', '#9a1528', y + .53, y + .25), { at: [x, y + .37, z] }, surface.gem)
      }
    }
  }
}

export function yatai({ title, dye, side }: typeof stalls[number]) {
  const art = new Sculpt(), group = new Group()
  const warm = fade('#ffbd62', '#763139', 2.36, .7)
  art.add(box(4.44, 2.94, .105), warm, { at: [0, 1.47, -2.04] })
  for (let i = -8; i <= 8; i++) art.add(box(.029, 2.69, .033), '#b85b34', { at: [i * .25, 1.4, -1.98] })
  for (const s of [-1, 1]) {
    art.add(box(.065, 2.44, 1.64), warm, { at: [s * 2.16, 1.22, -1.18] })
    for (const z of [-1.92, .62]) art.add(box(.127, 2.88, .127), wood, { at: [s * 2.15, 1.44, z] })
    art.add(box(1.11, .06, .21), '#fff8ce', { at: [s * 1.05, 2.62, -.49] })
  }
  art.add(box(4.3, .88, .79), fade(dye, dark, .86, .03), { at: [0, .44, .285] })
  for (let i = -9; i <= 9; i++) art.add(box(.012, .78, .012), '#56243d', { at: [.22 * i, .43, .683] })
  art.add(box(4.44, .09, .91), '#de8851', { at: [0, .895, .292] })
  for (const y of [.095, .786]) art.add(box(4.32, .032, .027), gold, { at: [0, y, .697] })
  for (let i = -6; i <= 6; i++) {
    const x = i * .37, cloth = i % 2 ? paper : dye
    art.add(box(.37, .07, 2.08), cloth, { at: [x, 3.064, .176], turn: [.32, 0, 0] })
    art.add(box(.37, .069, 1.63), cloth, { at: [x, 3.16, -1.605], turn: [-.28, 0, 0] })
    art.add(ball(.186, .194, .036, 3.4, 10), cloth, { at: [x, 2.65, 1.16] })
    art.add(ball(.182, .185, .035, 3.4, 10), gold, { at: [x, 2.621, 1.148] })
  }
  const width = Math.max(1.86, title.length * .55 + .49)
  art.add(box(width + .13, .76, .089), dark, { at: [0, 2.89, 1.2] })
  const name = board(width, .66, (pen, w, h) => {
    lettering(title, { bg: '#ffedb3', fg: '#562134', font: fonts.brush, size: .85 })(pen, w, h)
    pen.strokeStyle = dye
    pen.lineWidth = 4
    pen.strokeRect(5, 5, w - 10, h - 10)
  }, 216)
  name.position.set(0, 2.89, 1.251)
  group.add(name)

  const x = side * 2.21
  art.add(rod(.032, 3.41), wood, { at: [x, 1.705, .68] })
  art.add(box(.82, .042, .044), wood, { at: [x, 3.27, 1.045], turn: [0, half, 0] })
  for (const s of [-1, 1]) {
    const flag = board(.67, 1.86, (pen, w, h) => {
      lettering(title, { bg: dye, fg: paper, font: fonts.brush, vertical: true, size: .78 })(pen, w, h)
      pen.fillStyle = gold
      for (const y of [.018, .969]) pen.fillRect(0, y * h, w, h * .012)
    }, 205)
    flag.position.set(x + .004 * s, 2.3, 1.076)
    flag.rotation.y = s * half
    group.add(flag)
  }
  if (title === 'だんご' || title === 'ラーメン') kitchen(art, title === 'ラーメン')
  else if (title === 'お面') masks(art)
  else if (title === '金魚すくい') fishing(art)
  else sweets(art, title)
  group.add(lit(art))
  return group
}
