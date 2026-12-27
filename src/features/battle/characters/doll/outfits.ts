import { Color } from 'three'
import { fabrics, type Look } from '../avatars'
import {
  ball, fade, heart, lock, mirror, plate, smoothNormals, star, surface, turned, type Paint, type Sculpt,
} from '../../engine/sculpt'
import type { Design, Outfit } from './designs'
import type { Joint } from './doll'
import { bow, buildHand, drape, fingers, gold } from './parts'

const both = [-1, 1] as const
const silk = '#fff9f4'
const rose = '#ff7199'
type Profile = [number, number][]
export interface Wardrobe { look: Look; parts: Record<Joint, Sculpt>; dark: string; light: string; ink: string; skin: string; accent: string; scarf?: string }

const blend = (a: string, b: string, t: number) => '#' + new Color(a).lerp(new Color(b), t).getHexString()
const darker = (color: string) => color === '#147999' ? '#30274e' : blend(color, '#1b1236', .68)

const waist = { depth: .81, segments: 32 }
/** The slim body every top is cut to: radius and height from the neck to the hip. */
const body: Profile = [[.055, .387], [.13, .36], [.159, .291], [.153, .239], [.132, .141], [.15, .05], [.11, 0], [0, -.01]]
const band = (sculpt: Sculpt, rows: Profile, paint: Paint) => sculpt.add(turned(rows, waist), paint)

interface Cloth {
  count?: number; amount?: number; points?: number; wave?: number
  /** Color inside the folds. Without it they only get darker. */
  fold?: string
}
const depth = .87
/** Folds a skirt, its trim and its lining together, so the stitching stays flush. */
function layer(skirt: Sculpt, rows: Profile, fabric: Paint, { count = 12, amount = .074, points = 0, wave = 1, fold: inside }: Cloth = {}) {
  const cloth = turned(rows, { segments: count * 8, depth })
  const p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i)
    const a = Math.atan2(x, z / depth)
    const t = Math.max(0, -y / .25)
    const fold = Math.cos(a * count)
    const r = 1 + amount * t * fold
    p.setXYZ(i, x * r, y + t * (.011 * fold + .012 * wave * Math.sin(3 * a)) - points * t * t * fold, z * r)
  }
  smoothNormals(cloth)
  const dye = new Color()
  const deep = inside && new Color(inside)
  skirt.add(cloth, (v, c) => {
    if (typeof fabric === 'string') c.copy(dye.set(fabric))
    else fabric(v, c)
    const crease = .2 - .2 * Math.cos(Math.atan2(v.x, v.z / depth) * count)
    if (deep) c.lerp(deep, crease * 1.6)
    else c.multiplyScalar(1 - crease)
  })
}

function motifs(skirt: Sculpt, look: Look, r: number, y: number, count = 12, tilt = .77) {
  if (look.print !== 'plain') for (let i = 0; i < count; i++) {
    const a = Math.PI * 2 * i / count
    const motif = look.print === 'stars' ? plate(star(.032), .008, .003) :
      look.print === 'hearts' ? plate(heart(.022), .008, .003) : ball(.018, .018, .006, 2, 8)
    skirt.add(motif.rotateX(-tilt), silk, { at: [Math.sin(a) * r, y + .006 * Math.sin(3 * a), Math.cos(a) * r * depth], turn: [0, a, 0] })
  }
}

/** Two extra tiers for the lace cut. */
function tiers(skirt: Sculpt, light: string) {
  layer(skirt, [[.134, .024], [.227, -.028], [.297, -.103], [.257, -.098]], silk, { count: 24, amount: .038 })
  layer(skirt, [[.132, .045], [.206, .001], [.282, -.086], [.213, -.07]], light)
}
const frill = (skirt: Sculpt, rows: Profile, paint: Paint = silk) => layer(skirt, rows, paint, { count: 24, amount: .038 })

function sash(skirt: Sculpt, bright: string, size = .133) {
  bow(skirt, [0, .004, -.178], [.46, Math.PI, 0], size, bright)
  for (const side of both) skirt.add(lock(mirror([[0, 0, -.163], [.062, -.087, -.247], [.134, -.155, -.287], [.163, -.227, -.325]], side),
    [.028, .043, .036, .059], { flat: .18, around: [0, 0, 3] }), bright)
}

