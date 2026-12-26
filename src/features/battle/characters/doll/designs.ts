import type { Hero } from '../avatars'
import type { Motif } from '../../engine/effects'
import type { FaceStyle } from './face'
import type { Stance } from './poses'

export type DollName = Hero | 'Yuki'
export interface Design {
  skin?: string
  /** Hair at the roots, in the middle and at the tips. */
  hair: [string, string, string]
  face: FaceStyle
  fringe: 'swept' | 'split' | 'blunt' | 'wild' | 'jagged' | 'messy' | 'banded' | 'parted'
  style: 'long' | 'wavy' | 'twin' | 'bun' | 'fluffy' | 'bob' | 'loops' | 'blaze' | 'tousled' | 'gale' | 'slick'
  ears?: 'cat' | 'fox' | 'bunny'
  tail?: 'cat' | 'fox' | 'puff' | 'dragon'
  headwear?: 'witch' | 'headset' | 'moon' | 'ribbon' | 'plum' | 'orange' | 'bell' | 'horns' | 'headband' | 'fedora'
  weapon: 'staff' | 'mic' | 'moon' | 'heart' | 'fan' | 'sword' | 'paw' | 'orange' | 'flame' | 'blade' | 'shuriken' | 'cane'
  sleeve?: 'puff' | 'wide'
  /** Trousers and a jacket on a taller, broader body. */
  boy?: { outfit: 'vest' | 'coat' | 'ninja' | 'suit'; trousers: string; boots: string }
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

export const designs: Record<DollName, Design> = {
  Noa: {
    hair: ['#d9d2f0', '#b9b2e6', '#a5e3ee'], style: 'wavy', fringe: 'swept',
    face: { iris: ['#53288a', '#bb58d8', '#ffd596'], lash: '#3a2038', brow: '#776aa8', shape: 'gentle', lid: .2, pupil: 'star', mouth: 'soft' },
    headwear: 'witch', weapon: 'staff', motif: 'star', stance: 'calm', sleeve: 'puff', socks: '#3b2a5e', accent: '#ffcf5e',
  },
  Lyra: {
    hair: ['#ffb5d9', '#f779bd', '#69e6ef'], style: 'twin', fringe: 'split',
    face: { iris: ['#20255e', '#107cad', '#6affeb'], lash: '#4a2050', brow: '#c4508f', mouth: 'beam' },
    headwear: 'headset', weapon: 'mic', motif: 'note', stance: 'wave', sleeve: 'puff', socks: '#ffffff', accent: '#6de6f2',
  },
  Sora: {
    hair: ['#5a58c4', '#4a49b4', '#8fd8ff'], style: 'long', fringe: 'blunt',
    face: { iris: ['#1d2a88', '#4b7ef2', '#b9f6ff'], lash: '#26204f', brow: '#34308a', shape: 'gentle', lid: .19, pupil: 'moon', mouth: 'soft' },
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
  Ryu: {
    skin: '#ffdcc2', hair: ['#d8313c', '#ff5a3a', '#ffcf52'], style: 'blaze', fringe: 'jagged', tail: 'dragon',
    face: { iris: ['#8a2a08', '#f59a1c', '#fff08a'], lash: '#3d1518', brow: '#8f1f26', shape: 'cool', lid: .1, brows: 'fierce', pupil: 'slit', mouth: 'grin', mark: 'scar' },
    headwear: 'horns', weapon: 'flame', motif: 'flame', stance: 'blaze', socks: '#3a2a34', accent: '#ffb52e', scarf: '#ffb23c',
    boy: { outfit: 'vest', trousers: '#fff1de', boots: '#3b2830' },
  },
  Kuro: {
    skin: '#ffe8dc', hair: ['#34364f', '#24253a', '#5f86d6'], style: 'tousled', fringe: 'messy',
    face: { iris: ['#20264e', '#5a6fc4', '#bfe9ff'], lash: '#191a2b', brow: '#23243a', shape: 'cool', lid: .42, brows: 'level', mouth: 'line' },
    weapon: 'blade', motif: 'shard', stance: 'aloof', socks: '#23243a', accent: '#6fe6ff',
    boy: { outfit: 'coat', trousers: '#2c2e46', boots: '#1d1e30' },
  },
  Hayate: {
    skin: '#ffe0c8', hair: ['#ffe37a', '#ffc62e', '#fff6c8'], style: 'gale', fringe: 'banded',
    face: { iris: ['#0f4a9a', '#2f9df0', '#b8f7ff'], lash: '#3c2a20', brow: '#b07a18', shape: 'cool', lid: .02, brows: 'brave', mouth: 'beam', mark: 'plaster' },
    headwear: 'headband', weapon: 'shuriken', motif: 'shuriken', ranged: true, stance: 'seal', socks: '#fff3e2', accent: '#ff8a2b', scarf: '#ff7a2a',
    boy: { outfit: 'ninja', trousers: '#34365f', boots: '#2a2b4d' },
  },
  Shion: {
    skin: '#fff0ea', hair: ['#3a2740', '#271a2e', '#b3203f'], style: 'slick', fringe: 'parted',
    face: { iris: ['#6a0d22', '#e2314f', '#ffc2a8'], lash: '#241420', brow: '#2d1b30', shape: 'cool', lid: .5, brows: 'smug', pupil: 'slit', mouth: 'smirk', mark: 'mole', blush: '#ff9aa6' },
    headwear: 'fedora', weapon: 'cane', motif: 'petal', ranged: true, stance: 'gent', socks: '#2a2130', accent: '#c4213f',
    boy: { outfit: 'suit', trousers: '#fbf3ee', boots: '#2a2130' },
  },
  Yuki: {
    skin: '#fff0ea', hair: ['#ffffff', '#f0eaff', '#c3b2fb'], style: 'bob', fringe: 'blunt', ears: 'bunny', tail: 'puff',
    face: { iris: ['#43208e', '#9b69f6', '#ffcaf4'], lash: '#43305c', brow: '#8573b8', lid: .21, brows: 'smug', pupil: 'star', mouth: 'smirk' },
    weapon: 'staff', motif: 'star', stance: 'tease', sleeve: 'wide', scarf: '#8f6df0', socks: '#4b3a86', accent: '#ffd257',
  },
}
