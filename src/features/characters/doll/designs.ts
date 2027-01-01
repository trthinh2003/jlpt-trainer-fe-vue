import type { Hero } from '../avatars'
import type { Motif } from '@/shared/engine/effects'
import type { FaceStyle } from './face'
import type { Paint } from '@/shared/engine/sculpt'
import type { Stance } from './poses'

export type DollName = Hero | 'Yuki'
type Tint = [number, number, number]
export interface Hair {
  /** Where the light falls, the main color, and two steps toward the tips. */
  light: string; base: string; blend: string; tip: string
  /** Multiplies the color in the shadow, and tints the shine. */
  shade: Tint; glow: Tint
}
export interface Outfit {
  top: 'idol' | 'witch' | 'gown' | 'sweet' | 'kimono' | 'hoodie' | 'coat'
  sleeve: 'detached' | 'puff' | 'bell' | 'kimono' | 'knit' | 'fur'
  skirt: 'pleat' | 'points' | 'bubble' | 'hakama' | 'tier'
  legs: 'stockings' | 'striped' | 'tights' | 'knee'
  shoes: 'strap' | 'witch' | 'mary' | 'geta' | 'sneaker' | 'fur'
}
export interface Design {
  skin?: string
  hair: Hair
  face: FaceStyle
  ears?: 'cat' | 'fox' | 'bunny'
  tail?: 'cat' | 'fox' | 'puff' | 'dragon'
  headwear?: 'witch' | 'headset' | 'moon' | 'ribbon' | 'plum' | 'orange' | 'bell' | 'horns' | 'headband' | 'fedora'
  weapon: 'staff' | 'mic' | 'moon' | 'heart' | 'fan' | 'sword' | 'paw' | 'orange' | 'flame' | 'blade' | 'shuriken' | 'cane'
  outfit?: Outfit
  fabricColors?: [dark: string, light: string]
  /** Trousers and a jacket on a taller, broader body. */
  boy?: { outfit: 'vest' | 'coat' | 'ninja' | 'suit'; trousers: Paint; boots: string }
  /** The own attack is thrown from a distance instead of a dash. */
  ranged?: boolean
  /** How this character stands when nothing happens. */
  stance: Stance
  /** Shape of the sparks this fighter leaves behind. */
  motif: Motif
  scarf?: string
  socks: string
  accent: string
}

const violet: Tint = [.5, .44, .74]
const blue: Tint = [.38, .4, .72]
const pink: Tint = [.55, .31, .52]
const amber: Tint = [.66, .33, .34]
const brown: Tint = [.5, .33, .42]

