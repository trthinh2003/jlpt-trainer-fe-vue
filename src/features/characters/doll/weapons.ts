import { Color, Shape, type BufferGeometry } from 'three'
import { fabrics, type Attack, type Look } from '../avatars'
import { ball, fade, heart, leaf, lock, moon, plate, star, surface, turned, type P3, type Paint, type Sculpt } from '@/shared/engine/sculpt'
import type { Design } from './designs'
import { gold } from './parts'

function idolMic(mic: Sculpt, look: Look) {
  const [, dark, light] = fabrics[look.fabric]
  mic.add(turned([[0, .197], [.046, .164], [.031, .033], [.023, -.119], [0, -.132]], { segments: 16 }).rotateX(Math.PI / 2), '#30274e')
  mic.add(ball(.079, .079, .091, 2, 20), fade('#f4f6ff', '#847baa', .052, -.078), { at: [0, 0, .222] }, surface.gem)
  for (const [z, r, color] of [[.222, .081, dark], [.147, .052, gold], [-.105, .026, light]] as const) {
    mic.add(turned([[r, .01], [r, -.01]], { segments: 20 }).rotateX(Math.PI / 2), color, { at: [0, 0, z] })
  }
}

export function buildWeapon(kind: Design['weapon'] | Attack, sculpt: Sculpt, look: Look, accent: string) {
  const bright = fabrics[look.fabric][2]
  // The grip crosses the palm. +z points away from the body when the arm hangs down.
  const lay = (shape: BufferGeometry) => shape.rotateX(Math.PI / 2)
  const rod = (length: number, back: number, color: string, r = .02) =>
    sculpt.add(lay(turned([[0, length], [r, length - .01], [r, -back], [0, -back - .01]], { segments: 10 })), color)
  const knob = (z: number, r: number, color: string) =>
    sculpt.add(lay(turned([[r * .7, .014], [r, .006], [r, -.006], [r * .7, -.014]], { segments: 20 })), color, { at: [0, 0, z] }, surface.gem)
  // Three feathers on each side of the head piece.
  const wings = (z: number, size: number) => {
    for (const side of [-1, 1]) for (const [i, k] of [1, .8, .6].entries())
      sculpt.add(lay(plate(leaf(size * k), .014, .007).rotateZ(side * (-1.05 - i * .42))), '#ffffff', { at: [side * .035, 0, z - i * .022] })
  }
  if (kind === 'staff') {
    rod(.62, .36, '#a9714a', .017)
    wings(.55, .16)
    sculpt.add(lay(plate(star(.19, 5, .52), .022, .022)), gold, { at: [0, 0, .73] }, surface.gem)
    sculpt.add(lay(plate(star(.115, 5, .52), .062, .012)), '#fff0b8', { at: [0, 0, .73] }, surface.gem)
    sculpt.add(ball(.042, .052, .042), accent === '#ffcf5e' || accent === '#ffd257' ? '#8ff0ff' : accent, { at: [0, 0, .73] }, surface.gem)
    knob(.5, .034, gold)
    knob(-.28, .028, gold)
    sculpt.add(ball(.032), '#8ff0ff', { at: [0, 0, -.38] }, surface.gem)
  } else if (kind === 'mic' || kind === 'sound') idolMic(sculpt, look)
  else if (kind === 'moon') {
    rod(.5, .3, '#7d78d6', .016)
    sculpt.add(lay(plate(moon(.19), .024, .018).rotateZ(1.57)), gold, { at: [0, 0, .69] }, surface.gem)
    sculpt.add(lay(plate(star(.075, 5, .5), .024, .014)), '#e9fbff', { at: [0, 0, .74] }, surface.gem)
    sculpt.add(ball(.034, .034, .046), '#8ff0ff', { at: [0, 0, .485] }, surface.gem)
    for (const side of [-1, 1]) {
      sculpt.add(lock([[side * .15, 0, .62], [side * .165, 0, .56], [side * .16, 0, .5]], [.004, .004, .004], { flat: 1, steps: 6, sides: 6 }), gold)
      sculpt.add(ball(.017, .017, .026), '#8ff0ff', { at: [side * .16, 0, .485] }, surface.gem)
    }
    knob(.43, .032, gold)
    knob(-.24, .026, gold)
    sculpt.add(ball(.028), gold, { at: [0, 0, -.32] }, surface.gem)
  } else if (kind === 'heart') {
    rod(.46, .28, '#fff1f4', .016)
    wings(.5, .15)
    sculpt.add(lay(plate(heart(.115), .03, .03).rotateZ(Math.PI)).rotateY(Math.PI), accent, { at: [0, 0, .62] }, surface.gem)
    sculpt.add(lay(plate(heart(.062), .088, .01).rotateZ(Math.PI)).rotateY(Math.PI), '#ffd3df', { at: [0, 0, .625] }, surface.gem)
    for (let i = 0; i < 4; i++) knob(.36 - i * .16, .021, accent)
    sculpt.add(ball(.03), accent, { at: [0, 0, -.3] }, surface.gem)
  } else if (kind === 'fan') {
    // A folding fan: paper in two bands with a gold sun, over thin ribs.
    const half = 1.12
    const sheet = (from: number, to: number) => new Shape().absarc(0, 0, to, Math.PI / 2 - half, Math.PI / 2 + half, false).absarc(0, 0, from, Math.PI / 2 + half, Math.PI / 2 - half, true)
    sculpt.add(lay(plate(sheet(.17, .37), .008, .003)), '#e8413c', { at: [0, 0, -.02] })
    sculpt.add(lay(plate(sheet(.355, .4), .012, .003)), '#fff6e6', { at: [0, 0, -.02] })
    sculpt.add(lay(plate(new Shape().absarc(0, .265, .058, 0, Math.PI * 2, false), .018, .003)), gold, { at: [0, 0, -.02] }, surface.gem)
    for (let i = 0; i < 9; i++) {
      const a = (i - 4) * half / 4
      sculpt.add(lock([[0, 0, -.02], [Math.sin(a) * .39, 0, Math.cos(a) * .39 - .02]], [.009, .009], { flat: .9, steps: 3, sides: 6, around: [0, -9, 0] }), i % 8 ? '#f6d9a8' : '#8c4a2a')
    }
    sculpt.add(ball(.024), gold, { at: [0, 0, -.02] }, surface.gem)
  } else if (kind === 'sword') {
    sculpt.add(lay(turned([[0, .78], [.02, .7], [.034, .4], [.036, .06], [0, .05]], { segments: 10, depth: .5 })), fade('#fff0c2', '#f0c27a', .1, -.1), {}, surface.gem)
    sculpt.add(lay(turned([[0, .07], [.09, .06], [.09, .035], [0, .03]], { segments: 18 })), gold, {}, surface.gem)
    rod(.03, .2, accent, .026)
    sculpt.add(ball(.04), gold, { at: [0, -.05, -.22] }, surface.gem)
  } else if (kind === 'paw') {
    rod(.34, .16, '#c9803f', .024)
    sculpt.add(ball(.13, .075, .12, 2.4), '#fff3dc', { at: [0, 0, .45] })
    sculpt.add(ball(.055, .03, .045), '#ff9aa6', { at: [0, .06, .43] })
    for (let i = 0; i < 4; i++) sculpt.add(ball(.024, .02, .026), '#ff9aa6', { at: [(i - 1.5) * .056, .055, .51 - Math.abs(i - 1.5) * .012] })
  } else if (kind === 'orange') {
    sculpt.add(ball(.13, .115, .13, 2.2), '#ff9f2e', { at: [0, -.04, .1] }, surface.gem)
    sculpt.add(plate(leaf(.1), .015).rotateX(-1), '#6cc95a', { at: [0, .06, .1] })
  } else if (kind === 'flame') {
    // A burning fist: tongues of fire wrap the hand and lean forward.
    const heat = (from: string, to: string, end: number): Paint => {
      const [a, b] = [new Color(from), new Color(to)]
      return (point, color) => color.lerpColors(a, b, Math.min(1, Math.max(0, point.z / end)))
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 2 * i / 9
      const inner = i % 3 === 0
      const reach = inner ? .36 : .2 + .06 * (i % 2)
      const flare = inner ? .05 : .17
      const ring = (r: number, twist: number, z: number): P3 => [Math.cos(a + twist) * r, Math.sin(a + twist) * r, z]
      sculpt.add(lock([ring(.03, 0, -.09), ring(.085, .1, -.01), ring(inner ? .075 : .115, .35, reach * .5), ring(flare, .75, reach)], [.02, .062, .045, .002], { flat: .75, sides: 8, steps: 12, around: [0, 0, -.2] }),
        inner ? heat('#ff8a2e', '#ffe97a', .3) : heat('#f2432b', '#ffb52e', .24))
    }
    sculpt.add(ball(.075, .075, .1), '#ffe36a', { at: [0, 0, .06] })
  } else if (kind === 'blade') {
    sculpt.add(lay(turned([[0, .98], [.03, .86], [.045, .5], [.045, .07], [0, .05]], { segments: 12, depth: .16 })), '#8ff0ff', {}, surface.gem)
    sculpt.add(lay(turned([[0, .9], [.017, .82], [.03, .5], [.031, .07], [0, .05]], { segments: 10, depth: .62 })), fade('#4b5788', '#262a45', .1, -.1), {}, surface.gem)
    sculpt.add(ball(.1, .03, .028, 4, 14), '#dfe6fb', { at: [0, 0, .055] }, surface.gem)
    sculpt.add(ball(.026, .036, .03), accent, { at: [0, 0, .07] }, surface.gem)
    rod(.03, .19, '#2b2e49', .025)
    sculpt.add(ball(.035), '#dfe6fb', { at: [0, 0, -.21] }, surface.gem)
  } else if (kind === 'shuriken') {
    sculpt.add(lay(plate(star(.27, 4, .3), .016, .012)), '#55618f', { at: [0, 0, .24], turn: [0, .3, 0] }, surface.gem)
    sculpt.add(lay(plate(star(.18, 4, .32), .044, .006)), '#e8eefb', { at: [0, 0, .24], turn: [0, .3, 0] }, surface.gem)
    sculpt.add(ball(.044, .036, .044), accent, { at: [0, 0, .24] }, surface.gem)
  } else if (kind === 'cane') {
    rod(.52, .5, '#2f2437', .018)
    sculpt.add(lay(turned([[.02, .56], [.034, .55], [.03, .48], [.02, .46]], { segments: 14 })), gold, {}, surface.gem)
    sculpt.add(ball(.062, .062, .066, 2.3), accent, { at: [0, 0, .6] }, surface.gem)
    sculpt.add(ball(.024), gold, { at: [0, 0, -.5] }, surface.gem)
  } else if (kind === 'bubble') {
    sculpt.add(ball(.06, .075, .17, 3), bright, { at: [0, .05, .14] })
    sculpt.add(ball(.07, .07, .07), '#9ff2ff', { at: [0, .16, .1] }, surface.gem)
    sculpt.add(lay(turned([[.075, .05], [.085, .03], [.05, -.03], [.03, -.05]], { segments: 16 })), gold, { at: [0, .05, .33] }, surface.gem)
  }
}