const skirts: Record<Outfit['skirt'], (skirt: Sculpt, wear: Wardrobe) => void> = {
  pleat(skirt, { look, dark, light, ink }) {
    frill(skirt, [[.13, 0], [.216, -.126], [.299, -.217], [.327, -.25], [.355, -.27], [.343, -.283], [.12, -.106], [0, -.106]])
    layer(skirt, [[.137, .044], [.163, .015], [.193, -.023], [.244, -.078], [.315, -.151], [.343, -.184]], dark)
    layer(skirt, [[.343, -.184], [.351, -.194]], gold)
    layer(skirt, [[.351, -.194], [.363, -.212]], ink)
    layer(skirt, [[.363, -.212], [.375, -.233], [.372, -.241], [.332, -.229]], light)
    if (look.cut === 'lace') tiers(skirt, light)
    motifs(skirt, look, look.cut === 'lace' ? .338 : .301, look.cut === 'lace' ? -.147 : -.115)
    sash(skirt, light)
  },
  points(skirt, { look, dark, light, ink, accent }) {
    const zig = { count: 9, amount: .06, points: .045, wave: .4 }
    frill(skirt, [[.13, 0], [.22, -.13], [.31, -.232], [.338, -.262], [.352, -.278], [.34, -.29], [.12, -.106], [0, -.106]], light)
    layer(skirt, [[.137, .044], [.166, .012], [.205, -.03], [.265, -.09], [.325, -.16], [.352, -.2]], fade(dark, ink, -.02, -.26), zig)
    layer(skirt, [[.352, -.2], [.362, -.216], [.357, -.224], [.32, -.2]], accent, zig)
    if (look.cut === 'lace') tiers(skirt, light)
    else layer(skirt, [[.139, .05], [.165, .02], [.2, -.022], [.238, -.072], [.232, -.078], [.19, -.03]], light, zig)
    motifs(skirt, look, look.cut === 'lace' ? .338 : .324, look.cut === 'lace' ? -.147 : -.14, 9)
    for (const side of both) skirt.add(plate(star(.03), .012, .004), gold, { at: [side * .17, -.03, .15], turn: [-.7, side * .7, 0] }, surface.gem)
    sash(skirt, accent, .12)
  },
  bubble(skirt, { look, dark, light, accent }) {
    const low = look.fabric === 'pearl' ? '#ffd3dc' : blend(light, dark, .62)
    const puff = { count: 10, amount: .05, wave: .5, fold: low }
    const lace = look.cut === 'lace'
    frill(skirt, [[.13, 0], [.23, -.13], [.3, -.22], [.33, -.252], [.352, -.268], [.34, -.281], [.12, -.106], [0, -.106]])
    layer(skirt, lace ? [[.137, .044], [.163, .015], [.193, -.03], [.244, -.09], [.315, -.17], [.34, -.21], [.32, -.215]]
      : [[.137, .044], [.19, .02], [.253, -.032], [.303, -.097], [.327, -.16], [.323, -.203], [.3, -.224], [.27, -.225]], fade(light, low, .03, -.22), puff)
    layer(skirt, [[.302, -.2], [.336, -.215], [.352, -.236], [.34, -.244], [.29, -.224]], silk, { count: 20, amount: .04, wave: .5 })
    if (lace) tiers(skirt, light)
    motifs(skirt, look, lace ? .338 : .334, lace ? -.147 : -.13, lace ? 12 : 10, lace ? .77 : .28)
    if (!lace) for (const side of both) bow(skirt, [side * .2, -.085, .235], [-.62, side * .72, 0], .062, accent, silk)
    sash(skirt, accent, .15)
  },
  hakama(skirt, { look, dark, light, ink, accent }) {
    const pleats = { count: 10, amount: .085, wave: .6 }
    frill(skirt, [[.13, 0], [.216, -.14], [.28, -.24], [.305, -.29], [.322, -.306], [.312, -.316], [.12, -.106], [0, -.106]])
    layer(skirt, [[.139, .06], [.158, .03], [.188, -.022], [.23, -.09], [.28, -.175], [.314, -.243]], fade(dark, ink, .0, -.42), pleats)
    layer(skirt, [[.314, -.243], [.319, -.252]], accent, pleats)
    layer(skirt, [[.319, -.252], [.329, -.272], [.325, -.279], [.29, -.262]], light, pleats)
    if (look.cut === 'lace') tiers(skirt, light)
    const lace = look.cut === 'lace'
    motifs(skirt, look, lace ? .338 : .289, lace ? -.147 : -.155, lace ? 12 : 10, lace ? .77 : .52)
    // Knotted cords at the front.
    for (const [x, end, w] of [[-.03, -.17, .016], [.035, -.2, .016]]) skirt.add(lock([[0, .05, .138], [x * .8, -.04, .182], [x * 1.4, end, .262]], [.012, w, w * 1.3], { flat: .5, around: [0, 0, -1] }), accent)
    sash(skirt, accent, .14)
  },
  tier(skirt, { look, dark, light, ink, accent }) {
    frill(skirt, [[.13, 0], [.22, -.13], [.31, -.226], [.34, -.256], [.36, -.274], [.348, -.286], [.12, -.106], [0, -.106]])
    layer(skirt, [[.13, .02], [.2, -.04], [.27, -.11], [.336, -.19], [.352, -.212]], light)
    layer(skirt, [[.352, -.212], [.366, -.232], [.361, -.24], [.32, -.222]], accent)
    layer(skirt, [[.137, .046], [.17, .018], [.214, -.025], [.268, -.082], [.305, -.128]], fade(dark, ink, .02, -.3), { count: 8, amount: .09, points: .05, wave: .3 })
    layer(skirt, [[.305, -.128], [.313, -.139], [.308, -.146], [.28, -.124]], accent, { count: 8, amount: .09, points: .05, wave: .3 })
    if (look.cut === 'lace') tiers(skirt, light)
    motifs(skirt, look, look.cut === 'lace' ? .338 : .345, look.cut === 'lace' ? -.147 : -.185, 12)
    sash(skirt, light)
  },
}

