import type { Hero, Look } from '@/features/characters/avatars'
import { photograph } from '../../poster/photograph'
import { cheer, createRacer, drive } from './kart'

export function photographRacer(hero: Hero, look: Look, won: boolean) {
  const racer = createRacer(hero, look)
  racer.steer(.5)
  const pose = drive(hero, 0, .5, 0)
  return photograph(racer.puppet, won ? { ...cheer(pose, .3, 1), head: [-.08, .1, .1] }
    : { ...pose, fingersL: 'open', armL: [-.4, -.56, 1.25], foreL: [-.45, 0, 1] }, won ? 'joy' : 'smile', -.55)
}
