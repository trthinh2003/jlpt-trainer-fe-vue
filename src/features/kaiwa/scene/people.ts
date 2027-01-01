import { designs } from '@/features/characters/doll/designs'
import { assembleDoll } from '@/features/characters/doll/doll'
import { gold } from '@/features/characters/doll/parts'
import { presets } from '@/features/characters/avatars'
import { ball, fade, lock, surface, turned } from '@/shared/engine/sculpt'
import type { PersonId } from '../cast'
import { festivalRoles } from './festivalPeople'
import { platformRoles } from './platformPeople'
import { templeRoles } from './templePeople'
import { black, brown, silver, eyes, cap, glasses, apron, clear, noPonytail, trousers, shortSleeves, longKimono, girl, bare, boy, type Role } from './outfits'

export type Walker = 'worker' | 'neighbor' | 'yukataGirl' | 'yukataBoy'
export type Person = PersonId | Walker

const roles: Record<Person, Role> = {
  ...festivalRoles,
  ...platformRoles,
  ...templeRoles,
  clerk: {
    haircut: 'crop', fabric: 'lagoon',
    design: { ...girl, ...bare, stance: 'calm', socks: '#2f2b3d', accent: '#ff8a4c', fabricColors: ['#1fa8a0', '#7fdcd2'], hair: brown,
      outfit: { top: 'hoodie', sleeve: 'puff', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, shape: 'gentle', mouth: 'smile' } },
    dress(_, parts) {
      clear(parts.cape, parts.torso, parts.tail)
      trousers(parts, '#3a4060', '#1fa8a0')
      shortSleeves(parts, '#ffe1d0', '#1fa8a0', '#ffffff')
      parts.torso.add(turned([[.049, .48], [.061, .32]]), '#ffe1d0', {}, surface.skin)
      // Painted by the angle around the body, which keeps the stripes straight.
      const shirt = (p: { x: number; z: number }) => {
        const k = Math.round(Math.atan2(Math.sign(p.x) * Math.abs(p.x) ** 1.1, Math.sign(p.z) * Math.abs(p.z / .9) ** 1.1) / Math.PI * 64)
        return ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ff8a4c', '#ff8a4c', '#ffffff', '#ffffff', '#ffffff', '#1fa8a0', '#1fa8a0', '#1fa8a0', '#ffffff', '#ffffff', '#ffffff'][Math.abs(k) % 16]
      }
      parts.torso.add(turned([[.06, .405], [.128, .372], [.166, .318], [.163, .22], [.158, .11], [.176, .01], [.196, -.1], [.18, -.11]], { smooth: 30, segments: 128, square: 2.2, depth: .9 }), (p, c) => c.set(shirt(p)))
      parts.torso.add(turned([[.07, .43], [.098, .42], [.118, .385], [.1, .365]], { smooth: 14, segments: 30, depth: .92 }), '#1fa8a0')
      parts.torso.add(ball(.042, .024, .008, 6, 14), '#fffdf4', { at: [.082, .25, .148], turn: [-.05, .35, 0] })
      parts.torso.add(ball(.026, .006, .004, 6, 10), '#e0533d', { at: [.083, .252, .157], turn: [-.05, .35, 0] })
    },
  },
  officer: {
    haircut: 'Shion', fabric: 'night', cut: 'sailor',
    design: { ...boy, ...bare, stance: 'proud', accent: '#9fb6e8', skin: '#ffdcc6', hair: black, boy: { outfit: 'coat', trousers: '#23264a', boots: '#17151f' }, face: { ...eyes, shape: 'cool', brows: 'level', mouth: 'smile' } },
    dress(head, parts) {
      noPonytail(parts)
      cap(head, '#2d3470', '#1b1e3a', '#ffffff')
      parts.torso.add(turned([[.178, -.02], [.214, -.035], [.218, -.085], [.196, -.1]], { square: 2.6, depth: .77 }), '#14131c')
      parts.torso.add(ball(.034, .026, .014, 5, 12), '#dfe6fb', { at: [0, -.06, .168] }, surface.gem)
      parts.torso.add(ball(.03, .062, .035, 4, 12), '#14131c', { at: [-.2, -.09, .05] })
      parts.torso.add(lock([[.12, .36, .1], [.16, .29, .15], [.1, .22, .165], [.06, .24, .163]], [.007, .007], { flat: 1, sides: 6, steps: 18 }), '#f4f4ff')
      for (const s of [-1, 1]) parts.torso.add(ball(.062, .012, .034, 4, 14), '#171a33', { at: [s * .165, .392, 0], turn: [0, 0, -s * .3] })
    },
  },
  granny: {
    haircut: 'bob', fabric: 'plum', gait: { stride: .5, swing: .4, splay: .2, narrow: true },
    design: { ...designs.Hina, ...bare, stance: 'shy', socks: '#fffaf4', accent: '#d98a4a', fabricColors: ['#6b4f86', '#d9c4e2'], skin: '#ffdcc8', hair: silver,
      outfit: { top: 'kimono', sleeve: 'kimono', skirt: 'hakama', legs: 'tights', shoes: 'geta' }, face: { ...eyes, shape: 'gentle', lid: .2, brow: '#b9b0c0', brows: 'soft', mouth: 'smile', blush: '#f4a08c' } },
    dress(head, parts) {
      glasses(head, '#8a5a3c')
      longKimono(parts, '#6b4f86', '#a58abb', '#f0dcb0')
      parts.mane.add(ball(.2, .18, .18, 2.2, 26), silver.base, { at: [0, .12, -.36] }, surface.hair)
      parts.mane.add(lock([[-.27, .2, -.38], [0, .13, -.42], [.27, .05, -.4]], [.014, .018, .014], { flat: 1, sides: 8 }), '#c8343f', {}, surface.gem)
      parts.mane.add(ball(.035), gold, { at: [-.28, .205, -.38] }, surface.gem)
      clear(parts.cape)
    },
  },
  attendant: {
    haircut: 'bob', fabric: 'night',
    design: { ...girl, ...bare, stance: 'calm', socks: '#33304a', accent: '#ffcf55', fabricColors: ['#26406e', '#3d68a8'], hair: brown,
      outfit: { top: 'coat', sleeve: 'knit', skirt: 'pleat', legs: 'tights', shoes: 'mary' }, face: { ...eyes, shape: 'gentle', mouth: 'beam' } },
    dress(head) { cap(head, '#31578f', '#c8343f', '#ffffff') },
  },
  florist: {
    haircut: 'bob', fabric: 'pearl',
    design: { ...girl, ...bare, stance: 'calm', socks: '#4a3a34', accent: '#f2a6bd', fabricColors: ['#f3d9c4', '#fff6ea'], hair: brown,
      outfit: { top: 'hoodie', sleeve: 'puff', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, iris: ['#1f3a2c', '#3f7a5a', '#b9e29a'], shape: 'gentle', mouth: 'beam', blush: '#f4a08c' } },
    dress(head, parts) {
      clear(parts.cape, parts.torso, parts.tail)
      trousers(parts, '#6a7f9c', '#f2a6bd')
      shortSleeves(parts, '#ffe1d0', '#fff3e2', '#f2a6bd')
      parts.torso.add(turned([[.049, .48], [.061, .32]]), '#ffe1d0', {}, surface.skin)
      parts.torso.add(turned([[.06, .405], [.128, .372], [.164, .318], [.16, .22], [.156, .11], [.174, .01], [.19, -.1], [.17, -.11]], { smooth: 30, segments: 40, square: 2.2, depth: .9 }), '#fff3e2')
      parts.torso.add(turned([[.07, .43], [.1, .415], [.116, .385], [.1, .365]], { smooth: 14, segments: 30, depth: .92 }), '#f2a6bd')
      apron(parts, '#4f8f6a', '#f6e7a8', .012)
      for (let i = 0; i < 5; i++) head.add(ball(.062, .062, .03), '#ffffff', { at: [.43 + Math.cos(i * 1.257) * .07, .33 + Math.sin(i * 1.257) * .07, .41], turn: [0, .75, 0] })
      head.add(ball(.042, .042, .04), '#ffd35a', { at: [.45, .33, .43] })
    },
  },
  neighbor: {
    haircut: 'crop', fabric: 'honey',
    design: { ...girl, ...bare, stance: 'calm', socks: '#3b3242', accent: '#ffffff', fabricColors: ['#e0905a', '#ffd9a8'], hair: black,
      outfit: { top: 'hoodie', sleeve: 'knit', skirt: 'pleat', legs: 'tights', shoes: 'sneaker' }, face: { ...eyes, shape: 'round', mouth: 'soft' } },
    dress(_, parts) { trousers(parts, '#4a5578', '#ffffff') },
  },
  worker: {
    haircut: 'Kuro', fabric: 'onyx', cut: 'lace',
    design: { ...boy, ...bare, stance: 'aloof', accent: '#3d6fc2', skin: '#ffe0cc', hair: black, boy: { outfit: 'coat', trousers: '#2b2e42', boots: '#1d1a24' }, face: { ...eyes, shape: 'cool', lid: .16, brows: 'soft', mouth: 'line' } },
    dress(_, parts) {
      parts.weapon.add(ball(.05, .125, .19, 7, 20), fade('#8a5a3e', '#5b3626', .0, -.25), { at: [0, -.15, 0] })
      parts.weapon.add(lock([[0, -.04, -.07], [0, .028, -.05], [0, .03, .05], [0, -.04, .07]], [.012, .012], { flat: 1, sides: 7 }), '#3b2419')
      parts.weapon.add(ball(.054, .012, .02, 4, 10), gold, { at: [0, -.1, .0] }, surface.gem)
    },
  },
  student: {
    haircut: 'Mikan', fabric: 'night', cut: 'sailor',
    design: { ...designs.Hina, ...bare, stance: 'wave', socks: '#22243c', accent: '#e0435a', fabricColors: ['#2a3566', '#f7f4ff'], hair: black,
      outfit: { top: 'idol', sleeve: 'detached', skirt: 'pleat', legs: 'knee', shoes: 'mary' }, face: { ...eyes, mouth: 'beam' } },
  },
}

export function createPerson(name: Person) {
  const { haircut, design, fabric = 'night', cut = 'original', gait = {}, dress } = roles[name]
  const doll = assembleDoll(haircut, design, { ...presets.Hina, fabric, cut, attack: 'palm' }, dress)
  return { doll, stance: design.stance, gait, carries: name === 'worker' }
}