const belt = (torso: Sculpt, color: string, trim: string, charm = true) => {
  band(torso, [[.135, .158], [.141, .139], [.158, .074], [.142, .039]], color)
  band(torso, [[.154, .097], [.161, .081], [.155, .067]], trim)
  if (charm) torso.add(plate(star(.035), .019, .005), gold, { at: [0, .092, .133] }, surface.gem)
}
const choker = (torso: Sculpt, color: string) => torso.add(turned([[.061, .39], [.079, .38], [.08, .357]], { segments: 22 }), color)
const lapels = (torso: Sculpt, color: string) => {
  for (const side of both) torso.add(lock(mirror([[.06, .378, .054], [.127, .336, .081], [.089, .292, .123], [.006, .24, .142]], side),
    [.038, .048, .037, .006], { flat: .34, around: [0, 0, -3] }), color)
}
const buttons = (torso: Sculpt, heights: number[], z = .122, x = 0) => {
  for (const y of heights) torso.add(ball(.012), gold, { at: [x, y, z] }, surface.gem)
}
const fluff = (sculpt: Sculpt, rows: Profile, segments = 60) =>
  sculpt.add(turned(rows, { segments, depth: .9, pleats: 10, pleat: .055, smooth: 12 }), '#ffffff')

function idol(torso: Sculpt, { dark, light, ink }: Wardrobe, collar = dark, ribbon = light) {
  torso.add(turned(body, { ...waist, smooth: 18 }), fade('#c6aed4', silk, .396, .297))
  belt(torso, ink, light)
  lapels(torso, collar)
  for (const side of both) torso.add(lock(mirror([[.11, .286, .094], [.084, .233, .112], [.062, .147, .103]], side), [.009, .007, .005], { flat: .5 }), light)
  buttons(torso, [.174, .209])
  bow(torso, [0, .291, .145], [-.17, 0, .046], .094, ribbon, gold)
  torso.add(plate(star(.034), .021, .004), gold, { at: [0, .293, .178] }, surface.gem)
  choker(torso, ink)
  for (const side of both) torso.add(lock(mirror([[.102, .356, -.059], [.086, .278, -.109], [.056, .15, -.104]], side), [.014, .015, .013], { flat: .35, around: [0, 0, 3] }), dark)
}

