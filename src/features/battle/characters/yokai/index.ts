import type { Look } from '../avatars'
import { designs, type Design } from '../doll/designs'
import { assembleDoll, type Puppet } from '../doll/doll'
import type { Haircut } from '../doll/hairstyles'
import { ornaments } from './ornaments'

export const yokaiNames = ['kappa', 'kitsune', 'tanuki', 'nekomata', 'yukionna', 'karakasa', 'oni', 'zashiki'] as const
export type Yokai = typeof yokaiNames[number]

interface Guest extends Design {
  haircut: Haircut
  fabric: Look['fabric']
}

const kimono = { ...designs.Hina, headwear: undefined, scarf: undefined, socks: '#fff6f0',
  outfit: { top: 'kimono', sleeve: 'kimono', skirt: 'hakama', legs: 'tights', shoes: 'geta' } } satisfies Design

const guests: Record<Yokai, Guest> = {
  kappa: {
    ...kimono, haircut: 'crop', fabric: 'lagoon', stance: 'wave', accent: '#ffd750',
    fabricColors: ['#14655c', '#86dfae'],
    hair: { light: '#adf48c', base: '#389763', blend: '#218866', tip: '#95e479', shade: [.38, .66, .6], glow: [.81, 1, .68] },
    face: { iris: ['#17394a', '#129883', '#e7fc65'], lash: '#263538', brow: '#266945', mouth: 'beam', mark: 'freckles' },
  },
  kitsune: {
    ...kimono, haircut: 'Noa', fabric: 'crimson', stance: 'proud', accent: '#dc2640', ears: 'fox', tail: 'fox',
    fabricColors: ['#9c2035', '#fff6df'],
    hair: { light: '#ffffff', base: '#fff8ed', blend: '#f6dbdf', tip: '#fff4d8', shade: [.76, .54, .62], glow: [1, .95, .82] },
    face: { iris: ['#812333', '#ef7615', '#fff680'], lash: '#481831', brow: '#995963', shape: 'sharp', pupil: 'slit', lid: .12, mark: 'fox', mouth: 'smirk' },
  },
  tanuki: {
    ...designs.Mikan, haircut: 'bob', fabric: 'honey', stance: 'shy', ears: undefined, headwear: undefined, tail: undefined,
    outfit: { top: 'hoodie', sleeve: 'knit', skirt: 'bubble', legs: 'tights', shoes: 'sneaker' },
    scarf: undefined, accent: '#80c753', socks: '#522f32', skin: '#ffcca9',
    hair: { light: '#df9963', base: '#994935', blend: '#7b362a', tip: '#ec9958', shade: [.6, .36, .4], glow: [1, .75, .55] },
    face: { iris: ['#582136', '#b64a21', '#ffcd51'], lash: '#3b1923', brow: '#652a27', shape: 'gentle', brows: 'worry', mouth: 'smile', mark: 'freckles' },
  },
  nekomata: {
    ...kimono, haircut: 'Mikan', fabric: 'onyx', stance: 'tease', ears: 'cat', accent: '#e94859', socks: '#292034',
    fabricColors: ['#261834', '#775392'],
    hair: { light: '#423950', base: '#21192e', blend: '#281e41', tip: '#86578c', shade: [.54, .37, .66], glow: [.62, .46, .86] },
    face: { iris: ['#374017', '#78ae32', '#fff95e'], lash: '#21122d', brow: '#3e274b', shape: 'sharp', pupil: 'slit', brows: 'smug', mark: 'whiskers', mouth: 'fang' },
  },
  yukionna: {
    ...kimono, haircut: 'Sora', fabric: 'pearl', stance: 'dream', accent: '#559fdd', skin: '#fff3ef',
    fabricColors: ['#aecfed', '#ffffff'],
    hair: { light: '#ffffff', base: '#e8f9ff', blend: '#a7e6ff', tip: '#66a2eb', shade: [.51, .68, .94], glow: [.86, .98, 1] },
    face: { iris: ['#3c347e', '#3689d7', '#adffff'], lash: '#3a315a', brow: '#6a89b4', shape: 'gentle', lid: .14, pupil: 'star', mouth: 'soft', blush: '#f58fb2' },
  },
  karakasa: {
    ...kimono, haircut: 'crop', fabric: 'plum', stance: 'wave', accent: '#f89b47',
    hair: { light: '#cb91f9', base: '#703f9e', blend: '#6441a0', tip: '#fd739c', shade: [.56, .41, .84], glow: [1, .66, .96] },
    face: { iris: ['#522373', '#cb42b4', '#ffb456'], lash: '#361844', brow: '#683d79', mouth: 'grin', pupil: 'star' },
  },
  oni: {
    ...designs.Ryu, haircut: 'Kuro', fabric: 'night', headwear: undefined, tail: undefined, scarf: '#bd3026', skin: '#ffa692',
    boy: { outfit: 'vest', boots: '#402332', trousers: (p, c) => {
      const wave = Math.sin(36 * p.y + 1.3 * Math.sin(p.x * 16) + p.z * 7)
      c.set(wave > .48 ? '#29192b' : '#ffb323')
    } },
    hair: { light: '#ff8450', base: '#d82929', blend: '#a11a31', tip: '#ff6a22', shade: [.72, .28, .4], glow: [1, .62, .38] },
    face: { iris: ['#771832', '#f7860b', '#fff34e'], lash: '#481722', brow: '#a11a31', shape: 'cool', brows: 'brave', mouth: 'grin', pupil: 'slit' },
  },
  zashiki: {
    ...kimono, haircut: 'bob', fabric: 'crimson', stance: 'shy', accent: '#ffce63',
    fabricColors: ['#b41737', '#ff4545'],
    hair: { light: '#4f3c56', base: '#21192b', blend: '#25142a', tip: '#702239', shade: [.58, .41, .62], glow: [.64, .44, .7] },
    face: { iris: ['#661029', '#c83942', '#ffb457'], lash: '#32192e', brow: '#442032', shape: 'gentle', mouth: 'smile', pupil: 'heart' },
  },
}

export function createYokai(name: Yokai): Puppet {
  const guest = guests[name]
  return assembleDoll(guest.haircut, guest, {
    fabric: guest.fabric, cut: 'original', print: 'plain', pin: 'none', attack: 'palm',
  }, ornaments[name])
}
