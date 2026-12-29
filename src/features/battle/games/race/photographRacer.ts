import type { Hero, Look } from '../../characters/avatars'
import { photograph } from '../../poster/photograph'
import { createRacer, drive } from './kart'

export function photographRacer(hero: Hero, look: Look, won: boolean) {
  const racer = createRacer(hero, look)
  racer.steer(.5)
  const pose = drive(hero, 0, 0, 0)
  return photograph(racer.puppet, won ? { ...pose, armL: [-.5, -.6, 1.5], armR: [-.5, .6, -1.5], foreL: [-.5, 0, .66], foreR: [-.5, 0, -.66], head: [-.08, .1, .1] }
    : { ...pose, armL: [-.4, -.56, 1.25], foreL: [-.45, 0, 1] }, won ? 'joy' : 'smile', -.55)
}