const tops: Record<Outfit['top'], (torso: Sculpt, wear: Wardrobe) => void> = {
  idol,
  witch(torso, { parts, dark, light, ink, accent }) {
    torso.add(turned(body, { ...waist, smooth: 18 }), fade(silk, '#e5d8f2', .37, .18))
    // A laced corset under the bust line.
    band(torso, [[.15, .222], [.16, .214], [.146, .15], [.158, .07], [.15, .036]], fade(dark, ink, .2, .04))
    band(torso, [[.158, .222], [.165, .213], [.159, .203]], accent)
    for (const y of [.18, .142, .104]) for (const side of both)
      torso.add(lock([[side * -.03, y - .016, .128], [0, y, .134], [side * .03, y + .016, .128]], [.005, .005, .005], { flat: 1, steps: 6, sides: 8 }), accent)
    band(torso, [[.156, .07], [.168, .056], [.166, .03], [.15, .024]], ink)
    torso.add(ball(.034, .027, .014, 4, 16), gold, { at: [0, .048, .136] }, surface.gem)
    for (const side of both) torso.add(lock(mirror([[.03, .392, .062], [.078, .352, .112], [.092, .3, .128]], side), [.034, .046, .008], { flat: .3, around: [0, .3, 0] }), silk)
    bow(torso, [0, .322, .138], [-.2, 0, 0], .1, light, accent)
    parts.cape.add(drape([[.1, .055], [.185, .012], [.222, -.07], [.232, -.105]], .66), fade(light, dark, .05, -.1), {}, surface.cloth)
    parts.cape.add(drape([[.23, -.1], [.238, -.12]], .66), accent, {}, surface.cloth)
    choker(torso, ink)
  },
  gown(torso, { dark, light, ink, accent }) {
    torso.add(turned(body, { ...waist, smooth: 18 }), fade(light, dark, .36, .12))
    // Folded shoulder cape with a gold hem.
    const mantle = { segments: 72, depth: .87, pleats: 12, pleat: .035 }
    torso.add(turned([[.07, .402], [.14, .378], [.194, .32], [.216, .254], [.214, .246], [.17, .27]], mantle), fade('#f4f6ff', light, .38, .24))
    torso.add(turned([[.214, .262], [.222, .248], [.218, .238], [.208, .242]], mantle), accent)
    torso.add(lock([[0, .35, .115], [0, .24, .15], [0, .12, .118]], [.012, .034, .012], { flat: .3, around: [0, .2, -1] }), silk)
    belt(torso, ink, accent)
    bow(torso, [0, .33, .152], [-.25, 0, 0], .085, light, accent)
    torso.add(ball(.026, .034, .018, 2, 16), '#a9f3ff', { at: [0, .328, .186] }, surface.gem)
    torso.add(turned([[.066, .418], [.084, .41], [.088, .368], [.07, .36]], { segments: 24 }), silk)
    torso.add(turned([[.08, .42], [.087, .413], [.082, .404]], { segments: 24 }), accent)
  },
  sweet(torso, { look, dark, light, accent }) {
    torso.add(turned(body, { ...waist, smooth: 18 }), fade(light, look.fabric === 'pearl' ? '#ffd3dc' : dark, .36, .1))
    // Heart bib with a ruffled neckline.
    torso.add(plate(heart(.062), .02, .012).scale(1, .95, 1), silk, { at: [0, .205, .114], turn: [-.1, 0, 0] })
    torso.add(turned([[.066, .404], [.12, .398], [.172, .362], [.182, .34], [.168, .336], [.12, .368]], { segments: 88, depth: .84, pleats: 11, pleat: .06 }), silk)
    band(torso, [[.137, .142], [.147, .128], [.158, .078], [.145, .052]], silk)
    band(torso, [[.15, .112], [.158, .1], [.156, .088]], accent)
    bow(torso, [0, .322, .15], [-.2, 0, 0], .105, accent, silk)
    buttons(torso, [.185], .15)
    choker(torso, accent)
    for (const side of both) torso.add(lock(mirror([[.09, .35, .08], [.1, .25, .105], [.082, .15, .1]], side), [.012, .016, .012], { flat: .35, around: [0, .2, 0] }), silk)
  },
  kimono(torso, { dark, light, ink, accent }) {
    torso.add(turned(body, { ...waist, smooth: 18 }), fade(silk, light, .34, .1))
    // Left over right: collars cross at the chest.
    for (const [side, lift, color] of [[-1, 0, light], [1, .006, light], [-1, .004, accent], [1, .012, accent]] as const) {
      const inset = color === accent ? .022 : 0
      torso.add(lock(mirror([[.07, .404, -.045], [.093 - inset, .376, .046], [.056 - inset, .305, .118 + lift], [-.03 - inset, .21, .128 + lift], [-.08, .15, .108 + lift]], side),
        color === accent ? [.012, .014, .014, .012, .008] : [.03, .034, .034, .03, .02], { flat: .3, steps: 20, around: [0, .28, 0] }), color)
    }
    // Obi with a cord.
    band(torso, [[.134, .176], [.147, .168], [.158, .11], [.165, .062], [.15, .048]], fade(ink, dark, .2, .0))
    band(torso, [[.156, .126], [.163, .116], [.161, .104]], accent)
    torso.add(ball(.026, .022, .016, 2.4, 14), gold, { at: [0, .115, .136] }, surface.gem)
    bow(torso, [0, .13, -.15], [.1, Math.PI, 0], .15, dark, accent)
  },
  hoodie(torso, { parts, dark, light, ink, accent }) {
    // Knitted sweater under a pinafore, with a hood on the back.
    torso.add(turned(body, { ...waist, smooth: 26 }), (p, c) => { c.set(silk).lerp(new Color(light), p.y > .3 ? 0 : Math.sin(p.y * 95) > .2 ? .55 : 0) })
    band(torso, [[.142, .168], [.15, .156], [.158, .08], [.15, .036]], dark)
    torso.add(ball(.078, .068, .02, 5, 20), dark, { at: [0, .212, .118], turn: [-.06, 0, 0] })
    torso.add(ball(.05, .03, .012, 4, 16), light, { at: [0, .19, .137] })
    for (const side of both) {
      torso.add(lock(mirror([[.062, .26, .118], [.092, .345, .085], [.085, .35, -.07], [.06, .17, -.115]], side), [.018, .019, .019, .017], { flat: .35, steps: 24, around: [0, .25, 0] }), dark)
      torso.add(ball(.014), gold, { at: [side * .06, .262, .132] }, surface.gem)
    }
    torso.add(turned([[.072, .418], [.1, .412], [.116, .38], [.1, .352]], { segments: 28, depth: .92, smooth: 12 }), silk)
    parts.cape.add(ball(.15, .1, .075, 2.3, 26), silk, { at: [0, -.015, -.045], turn: [.35, 0, 0] })
    parts.cape.add(ball(.112, .062, .05, 2.3, 22), light, { at: [0, .032, -.032], turn: [.6, 0, 0] })
    torso.add(ball(.03, .03, .028), accent, { at: [0, .345, .132] }, surface.gem)
    torso.add(ball(.032, .005, .03, 2, 14), ink, { at: [0, .338, .132] })
  },
  coat(torso, { dark, light, ink, accent }) {
    torso.add(turned(body, { ...waist, smooth: 18 }), fade(light, dark, .34, .08))
    torso.add(lock([[0, .34, .12], [0, .24, .126], [0, .12, .105]], [.05, .056, .046], { flat: .2, around: [0, .22, -1] }), silk)
    for (const x of both) buttons(torso, [.245, .2, .155], .136, x * .036)
    belt(torso, ink, accent)
    fluff(torso, [[.066, .422], [.12, .418], [.172, .385], [.182, .345], [.15, .312], [.09, .322]])
    torso.add(plate(star(.04), .02, .006), gold, { at: [0, .315, .172] }, surface.gem)
  },
}

