import type { PersonId } from '../cast'
import { festivalTalks } from './festival'
import type { Talk, TalkLevel } from './kit'
import { platformTalks } from './platform'
import { stationTalks } from './station'
import { templeTalks } from './temple'

export * from './kit'
export const talks: readonly Talk[] = [...stationTalks, ...festivalTalks, ...platformTalks, ...templeTalks]
export const findTalk = (id: unknown) => talks.find(talk => talk.id === id)

/** One conversation for each person: of this level, or of any level when mixed. What is not done yet comes first. */
export function choose(people: readonly PersonId[], level: TalkLevel | 'mix', isDone: (id: string) => boolean): Talk[] {
  return people.flatMap((who, i) => {
    const theirs = talks.filter(talk => talk.who === who)
    if (level !== 'mix') return theirs.find(talk => talk.level === level) ?? []
    const open = theirs.filter(({ id }) => !isDone(id)), rest = open.length ? open : theirs
    return rest[i % rest.length] ?? []
  })
}
