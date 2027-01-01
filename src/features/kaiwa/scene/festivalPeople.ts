import { TorusGeometry } from 'three'
import { designs } from '@/features/characters/doll/designs'
import { bow, drape, gold } from '@/features/characters/doll/parts'
import { ball, fade, lock, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'
import { asagao, happi, yukata } from './festivalClothes'
import { fox, skewer } from './festivalCraft'
import { box, rod } from './kit'
import { bare, black, boy, brown, cap, eyes, girl, shortSleeves, trousers, clear, type Parts, type Role } from './outfits'
import type { Person } from './people'

const ivory = '#fff4db', rose = '#f1355d', navy = '#22224b'
const pace = { stride: .56, swing: .46, splay: .32, narrow: true }
const half = Math.PI / 2

function wearMask(head: Sculpt, s: number, dark = false) {
  fox(head, { at: [s * .433, .388, .376], turn: [-.31, s * .69, -s * .45], scale: 1.19 }, dark)
  for (let j = 0; j < 2; j++) {
    const x = s * (.62 + j * .037), y = .03 - j * .074
    head.add(lock([[s * .63, .36, .21], [x, .22, .24], [x, y, .274]], [.01, .008], { flat: 1, steps: 8, sides: 6 }), rose)
    head.add(ball(.024, .027, .024, 2, 8), gold, { at: [x, y, .274] }, surface.gem)
    head.add(turned([[.011, 0], [.028, -.098]], { segments: 8 }), rose, { at: [x, y - .018, .274] })
  }
}

function uchiwa(hand: Sculpt) {
  const at: P3 = [.298, -.078, -.028]
  hand.add(rod(.006, .375, 8), '#db8941', { at: [.119, -.081, -.029], turn: [0, 0, half] })
  hand.add(ball(.177, .01, .16, 2.35, 24), '#ffba5d', { at })
  hand.add(ball(.166, .013, .149, 2.35, 24), '#394784', { at })
  for (let i = -3; i <= 3; i++) hand.add(rod(.003, .138, 5), '#efbc77', { at: [.172, -.089, -.028 + i * .014], turn: [0, i * -.214, half] })
  for (const s of [-1, 1]) {
    asagao(hand, [.327, -.078 + s * .015, -.073], [-s * half, 0, .3], .073, '#ff6892')
    asagao(hand, [.277, -.078 + s * .015, .037], [-s * half, 0, -.27], .054, '#89dff1')
  }
}

function seller(head: Sculpt, parts: Parts) {
  const cloth = '#ed495e'
  yukata(parts, cloth, '#9c2547', gold, ['#ffe69b', ivory])
  shortSleeves(parts, '#ffe1d0', cloth, ivory)
  for (const s of [-1, 1]) {
    parts.torso.add(lock([[s * .064, .102, .17], [s * .14, .302, .119], [s * .143, .39, -.008], [s * .075, .31, -.137], [-s * .118, .121, -.142]], [.018, .024, .018], { around: [0, .22, 0] }), ivory)
    parts[s < 0 ? 'armR' : 'armL'].add(turned([[.069, .006], [.074, -.022]], { segments: 18 }), ivory, { turn: [.25, 0, s * .42] })
  }
  const apron = (rows: [number, number][]) => drape(rows, .332, .012, true).rotateY(Math.PI)
  parts.skirt.add(apron([[.189, .077], [.209, 0], [.229, -.163], [.237, -.369]]), ivory)
  parts.skirt.add(apron([[.239, -.313], [.241, -.337]]), '#159384')
  parts.skirt.add(ball(.077, .059, .013, 5, 16), '#28ad96', { at: [0, -.166, .243] })
  parts.torso.add(turned([[.189, .119], [.193, .06]], { depth: .93 }), '#2aafa3')
  head.add(turned([[0, .716], [.32, .668], [.512, .53], [.623, .35], [.65, .24], [.57, .235]], { smooth: 20, segments: 36, depth: 1.018 }), fade('#fffdf4', '#ffce9b', .45, .18), { turn: [-.128, 0, 0] })
  head.add(turned([[.653, .299], [.667, .265]], { segments: 36, depth: 1.026 }), rose, { turn: [-.128, 0, 0] })
  bow(head, [.49, .25, .367], [0, 1, .46], .129, rose)
  skewer(parts.handR, { at: [0, -.081, -.029] }, true)
}

function hachimaki(head: Sculpt) {
  for (const s of [-1, 1]) {
    const points: P3[] = []
    for (let i = 0; i <= 128; i++) {
      const a = Math.PI * i / 64, r = .628 + .018 * s * Math.sin(a * 19)
      points.push([Math.sin(a) * r, .227 + .062 * Math.cos(a) + .023 * s * Math.cos(a * 19), Math.cos(a) * (r + .022)])
    }
    head.add(lock(points, [.034, .034], { steps: 160, flat: .96, sides: 7 }), s < 0 ? '#f9daba' : '#fffdf2')
  }
  bow(head, [-.553, .249, .316], [.04, -.84, .79], .122, ivory)
}
function vest(head: Sculpt, parts: Parts) {
  cap(head, '#294683', '#17182b', ivory)
  head.add(turned([[.625, .329], [.647, .3], [.651, .238], [.612, .225]], { depth: 1.028, segments: 40 }), '#23203b', { turn: [-.104, 0, 0] })
  head.add(turned([[.647, .29], [.65, .276]], { depth: 1.03, segments: 40 }), gold, { turn: [-.104, 0, 0] })
  clear(parts.torso, parts.tail, parts.cape)
  trousers(parts, navy, '#151124')
  shortSleeves(parts, '#ffe1d0', '#83b4f5', navy)
  const { torso } = parts
  const coat = { square: 2.6, depth: .83, segments: 28 }
  torso.add(turned([[.056, .48], [.069, .33]]), '#ffe1d0', {}, surface.skin)
  torso.add(turned([[.064, .41], [.16, .38], [.202, .32], [.204, .24], [.19, .041], [.198, -.047]], coat), '#375693')
  for (const s of [-1, 1]) {
    torso.add(lock([[s * .105, -.023, .158], [s * .108, .19, .168], [s * .152, .349, .125], [s * .121, .392, 0], [s * .11, .34, -.155], [s * .093, -.02, -.169]], [.031, .038], { around: [0, .21, 0] }), '#c5ed43')
    torso.add(box(.027, .265, .015), ivory, { at: [s * .107, .136, .18], turn: [0, 0, -s * .09] })
  }
  torso.add(turned([[.22, .144], [.22, .069]], coat), '#dcff42')
  torso.add(turned([[.224, .121], [.224, .09]], coat), ivory)
  torso.add(turned([[.208, .028], [.215, -.036], [.183, -.057]], coat), '#171626')
  torso.add(box(.08, .056, .016), '#c4cdea', { at: [0, -.004, .185] })
  torso.add(box(.073, .083, .049), '#1d1c34', { at: [-.117, .266, .182] })
  torso.add(rod(.008, .093), navy, { at: [-.126, .347, .184] })
  parts.armL.add(turned([[.077, -.04], [.079, -.108]], { segments: 16 }), '#fb6736')
  parts.armL.add(turned([[.08, -.063], [.081, -.08]], { segments: 16 }), ivory)
}

const visitor: Role = { haircut: 'bob', gait: pace, design: { ...designs.Hina, ...bare, hair: black, face: { ...eyes, mouth: 'smile' } } }
const man: Role = { haircut: 'Kuro', design: { ...boy, ...bare, hair: black, face: { ...eyes, shape: 'cool', mouth: 'smile' } } }
type Guest = Extract<Person, 'dango' | 'masks' | 'chef' | 'friend' | 'patrol' | 'yukataGirl' | 'yukataBoy'>

export const festivalRoles: Record<Guest, Role> = {
  dango: {
    haircut: 'crop', gait: pace,
    design: { ...girl, ...bare, hair: brown, face: { ...eyes, shape: 'gentle', mouth: 'beam', blush: '#ff9879' } },
    dress: seller,
  },
  friend: {
    ...visitor, haircut: 'crop',
    design: { ...visitor.design, face: { ...eyes, iris: ['#251840', '#5b4693', '#af95f0'], mouth: 'smile', blush: '#fd8497' } },
    dress(head, parts) {
      yukata(parts, '#273781', '#7474cc', '#ff5064', ['#fe799c', '#6edff0', '#feefe6'])
      head.add(ball(.284, .284, .282, 2.35, 22), fade(black.light, black.base, .73, .36), { at: [.056, .56, -.371] }, surface.hair)
      head.add(new TorusGeometry(.219, .026, 7, 22), rose, { at: [.05, .476, -.293], turn: [1, 0, 0] })
      head.add(rod(.016, .57, 8), gold, { at: [.4, .466, -.017], turn: [0, 0, -1.18] })
      for (const [x, y, z, r, dye] of [[.544, .368, .256, .132, rose], [.46, .489, .22, .091, ivory], [.608, .28, .165, .077, gold]] as const)
        asagao(head, [x, y, z], [0, .89, .33], r, dye)
      for (let i = 0; i < 3; i++) {
        const x = .598 + i * .023
        head.add(rod(.006, .27, 5), gold, { at: [x, .195, .235 - i * .047] })
        head.add(ball(.026, .049, .025, 2, 8), i % 2 ? rose : ivory, { at: [x, .065 - .021 * i, .235 - i * .047] })
      }
      wearMask(head, -1)
      uchiwa(parts.handR)
    },
  },
  masks: {
    ...man, haircut: 'crop',
    design: { ...man.design, hair: brown },
    dress(head, parts) {
      happi(parts, '#3348a0', '#ff6548')
      wearMask(head, 1)
    },
  },
  chef: {
    ...man, haircut: 'crop',
    design: { ...man.design, face: { ...eyes, shape: 'cool', brows: 'level', mouth: 'beam' } },
    dress(head, parts) {
      happi(parts, '#322943', '#ca3630')
      hachimaki(head)
      parts.handR.add(rod(.0065, .467, 8), '#ce8344', { at: [-.163, -.087, -.031], turn: [0, 0, half] })
      parts.handR.add(ball(.061, .066, .04, 2, 12), '#827e98', { at: [-.393, -.087, -.031] })
    },
  },
  patrol: { ...man, haircut: 'crop', dress: vest },
  yukataGirl: {
    ...visitor, design: { ...visitor.design, hair: brown, stance: 'calm' },
    dress(head, parts) {
      yukata(parts, '#ed6785', '#9f316b', '#ffd349', [ivory, '#ffb1da'])
      wearMask(head, 1, true)
    },
  },
  yukataBoy: {
    ...man, gait: pace, design: { ...man.design, stance: 'aloof' },
    dress(_, parts) { yukata(parts, '#225066', '#599caa', '#e9b279', [], true) },
  },
}