const cuffRing = (r: number, y: number, thick = .012): Profile => [[r - .014, y + thick], [r, y + thick * .7], [r + .002, y - thick * .7], [r - .012, y - thick]]
const tube = { segments: 24 }

const sleeves: Record<Outfit['sleeve'], (arm: Sculpt, fore: Sculpt, wear: Wardrobe, side: number) => void> = {
  detached(arm, fore, { dark, light, ink }) {
    arm.add(turned([[0, .062], [.064, .029], [.072, -.028], [.054, -.067], [.045, -.071]], { smooth: 12, segments: 32, pleats: 8, pleat: .046 }), silk)
    arm.add(turned([[.059, -.06], [.058, -.078], [.042, -.083]], { segments: 16 }), dark)
    arm.add(turned([[.047, -.136], [.055, -.15], [.057, -.2], [0, -.246]], { segments: 16 }), ink)
    arm.add(turned([[.048, -.124], [.054, -.142], [.051, -.149]], { segments: 16 }), light)
    fore.add(turned([[.047, .036], [.058, .001], [.065, -.074], [.087, -.125], [.101, -.151], [.043, -.133]], { segments: 22 }), fade(ink, dark, -.045, -.196))
    fore.add(turned([[.093, -.13], [.104, -.15], [.101, -.159], [.046, -.15]], { segments: 22 }), light)
  },
  puff(arm, fore, { dark, light, accent }, side) {
    arm.add(turned([[0, .07], [.058, .058], [.096, .012], [.1, -.036], [.074, -.082], [.05, -.09]], { smooth: 18, segments: 48, pleats: 9, pleat: .05 }), fade(light, dark, .05, -.12), { turn: [0, 0, side * .12] })
    arm.add(turned([[.05, -.078], [.066, -.086], [.074, -.104], [.052, -.098]], { segments: 48, pleats: 12, pleat: .06 }), silk)
    arm.add(turned(cuffRing(.058, -.082, .009), tube), accent)
    fore.add(turned([[.04, -.1], [.058, -.112], [.068, -.142], [.05, -.138]], { segments: 48, pleats: 10, pleat: .07 }), silk)
    fore.add(turned(cuffRing(.049, -.108, .011), tube), accent)
  },
  bell(arm, fore, { dark, light, accent }) {
    arm.add(turned([[0, .062], [.056, .044], [.064, -.03], [.055, -.12], [.055, -.2], [0, -.236]], { smooth: 14, segments: 22 }), fade(light, dark, .05, -.2))
    fore.add(turned([[.052, .04], [.06, .0], [.078, -.06], [.112, -.128], [.136, -.168], [.128, -.172], [.05, -.08]], { segments: 48, pleats: 8, pleat: .06, depth: .86 }), fade(dark, light, .0, -.18))
    fore.add(turned([[.132, -.158], [.143, -.17], [.139, -.182], [.122, -.172]], { segments: 48, pleats: 8, pleat: .06, depth: .86 }), accent)
    arm.add(turned(cuffRing(.066, -.085), tube), accent)
  },
  kimono(arm, fore, { dark, light, accent }) {
    // Separate from the top, held at the shoulder by a cord.
    arm.add(turned([[0, .058], [.055, .042], [.061, -.012], [.056, -.045]], { smooth: 10, segments: 22 }), silk)
    arm.add(turned([[.05, -.074], [.063, -.086], [.074, -.16], [.074, -.21], [0, -.25]], { smooth: 12, segments: 24 }), silk)
    arm.add(turned(cuffRing(.066, -.09, .011), tube), accent)
    fore.add(turned([[.062, .05], [.08, .0], [.116, -.085], [.15, -.158], [.143, -.166], [.05, -.07]], { segments: 30, square: 2.5, depth: .64 }), fade(silk, light, -.03, -.17))
    fore.add(turned([[.142, -.14], [.156, -.162], [.151, -.174], [.13, -.16]], { segments: 30, square: 2.5, depth: .64 }), dark)
    fore.add(turned([[.134, -.122], [.143, -.138], [.139, -.145], [.12, -.128]], { segments: 30, square: 2.5, depth: .64 }), accent)
  },
  knit(arm, fore, { light }) {
    const wool: Paint = (p, c) => { c.set(silk).lerp(new Color(light), Math.sin(p.y * 95) > .2 ? .55 : 0) }
    arm.add(turned([[0, .064], [.06, .046], [.072, -.03], [.068, -.13], [.07, -.2], [0, -.24]], { smooth: 24, segments: 22 }), wool)
    fore.add(turned([[.06, .04], [.07, .0], [.078, -.07], [.076, -.12], [.05, -.14]], { smooth: 24, segments: 22 }), wool)
    fore.add(turned([[.05, -.118], [.064, -.126], [.064, -.158], [.046, -.164]], { segments: 48, pleats: 14, pleat: .05 }), silk)
  },
  fur(arm, fore, { dark, light }) {
    arm.add(turned([[0, .064], [.058, .046], [.068, -.03], [.061, -.13], [.063, -.2], [0, -.24]], { smooth: 14, segments: 22 }), fade(light, dark, .05, -.18))
    fore.add(turned([[.058, .04], [.066, .0], [.08, -.07], [.092, -.12], [.05, -.13]], { smooth: 12, segments: 24 }), dark)
    fore.add(turned([[.06, -.098], [.1, -.104], [.114, -.134], [.1, -.166], [.052, -.166]], { smooth: 12, segments: 48, pleats: 9, pleat: .07 }), '#ffffff')
  },
}