export const designs: Record<DollName, Design> = {
  Noa: {
    hair: { light: '#ece4ff', base: '#b7a4ee', blend: '#a9b3f2', tip: '#a8eef6', shade: violet, glow: [.86, .84, 1] },
    face: { iris: ['#43206f', '#9a4fd0', '#ffc9a0'], lash: '#33203f', brow: '#8672c0', shape: 'gentle', lid: .12, pupil: 'star', mouth: 'soft' },
    headwear: 'witch', weapon: 'staff', motif: 'star', stance: 'calm', socks: '#3b2a5e', accent: '#ffcf5e',
    outfit: { top: 'witch', sleeve: 'puff', skirt: 'points', legs: 'striped', shoes: 'witch' },
  },
  Lyra: {
    hair: { light: '#ffbfce', base: '#fa79ab', blend: '#df8de5', tip: '#8eeafa', shade: pink, glow: [1, .79, .74] },
    face: { iris: ['#27234c', '#1377a0', '#6cffee'], lash: '#391c39', brow: '#b85074', lid: .06, mouth: 'beam' },
    headwear: 'headset', weapon: 'mic', motif: 'note', stance: 'wave', socks: '#30274e', accent: '#6de6f2',
    outfit: { top: 'idol', sleeve: 'detached', skirt: 'pleat', legs: 'stockings', shoes: 'strap' },
  },
  Sora: {
    hair: { light: '#8b93f0', base: '#4b51c6', blend: '#5b86e6', tip: '#9beaff', shade: blue, glow: [.7, .82, 1] },
    face: { iris: ['#1c2470', '#3f6fe0', '#a6f2ff'], lash: '#211b46', brow: '#3b3a98', shape: 'gentle', lid: .14, pupil: 'moon', mouth: 'soft' },
    headwear: 'moon', weapon: 'moon', motif: 'moon', stance: 'dream', socks: '#eef0ff', accent: '#ffe07a',
    outfit: { top: 'gown', sleeve: 'bell', skirt: 'tier', legs: 'tights', shoes: 'strap' },
  },
  Momo: {
    hair: { light: '#ffc0cb', base: '#f76a90', blend: '#ff9ba6', tip: '#ffe0c0', shade: [.6, .3, .46], glow: [1, .82, .78] },
    face: { iris: ['#7a1244', '#ee4f8a', '#ffc6b4'], lash: '#4f1a35', brow: '#c43f6d', shape: 'gentle', lid: 0, brows: 'worry', pupil: 'heart', mouth: 'smile' },
    ears: 'bunny', tail: 'puff', headwear: 'ribbon', weapon: 'heart', motif: 'heart', stance: 'shy', socks: '#ffffff', accent: '#ff5c8d',
    outfit: { top: 'sweet', sleeve: 'puff', skirt: 'bubble', legs: 'knee', shoes: 'mary' },
  },
  Kohaku: {
    hair: { light: '#ffc27a', base: '#f27f31', blend: '#ffab55', tip: '#fff2cc', shade: amber, glow: [1, .82, .56] },
    face: { iris: ['#0b4450', '#17a496', '#c9ff9e'], lash: '#46201f', brow: '#a8450f', shape: 'sharp', lid: .22, brows: 'smug', pupil: 'slit', mouth: 'smirk' },
    ears: 'fox', tail: 'fox', weapon: 'fan', motif: 'leaf', stance: 'proud', socks: '#fffaf2', accent: '#e8413c',
    outfit: { top: 'kimono', sleeve: 'kimono', skirt: 'hakama', legs: 'knee', shoes: 'geta' },
  },
  Hina: {
    hair: { light: '#cb8d66', base: '#8b4b31', blend: '#ab6540', tip: '#dc9a66', shade: brown, glow: [1, .76, .56] },
    face: { iris: ['#6a2a12', '#d9802a', '#ffe488'], lash: '#3b1c1a', brow: '#6b3320', lid: .05, brows: 'brave', mouth: 'beam' },
    headwear: 'plum', weapon: 'sword', motif: 'petal', stance: 'ready', scarf: '#ff6b5e', socks: '#3b3152', accent: '#ff6680',
    outfit: { top: 'kimono', sleeve: 'kimono', skirt: 'hakama', legs: 'stockings', shoes: 'strap' },
  },
  Mikan: {
    hair: { light: '#ffdf9a', base: '#fca63f', blend: '#ffc872', tip: '#fff6de', shade: amber, glow: [1, .88, .6] },
    face: { iris: ['#1b5a30', '#4fbe4c', '#eaff8e'], lash: '#43261c', brow: '#b0641a', shape: 'sharp', lid: .02, pupil: 'slit', mouth: 'fang' },
    ears: 'cat', tail: 'cat', headwear: 'bell', weapon: 'paw', motif: 'star', stance: 'paw', scarf: '#ef4a45', socks: '#fff3dc', accent: '#ffcf4a',
    outfit: { top: 'hoodie', sleeve: 'knit', skirt: 'bubble', legs: 'knee', shoes: 'sneaker' },
  },
  Mochi: {
    skin: '#fff5ee',
    hair: { light: '#ffd9e6', base: '#ff9fc3', blend: '#ffb9d4', tip: '#ffe0ec', shade: [.68, .42, .58], glow: [1, .86, .88] },
    face: { iris: ['#5b2968', '#c865ae', '#ffcbe2'], lash: '#6b3a55', brow: '#6b3a55', silly: true, blush: '#ff8fae' },
    headwear: 'orange', weapon: 'orange', motif: 'orange', stance: 'lazy', socks: '#ffffff', accent: '#ffa033',
    outfit: { top: 'sweet', sleeve: 'puff', skirt: 'bubble', legs: 'knee', shoes: 'mary' },
  },
  Ryu: {
    skin: '#ffe3cb',
    hair: { light: '#ff7f52', base: '#d62d38', blend: '#ff6a32', tip: '#ffd65e', shade: [.55, .25, .36], glow: [1, .7, .45] },
    face: { iris: ['#7a2408', '#ee8f1a', '#ffee84'], lash: '#3d1518', brow: '#8f1f26', shape: 'cool', lid: .08, brows: 'fierce', pupil: 'slit', mouth: 'grin', mark: 'scar' },
    tail: 'dragon', headwear: 'horns', weapon: 'flame', motif: 'flame', stance: 'blaze', socks: '#3a2a34', accent: '#ffb52e', scarf: '#ffb23c',
    boy: { outfit: 'vest', trousers: '#fff1de', boots: '#3b2830' },
  },
  Kuro: {
    skin: '#ffeadd',
    hair: { light: '#5a628f', base: '#272942', blend: '#314373', tip: '#6a9be8', shade: [.5, .48, .72], glow: [.42, .52, .86] },
    face: { iris: ['#1d2348', '#4d68c4', '#aee6ff'], lash: '#191a2b', brow: '#23243a', shape: 'cool', lid: .3, brows: 'level', mouth: 'line' },
    weapon: 'blade', motif: 'shard', stance: 'aloof', socks: '#23243a', accent: '#6fe6ff',
    boy: { outfit: 'coat', trousers: '#2c2e46', boots: '#1d1e30' },
  },
  Hayate: {
    skin: '#ffe5cf',
    hair: { light: '#fff2a8', base: '#ffc532', blend: '#ffdc68', tip: '#fff9da', shade: [.74, .42, .3], glow: [1, .92, .6] },
    face: { iris: ['#0f4288', '#2b90e6', '#a6f2ff'], lash: '#3c2a20', brow: '#b07a18', shape: 'cool', lid: .02, brows: 'brave', mouth: 'beam', mark: 'plaster' },
    headwear: 'headband', weapon: 'shuriken', motif: 'shuriken', ranged: true, stance: 'seal', socks: '#fff3e2', accent: '#ff8a2b', scarf: '#ff7a2a',
    boy: { outfit: 'ninja', trousers: '#34365f', boots: '#2a2b4d' },
  },
  Shion: {
    skin: '#fff1e9',
    hair: { light: '#65486f', base: '#2c1c34', blend: '#651d3d', tip: '#cf2c4e', shade: [.55, .42, .62], glow: [.72, .46, .66] },
    face: { iris: ['#5a0c1f', '#d62c4a', '#ffb49a'], lash: '#241420', brow: '#2d1b30', shape: 'cool', lid: .36, brows: 'smug', pupil: 'slit', mouth: 'smirk', mark: 'mole', blush: '#ff9aa6' },
    headwear: 'fedora', weapon: 'cane', motif: 'petal', ranged: true, stance: 'gent', socks: '#2a2130', accent: '#c4213f',
    boy: { outfit: 'suit', trousers: '#3a2f45', boots: '#2a2130' },
  },
  Yuki: {
    skin: '#fff3ec',
    hair: { light: '#ffffff', base: '#ddd5f8', blend: '#cfc0f8', tip: '#b59ef4', shade: [.66, .6, .88], glow: [.9, .88, 1] },
    face: { iris: ['#3a1c78', '#8355e2', '#ffbcf0'], lash: '#392a52', brow: '#9384c6', lid: .16, brows: 'smug', pupil: 'star', mouth: 'smirk' },
    ears: 'bunny', tail: 'puff', weapon: 'staff', motif: 'star', stance: 'tease', scarf: '#8f6df0', socks: '#4b3a86', accent: '#ffd257',
    outfit: { top: 'coat', sleeve: 'fur', skirt: 'tier', legs: 'tights', shoes: 'fur' },
  },
}
