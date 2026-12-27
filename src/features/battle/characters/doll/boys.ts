import { fabrics, type Look } from '../avatars'
import type { Design } from './designs'
import type { Joint } from './doll'
import { buildHand, drape, fingers, flower, gold } from './parts'
import {
  ball, fade, heart, leaf, lock, mirror, plate, Sculpt, star, surface, turned, type P3, type Paint,
} from '../../engine/sculpt'

/** Trim along both front edges of an open sheet. */
function edges(sculpt: Sculpt, profile: [number, number][], spread: number, width: number, paint: Paint, finish: number = surface.matte) {
  for (const side of [-1, 1]) sculpt.add(lock(profile.map(([r, y]): P3 => {
    const a = side * Math.PI * spread
    return [Math.sin(a) * (r - .008), y, -Math.cos(a) * (r - .008)]
  }), [width, width], { flat: .55, steps: 16, sides: 8 }), paint, {}, finish)
}

function buildLegs(design: Design, parts: Record<Joint, Sculpt>, trousers: Paint, baggy: boolean) {
  const boy = design.boy!
  parts.hips.add(ball(baggy ? .185 : .168, .115, baggy ? .145 : .132, 2.5), trousers, { at: [0, -.05, 0] })
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const leg = parts[`leg${side}`]
    const shin = parts[`shin${side}`]
    const wide = baggy ? .022 : 0
    // A painted stripe needs finer sampling than a solid fabric.
    const weave = typeof trousers === 'string' ? { smooth: 14, segments: 18, square: 2.4 } : { smooth: 52, segments: 32, square: 2.4 }
    leg.add(turned([[0, .06], [.094 + wide, .03], [.097 + wide, -.1], [.09 + wide * 1.2, -.25], [.082 + wide * 1.2, -.34], [0, -.4]], weave), trousers)
    shin.add(turned([[0, .07], [.08 + wide * 1.2, .01], [.082 + wide * 1.5, -.1], [.076 + wide * 1.4, -.19], [.062, -.235], [0, -.25]], weave), trousers)
    if (boy.outfit === 'ninja') {
      // Wrapped shins and open-toed sandals.
      for (let i = 0; i < 4; i++) shin.add(turned([[.062, .022], [.074, .012], [.074, -.016], [.062, -.024]], { segments: 16, square: 2.4 }), '#fff3e2', { at: [0, -.17 - i * .034, 0], turn: [0, 0, i % 2 ? .13 : -.13] })
      shin.add(ball(.074, .05, .1, 2.5, 18), boy.boots, { at: [0, -.325, .02] })
      shin.add(ball(.058, .03, .05, 2.6, 14), design.skin ?? '#ffe4d3', { at: [0, -.338, .11] }, surface.skin)
      shin.add(ball(.08, .018, .128, 2.8, 20), boy.boots, { at: [0, -.367, .04] })
    } else {
      const tall = boy.outfit === 'suit' ? .27 : .19
      shin.add(turned([[.07, -tall + .02], [.086, -tall], [.08, -tall - .06], [.074, -.31], [.082, -.355], [0, -.375]], { segments: 18, square: 2.5 }), boy.boots, {}, surface.gem)
      shin.add(ball(.078, .058, .128, 2.6, 20), boy.boots, { at: [0, -.325, .044] }, surface.gem)
      shin.add(ball(.086, .018, .136, 2.8, 20), boy.outfit === 'suit' ? design.accent : '#120f1a', { at: [0, -.368, .044] })
      if (boy.outfit !== 'suit') {
        shin.add(turned([[.08, .016], [.093, .01], [.093, -.014], [.08, -.02]], { segments: 18, square: 2.5 }), design.accent, { at: [0, -tall - .035, 0] })
        shin.add(ball(.022, .02, .012, 4, 8), gold, { at: [s * .02, -tall - .035, .092] }, surface.gem)
      }
    }
  }
}