/** Socks, and whatever shows above them. */
const legwear: Record<Outfit['legs'], (leg: Sculpt, shin: Sculpt, wear: Wardrobe, socks: string) => void> = {
  stockings(leg, shin, { light }, socks) {
    leg.add(turned([[.074, -.237], [.081, -.241], [.076, -.258], [.059, -.331], [0, -.382]]), socks)
    leg.add(turned([[.082, -.246], [.078, -.26]], { segments: 20 }), light)
    shin.add(turned(calf, { smooth: 14, segments: 20 }), socks)
  },
  striped(leg, shin, { light }, socks) {
    const stripes: Paint = (p, c) => { c.set(Math.sin(p.y * 74 + .5) > 0 ? socks : light) }
    leg.add(turned([[.078, -.2], [.0835, -.208], [.077, -.258], [.061, -.331], [0, -.382]], { smooth: 44 }), stripes)
    leg.add(turned([[.075, -.186], [.088, -.194], [.092, -.212], [.078, -.21]], { segments: 48, pleats: 12, pleat: .05 }), silk)
    shin.add(turned(calf, { smooth: 60, segments: 20 }), stripes)
  },
  tights(leg, shin, _, socks) {
    leg.add(turned([[0, .034], [.0835, .002], [.0825, -.138], [.07, -.255], [.06, -.331], [0, -.382]], { smooth: 18, segments: 20 }), socks)
    shin.add(turned(calf, { smooth: 14, segments: 20 }), socks)
  },
  knee(leg, shin, { accent, skin }, socks) {
    leg.add(turned([[.069, -.24], [.063, -.3], [.058, -.345], [0, -.38]]), skin, {}, surface.skin)
    shin.add(turned(calf, { smooth: 14, segments: 20 }), skin, {}, surface.skin)
    shin.add(turned([[.062, -.052], [.0705, -.06], [.0695, -.1], [.056, -.197], [.052, -.278], [0, -.32]], { smooth: 16, segments: 20 }), socks)
    shin.add(turned([[.064, -.04], [.076, -.046], [.078, -.068], [.066, -.074]], { segments: 48, pleats: 12, pleat: .04 }), socks)
    shin.add(turned(cuffRing(.0735, -.082, .007), tube), accent)
  },
}
const calf: Profile = [[0, .04], [.059, .007], [.065, -.073], [.051, -.197], [.047, -.278], [0, -.32]]

