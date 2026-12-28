import type { PathLevel } from '../outline'
import type { Content } from './kit'

type Loader = () => Promise<{ default: Record<string, Content> }>

const units: Record<PathLevel, Record<string, Loader>> = {
  n5: {
    kana: () => import('./n5/kana'),
    meet: () => import('./n5/meet'),
    routine: () => import('./n5/routine'),
    describe: () => import('./n5/describe'),
    compare: () => import('./n5/compare'),
    te: () => import('./n5/te'),
    forms: () => import('./n5/forms'),
    complex: () => import('./n5/complex'),
    mock: () => import('./n5/mock'),
  },
  n4: {
    ability: () => import('./n4/ability'),
    ready: () => import('./n4/ready'),
    advice: () => import('./n4/advice'),
    change: () => import('./n4/change'),
    passive: () => import('./n4/passive'),
    favor: () => import('./n4/favor'),
    judge: () => import('./n4/judge'),
    polite: () => import('./n4/polite'),
    mock: () => import('./n4/mock'),
  },
  n3: {
    moment: () => import('./n3/moment'),
    degree: () => import('./n3/degree'),
    contrast: () => import('./n3/contrast'),
    reason: () => import('./n3/reason'),
    viewpoint: () => import('./n3/viewpoint'),
    suppose: () => import('./n3/suppose'),
    judgment: () => import('./n3/judgment'),
    rule: () => import('./n3/rule'),
    society: () => import('./n3/society'),
    mock: () => import('./n3/mock'),
  },
  n2: {
    exchange: () => import('./n2/exchange'),
  },
}

export async function loadLesson(level: PathLevel, unit: string, lesson: string): Promise<Content> {
  return (await units[level][unit]()).default[lesson]
}
