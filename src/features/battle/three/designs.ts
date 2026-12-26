import type { Hero } from '../logic/avatars'
import type { Motif } from './effects'
import type { FaceStyle } from './face'
import type { Stance } from './motion'

export type DollName = Hero | 'Yuki'
export interface Design {
  skin?: string
  /** Hair at the roots, in the middle and at the tips. */
  hair: [string, string, string]
  face: FaceStyle
  fringe: 'swept' | 'split' | 'blunt' | 'wild'
  style: 'long' | 'wavy' | 'twin' | 'bun' | 'fluffy' | 'bob' | 'loops'
  ears?: 'cat' | 'fox' | 'bunny'
  tail?: 'cat' | 'fox' | 'puff'
  headwear?: 'witch' | 'headset' | 'moon' | 'ribbon' | 'plum' | 'orange' | 'bell'
  weapon: 'staff' | 'mic' | 'moon' | 'heart' | 'fan' | 'sword' | 'paw' | 'orange'
  sleeve: 'puff' | 'wide'
  /** How this character stands when nothing happens. */
  stance: Stance
  /** Shape of the sparks this fighter leaves behind. */
  motif: Motif
  scarf?: string
  socks: string
  accent: string
}

export const designs: Record<DollName, Design> = {
  Noa: {
    hair: ['#d9d2f0', '#b9b2e6', '#a5e3ee'], style: 'wavy', fringe: 'swept',
    face: { iris: ['#53288a', '#bb58d8', '#ffd596'], lash: '#3a2038', brow: '#776aa8', shape: 'gentle', lid: .34, pupil: 'star', mouth: 'soft' },
    headwear: 'witch', weapon: 'staff', motif: 'star', stance: 'calm', sleeve: 'puff', socks: '#3b2a5e', accent: '#ffcf5e',
  },
  Lyra: {
    hair: ['#ff9fd0', '#ff8fc6', '#79e2f5'], style: 'twin', fringe: 'split',
    face: { iris: ['#1f3590', '#3f9ff2', '#a6fff2'], lash: '#4a2050', brow: '#c4508f', mouth: 'beam' },
    headwear: 'headset', weapon: 'mic', motif: 'note', stance: 'wave', sleeve: 'puff', socks: '#ffffff', accent: '#6de6f2',
  },
  Sora: {
    hair: ['#5a58c4', '#4a49b4', '#8fd8ff'], style: 'long', fringe: 'blunt',
    face: { iris: ['#1d2a88', '#4b7ef2', '#b9f6ff'], lash: '#26204f', brow: '#34308a', shape: 'gentle', lid: .28, pupil: 'moon', mouth: 'soft' },
    headwear: 'moon', weapon: 'moon', motif: 'moon', stance: 'dream', sleeve: 'wide', socks: '#e9ecff', accent: '#ffe07a',
  },
  Momo: {
    hair: ['#ff8fae', '#ff7ea3', '#ffd9c2'], style: 'twin', fringe: 'swept', ears: 'bunny', tail: 'puff',
    face: { iris: ['#8a154c', '#f4568f', '#ffdcb8'], lash: '#5c1f3c', brow: '#c43f6d', shape: 'gentle', lid: 0, brows: 'worry', pupil: 'heart', mouth: 'smile' },
    headwear: 'ribbon', weapon: 'heart', motif: 'heart', stance: 'shy', sleeve: 'puff', socks: '#ffffff', accent: '#ff5c8d',
  },
  Kohaku: {
    hair: ['#ff9a45', '#f77f32', '#ffe3a0'], style: 'long', fringe: 'wild', ears: 'fox', tail: 'fox',
    face: { iris: ['#0a5461', '#1fbcaa', '#e4ffb0'], lash: '#4f1f22', brow: '#a8450f', shape: 'sharp', lid: .3, brows: 'smug', pupil: 'slit', mouth: 'smirk' },
    weapon: 'fan', motif: 'leaf', stance: 'proud', sleeve: 'wide', socks: '#ffffff', accent: '#e8413c',
  },
  Hina: {
    hair: ['#b0653f', '#99502f', '#e59a63'], style: 'bun', fringe: 'swept',
    face: { iris: ['#7b2f10', '#e38a30', '#ffee9c'], lash: '#43201c', brow: '#6b3320', lid: .05, brows: 'brave', mouth: 'beam' },
    headwear: 'plum', weapon: 'sword', motif: 'petal', stance: 'ready', sleeve: 'wide', scarf: '#ff6b5e', socks: '#4a4468', accent: '#ff6680',
  },
  Mikan: {
    hair: ['#ffb95c', '#ffa53d', '#fff0c9'], style: 'fluffy', fringe: 'wild', ears: 'cat', tail: 'cat',
    face: { iris: ['#1c6a35', '#5fce55', '#f8ffa4'], lash: '#4a2a1e', brow: '#b0641a', shape: 'sharp', lid: .04, pupil: 'slit', mouth: 'fang' },
    headwear: 'bell', weapon: 'paw', motif: 'star', stance: 'paw', sleeve: 'puff', scarf: '#ef4a45', socks: '#fff3dc', accent: '#ffcf4a',
  },
  Mochi: {
    skin: '#fff4ef', hair: ['#ffb9d2', '#ffa3c4', '#ffd8e6'], style: 'loops', fringe: 'split',
    face: { iris: ['#5b2968', '#c865ae', '#ffcbe2'], lash: '#6b3a55', brow: '#6b3a55', silly: true, blush: '#ff8fae' },
    headwear: 'orange', weapon: 'orange', motif: 'orange', stance: 'lazy', sleeve: 'puff', socks: '#ffffff', accent: '#ffa033',
  },
  Yuki: {
    skin: '#fff0ea', hair: ['#ffffff', '#f0eaff', '#c3b2fb'], style: 'bob', fringe: 'blunt', ears: 'bunny', tail: 'puff',
    face: { iris: ['#43208e', '#9b69f6', '#ffcaf4'], lash: '#43305c', brow: '#8573b8', lid: .3, brows: 'smug', pupil: 'star', mouth: 'smirk' },
    weapon: 'staff', motif: 'star', stance: 'tease', sleeve: 'wide', scarf: '#8f6df0', socks: '#4b3a86', accent: '#ffd257',
  },
}