const sole = (shin: Sculpt, upper: Paint, under: Paint, line: Paint, long = .127) => {
  shin.add(ball(.082, .057, long, 2.5, 20), upper, { at: [0, -.319, .042] })
  shin.add(ball(.084, .023, long + .004, 2.6, 20), under, { at: [0, -.363, .042] })
  shin.add(ball(.084, .011, long + .003, 2.6, 20), line, { at: [0, -.347, .042] })
}
const shoes: Record<Outfit['shoes'], (shin: Sculpt, wear: Wardrobe, side: number) => void> = {
  strap(shin, { dark, light, ink }) {
    shin.add(turned([[.052, -.214], [.071, -.226], [.062, -.277], [.073, -.322], [0, -.357]], { segments: 20 }), dark)
    shin.add(turned([[.067, -.221], [.074, -.229], [.072, -.244], [.064, -.249]], { segments: 20 }), light)
    sole(shin, dark, ink, light)
    shin.add(plate(star(.027), .012, .004), gold, { at: [0, -.261, .074], turn: [-.5, 0, 0] }, surface.gem)
  },
  witch(shin, { dark, ink, accent }) {
    shin.add(turned([[.054, -.14], [.078, -.15], [.066, -.22], [.064, -.28], [.075, -.322], [0, -.357]], { smooth: 16, segments: 22 }), fade(dark, ink, -.15, -.36))
    shin.add(turned([[.066, -.138], [.084, -.148], [.082, -.166], [.068, -.168]], { segments: 22 }), accent)
    shin.add(lock([[0, -.335, -.04], [0, -.325, .06], [0, -.33, .15], [0, -.3, .205], [0, -.262, .205]], [.078, .082, .058, .028, .006], { flat: .7, sides: 18, steps: 24, around: [0, -2, 0] }), fade(dark, ink, -.24, -.38))
    shin.add(ball(.078, .022, .115, 2.6, 20), ink, { at: [0, -.366, .03] })
    shin.add(turned(cuffRing(.072, -.258, .013), tube), ink)
    shin.add(ball(.022, .02, .01, 5, 12), gold, { at: [0, -.258, .07] }, surface.gem)
  },
  mary(shin, { dark, light, accent }) {
    shin.add(turned([[.052, -.23], [.066, -.238], [.076, -.258], [.056, -.262]], { segments: 48, pleats: 11, pleat: .07 }), silk)
    sole(shin, fade(light, dark, -.27, -.35), silk, dark, .122)
    shin.add(lock([[-.076, -.3, .012], [-.05, -.272, .058], [0, -.262, .074], [.05, -.272, .058], [.076, -.3, .012]], [.013, .013, .013, .013, .013], { flat: .6, steps: 18, around: [0, -.4, 0] }), dark)
    bow(shin, [0, -.272, .118], [-.75, 0, 0], .044, accent, silk)
  },
  geta(shin, { ink, accent, skin }) {
    shin.add(ball(.064, .047, .108, 2.4, 20), silk, { at: [0, -.312, .034] })
    shin.add(turned([[.05, -.24], [.058, -.25], [.054, -.3], [0, -.32]], { segments: 18 }), silk)
    shin.add(ball(.079, .016, .135, 4.5, 20), '#b5713f', { at: [0, -.352, .036] })
    for (const z of [-.03, .09]) shin.add(ball(.07, .018, .02, 6, 12), '#8c5230', { at: [0, -.378, z] })
    for (const s of both) shin.add(lock([[0, -.29, .118], [s * .04, -.278, .07], [s * .068, -.325, .0]], [.012, .015, .013], { flat: .7, steps: 12, around: [0, -.4, .03] }), accent)
    shin.add(turned(cuffRing(.06, -.246, .008), tube), skin === ink ? ink : accent)
  },
  sneaker(shin, { dark, light }) {
    shin.add(turned([[.052, -.226], [.07, -.234], [.066, -.28], [.074, -.322], [0, -.357]], { segments: 20 }), light)
    sole(shin, dark, '#fffdf8', silk)
    shin.add(ball(.07, .036, .05, 2.4, 18), '#fffdf8', { at: [0, -.334, .128] })
    for (const [y, z] of [[-.268, .078], [-.28, .1], [-.292, .122]]) shin.add(lock([[-.034, y, z], [0, y + .008, z + .006], [.034, y, z]], [.007, .008, .007], { flat: .8, steps: 8, sides: 8 }), '#fffdf8')
  },
  fur(shin, { dark, ink }) {
    shin.add(turned([[.054, -.15], [.074, -.166], [.07, -.24], [.076, -.322], [0, -.357]], { smooth: 14, segments: 22 }), fade(dark, ink, -.14, -.42))
    sole(shin, fade(dark, ink, -.2, -.42), ink, gold)
    shin.add(turned([[.054, -.126], [.092, -.13], [.102, -.152], [.09, -.178], [.058, -.18]], { smooth: 12, segments: 48, pleats: 9, pleat: .07 }), '#ffffff')
    for (const s of both) shin.add(ball(.022), '#ffffff', { at: [s * .026, -.215 - .012 * s, .082] })
  },
}