function buildArms(look: Look, parts: Record<Joint, Sculpt>, sleeve: Paint | null, cuff: string, skin: string) {
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? 1 : -1
    const arm = parts[`arm${side}`]
    const fore = parts[`fore${side}`]
    arm.add(turned([[0, .04], [.054, .02], [.057, -.08], [.048, -.19], [0, -.225]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    fore.add(turned([[0, .03], [.047, .015], [.047, -.08], [.037, -.18], [0, -.2]], { smooth: 12, segments: 14, square: 2.4 }), skin, {}, surface.skin)
    if (sleeve) {
      arm.add(turned([[0, .062], [.064, .046], [.078, -.02], [.072, -.19], [.045, -.215]], { smooth: 12, segments: 16, square: 2.4 }), sleeve)
      fore.add(turned([[.045, .05], [.067, .03], [.07, -.1], [.073, -.155], [.05, -.15]], { segments: 16, square: 2.4 }), sleeve)
      fore.add(turned([[.07, -.118], [.08, -.124], [.081, -.16], [.066, -.166]], { segments: 16, square: 2.4 }), cuff)
    } else {
      // Bare arms with wrapped wrists.
      for (let i = 0; i < 4; i++) fore.add(turned([[.044, .02], [.056, .012], [.055, -.016], [.042, -.022]], { segments: 14, square: 2.4 }), cuff, { at: [0, -.05 - i * .031, 0], turn: [0, 0, i % 2 ? .14 : -.14] })
    }
    if (side === 'R' && look.attack !== 'palm') buildHand(fore, s, true, skin)
    else fingers(fore, s, skin)
  }
}

/** Trousers, a jacket that matches the chosen cut, and whatever this character carries on his back. */
export function buildBoyBody(design: Design, look: Look, parts: Record<Joint, Sculpt>) {
  const [dark, bright] = fabrics[look.fabric].slice(1)
  const skin = design.skin ?? '#ffe4d3'
  const { outfit, trousers } = design.boy!
  const { torso, skirt, cape } = parts
  const wears = look.cut === 'lace' ? 'suit' : look.cut === 'sailor' ? 'uniform' : outfit
  const ink = '#26212f'

  torso.add(turned([[.062, .47], [.066, .38]], { segments: 14 }), skin, {}, surface.skin)
  const chest = (paint: Paint) => torso.add(turned([[.056, .388], [.15, .368], [.205, .325], [.207, .25], [.176, .1], [.176, .0], [.17, -.06], [0, -.08]], { smooth: 22, square: 2.6, depth: .72 }), paint)
  const belt = (paint: string, buckle: string = gold) => {
    torso.add(turned([[.172, .03], [.187, .02], [.187, -.022], [.172, -.032]], { square: 2.7, depth: .77 }), paint)
    torso.add(ball(.036, .028, .014, 5, 12), buckle, { at: [0, 0, .148] }, surface.gem)
  }
  const jacket: [number, number][] = [[.115, .405], [.2, .37], [.232, .31], [.215, .12], [.216, .0], [.236, -.1]]
  const hem = (y: number, r: number) => {
    if (look.cut === 'original' || look.print === 'plain') return
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (.3 + 1.4 * i / 7)
      const shape = look.print === 'stars' ? plate(star(.036), .012, .004) : look.print === 'hearts' ? plate(heart(.024), .012, .004) : turned([[0, .01], [.022, .008], [.024, 0]], { segments: 12 }).rotateX(Math.PI / 2)
      torso.add(shape, '#fffbe8', { at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [0, a, 0] })
    }
  }

  if (wears === 'vest') {
    chest(ink)
    torso.add(drape(jacket, .82, .024, true), fade(bright, dark, .36, .0))
    edges(torso, jacket, .82, .016, design.accent)
    torso.add(drape([[.232, -.075], [.245, -.105]], .822, .012, true), design.accent, { scale: [1.01, 1, 1.01] })
    // Flame mark on the chest and a sash with loose ends.
    torso.add(plate(leaf(.085), .016, .005), design.accent, { at: [.075, .15, .142], turn: [0, .2, -.2] })
    torso.add(turned([[.176, .035], [.196, .02], [.197, -.035], [.178, -.05]], { square: 2.6, depth: .78 }), '#ffb23c')
    skirt.add(lock([[.13, -.05, .13], [.17, -.18, .17], [.15, -.34, .19]], [.04, .055, .06], { flat: .22, around: [0, -.2, -1] }), '#ffb23c', {}, surface.cloth)
      .add(lock([[.11, -.05, .14], [.1, -.15, .18], [.05, -.27, .19]], [.035, .05, .05], { flat: .22, around: [0, -.2, -1] }), '#ff9a2c', {}, surface.cloth)
    buildArms(look, parts, null, '#fff1de', skin)
  } else if (wears === 'coat') {
    chest(ink)
    const tails: [number, number][] = [[.205, .05], [.23, -.08], [.29, -.28], [.35, -.5]]
    const cloth = fade(bright, dark, .4, .1)
    torso.add(drape(jacket, .83, .026, true), cloth)
    skirt.add(drape(tails, .83, .024, true), dark, {}, surface.cloth)
    skirt.add(drape([[.342, -.455], [.362, -.51]], .832, .012, true), design.accent, { scale: [1.01, 1, 1.01] }, surface.cloth)
    edges(torso, jacket, .83, .013, design.accent)
    edges(skirt, tails, .83, .013, design.accent, surface.cloth)
    // Tall collar, crossed straps and shoulder guards.
    torso.add(drape([[.13, .47], [.15, .46], [.13, .375]], .78, .02, true), dark)
    edges(torso, [[.146, .465], [.134, .38]], .78, .01, design.accent)
    for (const side of [-1, 1]) torso.add(lock(mirror([[.13, .33, .11], [0, .2, .152], [-.13, .06, .125]], side), [.02, .02, .02], { flat: .4, around: [0, .2, 0] }), '#8f96b8')
    torso.add(plate(star(.036, 4, .5), .02, .006), '#dfe6fb', { at: [0, .2, .162] }, surface.gem)
    belt('#3d3f5c', '#dfe6fb')
    for (const side of [-1, 1]) torso.add(ball(.085, .034, .09, 2.6, 16), '#454a70', { at: [side * .205, .356, 0], turn: [0, 0, side * -.35] }, surface.gem)
    // The second blade stays on his back.
    cape.add(lock([[.24, .16, -.17], [0, -.2, -.2], [-.25, -.58, -.23]], [.036, .038, .03], { flat: .55, around: [0, -.2, 5] }), '#3b3f63')
      .add(ball(.055, .02, .04, 3, 12), '#dfe6fb', { at: [.255, .185, -.17], turn: [0, 0, -.57] }, surface.gem)
      .add(lock([[.26, .19, -.17], [.35, .33, -.16]], [.02, .02], { flat: 1 }), '#8fb7ea')
      .add(ball(.03), '#dfe6fb', { at: [.36, .345, -.16] }, surface.gem)
    buildArms(look, parts, cloth, design.accent, skin)
  } else if (wears === 'ninja') {
    chest(fade(bright, dark, .5, .2))
    torso.add(drape([[.112, .41], [.2, .375], [.236, .32], [.228, .24]], 1, .02), design.accent)
    torso.add(turned([[.075, .465], [.12, .455], [.135, .4], [.11, .37]], { segments: 22, depth: .86 }), dark)
    torso.add(lock([[0, .4, .118], [0, .25, .158], [0, .03, .136]], [.011, .011, .011], { flat: .8 }), '#ffe0a8')
    torso.add(turned([[.176, -.03], [.2, -.05], [.21, -.12], [.19, -.125]], { square: 2.6, depth: .76 }), design.accent)
    belt('#23244a', '#dfe7f5')
    // Pouch, thigh holster and a scroll across the back.
    torso.add(ball(.05, .055, .04, 4, 12), '#8d6a4a', { at: [-.15, -.04, -.11], turn: [0, .7, 0] })
    parts.legR.add(turned([[.096, .02], [.108, .01], [.108, -.012], [.096, -.02]], { segments: 18, square: 2.4 }), '#fff3e2', { at: [0, -.13, 0] })
      .add(ball(.028, .055, .045, 4, 12), '#23244a', { at: [-.108, -.15, .01] })
    cape.add(turned([[0, .26], [.075, .255], [.075, -.255], [0, -.26]], { segments: 18 }), '#fff1d2', { at: [0, -.1, -.13], turn: [0, 0, 1.15] })
      .add(turned([[.078, .035], [.088, .03], [.088, -.03], [.078, -.035]], { segments: 18 }), design.accent, { at: [0, -.1, -.13], turn: [0, 0, 1.15] })
    for (const y of [.235, -.235]) cape.add(turned([[0, .03], [.09, .028], [.09, -.028], [0, -.03]], { segments: 18 }), '#c2423a', { at: [Math.sin(1.15) * -y, -.1 + Math.cos(1.15) * y, -.13], turn: [0, 0, 1.15] })
    buildArms(look, parts, null, '#fff3e2', skin)
    for (const side of ['L', 'R'] as const) parts[`arm${side}`].add(turned([[0, .064], [.07, .046], [.084, -.02], [.09, -.115], [.06, -.11]], { smooth: 12, segments: 16, square: 2.4 }), fade(bright, dark, .06, -.06))
      .add(turned([[.082, -.09], [.095, -.096], [.095, -.122], [.08, -.126]], { segments: 16, square: 2.4 }), design.accent)
  } else if (wears === 'suit') {
    const own = look.cut === 'original'
    const blazer: [number, number][] = [[.115, .405], [.2, .37], [.232, .31], [.21, .12], [.222, .0], [.262, -.16]]
    const cloth = own ? fade('#fffdfb', '#e9dcea', .3, -.16) : fade(bright, dark, .4, .0)
    chest(own ? design.accent : dark)
    torso.add(lock([[0, .37, .1], [0, .3, .145], [0, .2, .152]], [.075, .06, .012], { flat: .2, around: [0, .3, 0] }), own ? ink : '#fffaf2')
    torso.add(lock([[0, .36, .128], [0, .33, .158], [0, .22, .168], [0, .155, .158]], [.022, .018, .032, .006], { flat: .4, around: [0, .3, 0] }), own ? '#fffaf2' : design.accent)
    for (const y of [.12, .065]) torso.add(ball(.011, .011, .008, 2, 8), gold, { at: [0, y, .15] }, surface.gem)
    torso.add(drape(blazer, .86, .024, true), cloth)
    for (const side of [-1, 1]) torso.add(lock(mirror([[.055, .41, .07], [.115, .33, .15], [.1, .22, .175], [.075, .12, .165]], side), [.03, .05, .04, .006], { flat: .28, around: [0, .25, 0] }), own ? '#ffffff' : bright)
    flower(torso, [.145, .27, .178], [0, .3, 0], .036, design.accent)
    belt(own ? ink : dark)
    hem(-.12, .262)
    buildArms(look, parts, cloth, own ? design.accent : '#fffaf2', skin)
    if (own) {
      // A coat resting on the shoulders shows its red lining when it swings.
      const mantle: [number, number][] = [[.14, .075], [.285, .02], [.32, -.2], [.4, -.52], [.47, -.8]]
      cape.add(drape(mantle, .6, .018, true), fade('#41364d', ink, .1, -.6), {}, surface.cloth)
      cape.add(drape(mantle.map(([r, y]): [number, number] => [r - .02, y + .004]), .592, .008, true), design.accent, {}, surface.cloth)
      edges(cape, mantle, .6, .014, design.accent, surface.cloth)
      torso.add(drape([[.15, .455], [.19, .44], [.17, .37]], .74, .022, true), ink)
      torso.add(lock([[-.19, .325, .1], [0, .285, .19], [.19, .325, .1]], [.007, .007], { flat: 1, steps: 16, sides: 6 }), gold, {}, surface.gem)
    }
  } else {
    // School uniform: closed, high collar, gold buttons.
    const cloth = fade(bright, dark, .42, .16)
    chest(cloth)
    torso.add(turned([[.172, .04], [.2, -.02], [.214, -.13], [.196, -.14], [.17, -.02]], { square: 2.5, depth: .76 }), dark)
    torso.add(turned([[.074, .46], [.112, .455], [.124, .385], [.1, .375]], { segments: 22, depth: .88 }), dark)
    torso.add(turned([[.112, .462], [.12, .455], [.112, .446]], { segments: 22, depth: .88 }), '#fffaf2')
    for (const y of [.31, .22, .13, .04, -.05]) torso.add(ball(.017, .017, .012, 2, 10), gold, { at: [0, y, y > .28 ? .147 : y < 0 ? .158 : .152] }, surface.gem)
    torso.add(plate(star(.03), .012, .004), gold, { at: [.085, .43, .075], turn: [0, .8, 0] }, surface.gem)
    hem(-.095, .208)
    buildArms(look, parts, cloth, gold, skin)
  }

  if (look.cut === 'cape') {
    cape.add(drape([[.15, .06], [.285, .0], [.35, -.3], [.46, -.72]], .56, .022), fade(dark, bright, -.1, -.75), {}, surface.cloth)
    cape.add(drape([[.45, -.66], [.472, -.73]], .565, .006), design.accent, { scale: [1.012, 1, 1.012] }, surface.cloth)
    torso.add(turned([[.13, .425], [.215, .385], [.18, .335]], { segments: 22, depth: .86 }), design.accent)
  }
  if (design.scarf && wears === outfit) {
    torso.add(turned([[.1, .45], [.2, .44], [.245, .385], [.21, .33], [.1, .32]], { smooth: 14, segments: 20, depth: .88 }), design.scarf, { at: [0, .01, .01] })
    const long = outfit === 'ninja' ? 1.35 : 1
    cape.add(lock([[.06, .03, -.08], [.18, -.04, -.24], [.16, -.28 * long, -.34], [.3, -.5 * long, -.44]], [.05, .085, .095, .11], { flat: .2, around: [0, 0, 0] }), design.scarf, {}, surface.cloth)
      .add(lock([[.02, .03, -.08], [-.02, -.06, -.26], [-.12, -.28 * long, -.34], [-.08, -.42 * long, -.46]], [.05, .08, .09, .1], { flat: .2, around: [0, 0, 0] }), fade(design.scarf, design.accent, 0, -.5), {}, surface.cloth)
  }
  buildLegs(design, parts, wears === outfit ? trousers : wears === 'uniform' ? dark : ink, wears === 'vest')
}
