import type { Scene } from 'three'
import type { PlaceId } from '../places'
import { festivalPlan } from './festivalPlan'
import type { Plan, Stage } from './plan'
import { stationPlan } from './stationPlan'

export const stages: Record<PlaceId, { plan: Plan; load: () => Promise<(scene: Scene) => Stage> }> = {
  station: { plan: stationPlan, load: async () => (await import('./street')).createStreet },
  festival: { plan: festivalPlan, load: async () => (await import('./festival')).createFestival },
}