function scarf(wear: Wardrobe, color: string) {
  const { torso, cape } = wear.parts
  torso.add(turned([[.074, .43], [.13, .425], [.178, .39], [.18, .35], [.14, .322], [.08, .33]], { smooth: 16, segments: 28, depth: .9 }), fade(color, '#' + new Color(color).multiplyScalar(.82).getHexString(), .43, .32), { at: [0, 0, .008], turn: [.05, 0, .06] })
  for (const [x, long, width] of [[.13, -.56, .08], [-.08, -.44, .07]])
    cape.add(lock([[x * .4, .03, -.05], [x * .9, -.06, -.17], [x * 1.1, long * .6, -.26], [x * 1.9, long, -.33]], [.045, width * .85, width, width * 1.1], { flat: .2, steps: 26, around: [0, 0, 0] }), color, {}, surface.cloth)
}

export function buildOutfit(design: Design, look: Look, parts: Record<Joint, Sculpt>) {
  const { top, sleeve, skirt, legs, shoes: footwear } = design.outfit!
  const [, base, trim] = fabrics[look.fabric]
  const [dark, light] = design.fabricColors ?? [base, trim]
  const skin = design.skin ?? '#ffe1d0'
  const wear: Wardrobe = { look, parts, dark, light, ink: darker(dark), skin, accent: design.accent }
  const { torso, cape } = parts
  const sailor = look.cut === 'sailor'
  torso.add(turned([[.049, .48], [.061, .32]]), skin, {}, surface.skin)
  if (sailor) idol(torso, wear, wear.ink, rose)
  else tops[top](torso, wear)
  if (look.cut === 'cape' || sailor) {
    const end = sailor ? -.175 : -.641
    const r = sailor ? .211 : .426
    cape.add(drape([[.1, .04], [.235, -.056], [r, end]], .59), fade(wear.ink, dark, 0, end), {}, surface.cloth)
    cape.add(drape([[r, end], [r + .01, end - .029]], .59), light, {}, surface.cloth)
  } else if (design.scarf) scarf(wear, design.scarf)
  skirts[sailor ? 'pleat' : skirt](parts.skirt, wear)
  parts.hips.add(ball(.148, .112, .12), wear.ink, { at: [0, -.039, 0] })
  for (const name of ['L', 'R'] as const) {
    const s = name === 'L' ? 1 : -1
    const arm = parts[`arm${name}`], fore = parts[`fore${name}`]
    arm.add(turned([[0, .04], [.049, .012], [.045, -.186], [0, -.224]], { smooth: 12, segments: 16 }), skin, {}, surface.skin)
    fore.add(turned([[0, .03], [.045, .012], [.041, -.08], [.035, -.12], [.032, -.206]], { smooth: 10, segments: 14 }), skin, {}, surface.skin)
    sleeves[sailor ? 'detached' : sleeve](arm, fore, wear, s)
    if (name === 'R' && look.attack !== 'palm') buildHand(fore, s, true, skin)
    else fingers(fore, s, skin)
    const leg = parts[`leg${name}`], shin = parts[`shin${name}`]
    leg.add(turned([[0, .03], [.082, 0], [.081, -.138], [.068, -.255], [0, -.3]], { smooth: 14, segments: 16 }), fade('#c17c88', skin, -.1, -.244), {}, surface.skin)
    legwear[legs](leg, shin, wear, design.socks)
    shoes[footwear](shin, wear, s)
  }
}

