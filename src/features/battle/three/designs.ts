import type { Hero } from '../logic/avatars'
import type { Motif } from './effects'
import type { FaceStyle } from './face'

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
  /** Shape of the sparks this fighter leaves behind. */
  motif: Motif
  scarf?: string
  socks: string
  accent: string
}

export const designs: Record<DollName, Design> = {
  Noa: {
    hair: ['#d9d2f0', '#b9b2e6', '#a5e3ee'], style: 'wavy', fringe: 'swept',
    face: { iris: ['#4d1537', '#d8405f', '#ffc46b'], lash: '#3a2038', brow: '#8d82b8', pupil: 'flower' },
    headwear: 'witch', weapon: 'staff', motif: 'star', sleeve: 'puff', socks: '#3b2a5e', accent: '#ffcf5e',
  },
  Lyra: {
    hair: ['#ff9fd0', '#ff8fc6', '#79e2f5'], style: 'twin', fringe: 'split',
    face: { iris: ['#32217a', '#8a5cf0', '#7ff4ff'], lash: '#4a2050', brow: '#d86aa6', pupil: 'star', mouth: 'smile' },
    headwear: 'headset', weapon: 'mic', motif: 'note', sleeve: 'puff', socks: '#ffffff', accent: '#6de6f2',
  },
  Sora: {
    hair: ['#5a58c4', '#4a49b4', '#8fd8ff'], style: 'long', fringe: 'blunt',
    face: { iris: ['#1a2470', '#3f73ea', '#9af6ff'], lash: '#26204f', brow: '#4a46a4', pupil: 'star' },
    headwear: 'moon', weapon: 'moon', motif: 'moon', sleeve: 'wide', socks: '#e9ecff', accent: '#ffe07a',
  },
  Momo: {
    hair: ['#ff8fae', '#ff7ea3', '#ffd9c2'], style: 'twin', fringe: 'swept', ears: 'bunny', tail: 'puff',
    face: { iris: ['#7a1243', '#f0467e', '#ffd6a0'], lash: '#5c1f3c', brow: '#d9547f', pupil: 'heart', mouth: 'smile' },
    headwear: 'ribbon', weapon: 'heart', motif: 'heart', sleeve: 'puff', socks: '#ffffff', accent: '#ff5c8d',
  },
  Kohaku: {
    hair: ['#ff9a45', '#f77f32', '#ffe3a0'], style: 'long', fringe: 'wild', ears: 'fox', tail: 'fox',
    face: { iris: ['#0b5a63', '#19b3a8', '#d5ff9a'], lash: '#4f1f22', brow: '#c25a22', pupil: 'slit', mouth: 'fang' },
    weapon: 'fan', motif: 'leaf', sleeve: 'wide', socks: '#ffffff', accent: '#e8413c',
  },
  Hina: {
    hair: ['#b0653f', '#99502f', '#e59a63'], style: 'bun', fringe: 'swept',
    face: { iris: ['#6b2a10', '#d8762c', '#ffdf7a'], lash: '#43201c', brow: '#8a4a2c' },
    headwear: 'plum', weapon: 'sword', motif: 'petal', sleeve: 'wide', scarf: '#ff6b5e', socks: '#4a4468', accent: '#ff6680',
  },
  Mikan: {
    hair: ['#ffb95c', '#ffa53d', '#fff0c9'], style: 'fluffy', fringe: 'wild', ears: 'cat', tail: 'cat',
    face: { iris: ['#1d5a26', '#4fc04a', '#eaff8a'], lash: '#4a2a1e', brow: '#d0812a', pupil: 'slit', mouth: 'fang' },
    headwear: 'bell', weapon: 'paw', motif: 'star', sleeve: 'puff', scarf: '#ef4a45', socks: '#fff3dc', accent: '#ffcf4a',
  },
  Mochi: {
    skin: '#fff4ef', hair: ['#ffb9d2', '#ffa3c4', '#ffd8e6'], style: 'loops', fringe: 'split',
    face: { iris: ['#54245c', '#b9549c', '#ffb7d5'], lash: '#6b3a55', brow: '#6b3a55', silly: true, blush: '#ff8fae' },
    headwear: 'orange', weapon: 'orange', motif: 'orange', sleeve: 'puff', socks: '#ffffff', accent: '#ffa033',
  },
  Yuki: {
    skin: '#fff0ea', hair: ['#ffffff', '#f0eaff', '#c3b2fb'], style: 'bob', fringe: 'blunt', ears: 'bunny', tail: 'puff',
    face: { iris: ['#3c1c7c', '#8d5cf2', '#ffb8f0'], lash: '#43305c', brow: '#a595cf', pupil: 'star', mouth: 'cat' },
    weapon: 'staff', motif: 'star', sleeve: 'wide', scarf: '#8f6df0', socks: '#4b3a86', accent: '#ffd257',
  },
}
