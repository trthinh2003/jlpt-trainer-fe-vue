import { bow, flower, gold } from '@/features/characters/doll/parts'
import type { Joint } from '@/features/characters/doll/doll'
import { ball, fade, leaf, lock, mirror, plate, star, surface, turned, type P3, type Sculpt } from '@/shared/engine/sculpt'
import { onHead } from './monkeyHead'
import type { Outfit } from './outfits'

const navy = '#25416b'
const ivory = '#fff9e6'
const teal = '#137772'
const red = '#e34254'

export function dressMonkey(outfit: Exclude<Outfit, 'forest'>, skull: Sculpt, parts: Record<Joint, Sculpt>) {
  const { torso } = parts
  const scout = outfit === 'scout'
  const sailor = outfit === 'sailor'
  const fabric = scout ? '#ffb53d' : sailor ? ivory : '#f74768'
  const accent = scout ? teal : sailor ? navy : '#692963'
  const fit = { segments: 24, depth: .94, square: 2.35 }

  torso.add(turned([[.1, .392], [.178, .327], [.21, .223], [.234, .046], [.222, -.064], [.183, -.102], [.12, -.082]],
    { ...fit, smooth: 18 }), fade(fabric, scout ? '#ed7f24' : sailor ? '#c3dfff' : '#aa2759', .19, -.14))
  torso.add(turned([[.235, .044], [.239, .015], [.23, -.053], [.208, -.065]], fit), accent)
  for (const [joint, s] of [['armL', 1], ['armR', -1]] as const) {
    parts[joint].add(turned([[0, .06], [.084, .025], [.088, -.058], [.094, -.113], [.058, -.12]], { smooth: 10, segments: 16 }), fabric)
    parts[joint].add(turned([[.094, -.086], [.098, -.115], [.069, -.127]], { segments: 16 }), accent)
    const flap = (path: [number, number, number][], width: number, paint: string) =>
      torso.add(lock(mirror(path, s), [width, width, width * .68], { flat: .28, around: [0, 0, -2] }), paint)
    if (scout) {
      flap([[.116, .338, .103], [.135, .228, .156], [.122, .03, .207]], .032, teal)
      torso.add(ball(.029, .029, .022, 2, 12), gold, { at: [s * .125, .125, .198] }, surface.gem)
    } else if (sailor) {
      flap([[.147, .333, .072], [.124, .266, .165], [0, .178, .209]], .058, navy)
      flap([[.158, .318, .099], [.125, .248, .183], [0, .154, .217]], .011, ivory)
    } else {
      flap([[.14, .338, .11], [.087, .228, .194], [-.089, .044, .222]], .033, ivory)
    }
  }

  if (scout) {
    skull.add(turned([[0, .738], [.182, .699], [.35, .58], [.44, .385], [.456, .307], [.404, .287]],
      { smooth: 16, segments: 36 }), fade('#ffe6a0', '#de9141', .68, .31))
    skull.add(turned([[.441, .435], [.455, .392], [.468, .343]], { segments: 36 }), teal)
    skull.add(turned([[.357, .39], [.538, .34], [.601, .285], [.594, .264], [.4, .3]], { segments: 40 }), '#ffce70')
    skull.add(plate(star(.086), .021, .006), gold, { at: [0, .403, .461], turn: [-.32, 0, 0] }, surface.gem)
    skull.add(plate(leaf(.176), .018).rotateZ(-.63), '#67c259', { at: [.315, .406, .305], turn: [0, .6, 0] })
    torso.add(ball(.098, .067, .032, 3, 16), teal, { at: [0, .079, .222] })
    torso.add(ball(.019), gold, { at: [0, .1, .255] }, surface.gem)
  } else if (sailor) {
    const hat: { at: P3; turn: P3 } = { at: [-.056, .41, 0], turn: [.04, -.08, .12] }
    skull.add(turned([[0, .286], [.23, .254], [.425, .173], [.455, .1], [.386, .006], [.27, -.006]],
      { smooth: 16, segments: 38 }), ivory, hat)
    skull.add(turned([[.369, .063], [.416, .035], [.46, -.047], [.325, -.064]], { segments: 32 }), navy, hat)
    skull.add(plate(star(.079), .025), gold, { at: [-.089, .415, .422] }, surface.gem)
    bow(torso, [0, .178, .23], [0, 0, 0], .102, red)
  } else {
    const ribbon = Array.from({ length: 33 }, (_, i) => onHead(i * Math.PI / 16, .327, .019))
    skull.add(lock(ribbon, ribbon.map(() => .048), { flat: .68, steps: 64, sides: 12, around: [0, 0, 0] }), accent)
    flower(skull, onHead(.69, .321, .09), [-.31, .61, -.1], .145, '#ff95ae')
    flower(skull, onHead(.46, .404, .064), [-.48, .45, .36], .093, ivory)
    bow(torso, [0, .032, .239], [0, 0, .04], .092, gold, red)
    flower(torso, [.136, .18, .169], [0, .59, 0], .049, '#ffc4cb')
  }
}
