import { Shape } from 'three'
import { bow, gold } from '@/features/characters/doll/parts'
import { ball, fade, lock, plate, smoothNormals, star, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'
import { box } from './kit'
import { clear, shortSleeves, trousers, type Parts } from './outfits'

const ivory = '#fff6dc', skin = '#ffe1d0'
const sides = ['L', 'R'] as const

function jacket(parts: Parts, cloth: string, lapel: string, sash: string, broad: boolean) {
  clear(parts.torso, parts.tail, parts.cape)
  const { torso } = parts, width = broad ? .194 : .167
  const textile = { square: 2.3, depth: .86, segments: 28 }
  torso.add(turned([[.052, .49], [.066, .32]]), skin, {}, surface.skin)
  torso.add(turned([[.071, .405], [width - .024, .369], [width, .316], [width - .004, .21], [width - .01, .11], [width, 0], [width, -.044]], textile), cloth)
  const front = width * .86, edge = width * .62
  // The wearer's left lapel continues across to the right hip.
  for (const s of [-1, 1]) {
    const path: P3[] = [[s * .074, .407, -.036], [s * .095, .376, .065], [s * .057, .311, front + .001], [0, .25, front + (s > 0 ? .017 : .001)]]
    if (s > 0) path.push([-edge, .14, front - .005])
    torso.add(lock(path, [.03, .032, .028], { around: [0, .28, 0], flat: .36 }), lapel)
    torso.add(lock(path.map(([x, y, z]) => [x - .015 * s, y + .005, z + .011]), [.006, .007], { around: [0, .28, 0], flat: .72, sides: 6 }), ivory)
  }
  torso.add(turned([[width - .019, .169], [width + .009, .162], [width + .014, .046], [width - .005, .022]], textile), fade(sash, lapel, .1, -.06))
  torso.add(turned([[width + .01, .105], [width + .016, .095], [width + .016, .081], [width + .01, .076]], textile), gold)
  torso.add(ball(.027, .022, .013, 2, 10), lapel, { at: [0, .092, front + .014] }, surface.gem)
}

function sandals(parts: Parts, strap: string) {
  clear(parts.hips, parts.legL, parts.legR, parts.shinL, parts.shinR)
  for (const s of sides) {
    const foot = parts[`shin${s}`]
    foot.add(turned([[.044, -.09], [.046, -.294], [0, -.31]], { segments: 14 }), skin, {}, surface.skin)
    foot.add(ball(.065, .043, .111, 2.6, 14), skin, { at: [0, -.306, .033] }, surface.skin)
    foot.add(ball(.076, .016, .132, 4, 16), '#b76836', { at: [0, -.349, .038] })
    for (const z of [-.028, .089]) foot.add(box(.125, .026, .028), '#74353a', { at: [0, -.373, z] })
    for (const k of [-1, 1]) foot.add(lock([[0, -.29, .124], [k * .035, -.267, .078], [k * .069, -.327, .01]], [.013, .014, .011], { around: [0, -.42, .04], sides: 6, steps: 8 }), strap)
  }
}

export function asagao(art: Sculpt, at: P3, turn: P3, size: number, color: string) {
  const shape = new Shape()
  for (let i = 0; i <= 5; i++) {
    const a = i * Math.PI * .4, b = a - Math.PI * .2
    const x = .77 * Math.sin(a), y = .77 * Math.cos(a)
    if (!i) shape.moveTo(x, y)
    else shape.quadraticCurveTo(1.34 * Math.sin(b), 1.34 * Math.cos(b), x, y)
  }
  const place = { at, turn, scale: size }
  art.add(plate(shape, .09, 0), color, place)
  art.add(plate(star(.76, 5, .23), .044, 0).translate(0, 0, .069), ivory, place)
  art.add(ball(.16, .16, .07, 2, 6).translate(0, 0, .1), gold, place)
}

export function yukata(parts: Parts, cloth: string, trim: string, sash: string, flowers: string[], broad = false) {
  jacket(parts, cloth, trim, sash, broad)
  sandals(parts, sash)
  shortSleeves(parts, skin, cloth, trim)
  clear(parts.skirt)
  if (!broad) bow(parts.torso, [0, .102, -.186], [0, Math.PI, 0], .162, sash, trim)
  const { skirt } = parts, width = broad ? .216 : .201
  skirt.add(turned([[width - .049, .04], [width - .018, -.039], [width, -.173], [width, -.34], [width + .02, -.544], [width + .018, -.578], [width - .022, -.574]], { segments: 36, depth: .97, square: 2.2, smooth: 19 }), fade(cloth, trim, -.34, -.69))
  skirt.add(turned([[width + .023, -.537], [width + .023, -.556]], { segments: 36, depth: .97, square: 2.2 }), trim)
  skirt.add(lock([[-.066, -.014, width - .028], [-.089, -.17, width - .021], [-.104, -.35, width - .026], [-.11, -.578, width - .004]], [.006, .006], { sides: 6 }), trim)
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, y = -.104 - (i % 5) * .093, r = width + .003 + Math.max(0, -y - .32) * .096
    const at: P3 = [r * Math.sin(a), y, r * Math.cos(a)]
    if (flowers.length) asagao(skirt, at, [0, a, i], .046 + (i % 3) * .009, flowers[i % flowers.length])
    else skirt.add(box(.036, .036, .005), trim, { at, turn: [0, a, .785] })
  }
  for (const name of sides) {
    const s = name === 'L' ? 1 : -1
    parts[`arm${name}`].add(turned([[.072, -.065], [.078, -.16], [.074, -.191], [.038, -.21]], { segments: 18 }), cloth)
    const fore = parts[`fore${name}`]
    const clothEnd = turned([[.068, .088], [.081, .008], [.09, -.093], [.085, -.13], [.046, -.128]], { square: 3, segments: 20 })
    const p = clothEnd.attributes.position
    for (let i = 0; i < p.count; i++) {
      const hang = Math.max(0, -p.getZ(i))
      p.setXYZ(i, p.getX(i) + s * hang * .28, p.getY(i) - 1.03 * hang, p.getZ(i) - hang)
    }
    fore.add(smoothNormals(clothEnd), fade(cloth, trim, -.098, -.23))
    if (flowers.length) {
      asagao(fore, [s * .098, -.098, -.054], [0, s * 1.48, .2], .048, flowers[0])
      asagao(fore, [s * .048, -.064, .086], [0, .25 * s, -.1], .036, flowers[1])
    }
  }
}

export function happi(parts: Parts, cloth: string, edge: string) {
  trousers(parts, '#282138', '#372a38')
  shortSleeves(parts, skin, cloth, edge)
  jacket(parts, cloth, edge, '#311e37', true)
  parts.torso.add(turned([[.192, .046], [.215, -.078], [.224, -.16], [.183, -.154]], { square: 2.3, depth: .81 }), cloth)
  parts.torso.add(turned([[.225, -.127], [.227, -.148]], { square: 2.3, depth: .81 }), edge)
  for (const s of sides) {
    const arm = parts[`arm${s}`]
    arm.add(turned([[.049, .047], [.082, .01], [.09, -.144], [.043, -.15]], { square: 2.4, segments: 18 }), cloth)
    arm.add(turned([[.092, -.112], [.094, -.137]], { square: 2.4, segments: 18 }), edge)
  }
}
